import { computed, shallowRef, watch } from 'vue'
import { loadCatalog, loadSearchIndex } from '../content/works.js'
import { findReferences } from '../lib/catalog.js'
import { defaultCatalogFilters, filterWorks } from '../lib/reading.js'

export function useCatalog(filters, bookmarks) {
  const works = shallowRef([])
  const catalogError = shallowRef(false)
  const searchIndex = shallowRef(null)
  const searchLoading = shallowRef(false)
  const searchError = shallowRef(false)
  const byId = computed(() => new Map(works.value.map(work => [work.id, work])))
  const activeFilters = computed(() => ({ ...filters.value, bookmarks: bookmarks.value }))
  const expandWithinLanguage = computed(() => {
    const { query, author, country, collection, language } = filters.value
    return !query.trim() && author === 'all' && country === 'all' && collection === 'all' && language !== 'all' && language !== defaultCatalogFilters.language
  })
  const broadWorks = computed(() => filterWorks(works.value, { ...activeFilters.value, mode: 'all', language: expandWithinLanguage.value ? filters.value.language : 'all' }, searchIndex.value?.texts))
  const filteredWorks = computed(() => filterWorks(broadWorks.value, activeFilters.value, searchIndex.value?.texts))
  const references = computed(() => findReferences(searchIndex.value?.references || [], activeFilters.value))
  const expandedMatches = computed(() => {
    const { query, author, country, collection, mode, language } = filters.value
    if (mode === 'all' && language === 'all')
      return 0
    if (!query.trim() && author === 'all' && collection === 'all' && ((country === 'all' && language === defaultCatalogFilters.language) || filteredWorks.value.length))
      return 0
    const count = broadWorks.value.length
    return count > filteredWorks.value.length ? count : 0
  })

  async function refreshCatalog() {
    catalogError.value = false
    try {
      works.value = await loadCatalog()
    }
    catch {
      catalogError.value = true
    }
  }
  async function search() {
    if (filters.value.query.trim())
      await loadSearchData()
  }
  async function loadSearchData() {
    if (searchIndex.value || searchLoading.value)
      return
    searchLoading.value = true
    searchError.value = false
    try {
      searchIndex.value = await loadSearchIndex()
    }
    catch {
      searchError.value = true
    }
    finally {
      searchLoading.value = false
    }
  }
  function expandSearch() {
    filters.value.mode = 'all'
    if (!expandWithinLanguage.value)
      filters.value.language = 'all'
  }

  watch(() => filters.value.query, search)
  refreshCatalog()
  return { works, byId, catalogError, refreshCatalog, search, prefetchSearch: loadSearchData, searchLoading, searchError, filteredWorks, references, expandedMatches, expandWithinLanguage, expandSearch }
}
