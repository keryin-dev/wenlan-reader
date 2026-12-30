<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useCatalog } from '../composables/useCatalog.js'
import { useReadingPreferences } from '../composables/useReadingPreferences.js'
import { daily, home } from '../content/featured.json'
import { loadAuthor, loadWork } from '../content/works.js'
import { countryLabels, defaultCatalogFilters, formLabels, regionLabels, topicGroupFor } from '../lib/reading.js'
import CatalogSidebar from './catalog/CatalogSidebar.vue'
import InkScenery from './InkScenery.vue'
import CopyrightDialog from './reader/CopyrightDialog.vue'
import ReaderView from './reader/ReaderView.vue'
import AppIcon from './ui/AppIcon.vue'
import WenlanSeal from './ui/WenlanSeal.vue'

const initialWork = JSON.parse(document.getElementById('initial-work')?.textContent || 'null')
const selectedId = shallowRef(initialWork?.id || home)
const selectedWork = shallowRef(initialWork)
const filters = ref({ ...defaultCatalogFilters, language: initialWork?.language || defaultCatalogFilters.language })
const { showPinyin, theme, fontSize, lineHeight, moodChoice, scenery, verticalText, bookmarks } = useReadingPreferences()
const { works, byId, catalogError, refreshCatalog, search, prefetchSearch, searchLoading, searchError, filteredWorks, references, expandedMatches, expandWithinLanguage, expandSearch } = useCatalog(filters, bookmarks)
const now = new Date()
const localDay = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000)
const recommendation = computed(() => byId.value.get(daily[localDay % daily.length]))
const mobile = window.matchMedia('(max-width: 760px)')
const isMobile = shallowRef(mobile.matches)
const catalog = ref(null)
const mobileCatalog = ref(null)
const authorDrawer = useTemplateRef('authorDrawer')
const copyrightDialog = useTemplateRef('copyrightDialog')
const reference = shallowRef(null)
const authorLoadError = shallowRef(false)
const showTranslation = ref(false)
const shortcutLabel = /Mac|iPhone|iPad/i.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K'
const catalogProps = computed(() => ({
  ...filters.value,
  allWorks: works.value,
  works: filteredWorks.value,
  recommendation: recommendation.value,
  selectedId: selectedId.value,
  bookmarks: bookmarks.value,
  searchLoading: searchLoading.value,
  searchError: searchError.value,
  catalogError: catalogError.value,
  expandedMatches: expandedMatches.value,
  expandWithinLanguage: expandWithinLanguage.value,
  references: references.value,
  shortcutLabel,
}))
const catalogEvents = {
  'select': selectWork,
  'openReference': item => openAuthor(item, item),
  'recommend': selectRecommendation,
  'expandSearch': expandSearch,
  'prefetchSearch': prefetchSearch,
  'retrySearch': search,
  'retryCatalog': refreshCatalog,
  'reset': resetFilters,
  'update:query': value => updateFilter('query', value),
  'updateForm': value => updateFilter('form', value),
  'updateSubform': value => updateFilter('subform', value),
  'updateLanguage': value => updateFilter('language', value),
  'updateOriginalLanguage': value => updateFilter('originalLanguage', value),
  'updateTopic': value => updateFilter('topic', value),
  'updateTopicGroup': value => updateFilter('topicGroup', value),
  'updateCountry': value => updateFilter('country', value),
  'updateRegion': value => updateFilter('region', value),
  'updateEra': value => updateFilter('era', value),
  'updateAuthor': value => updateFilter('author', value),
  'updateAuthorEra': value => updateFilter('authorEra', value),
  'updateMode': value => updateFilter('mode', value),
  'updateCollection': value => updateFilter('collection', value),
}
const selectedNote = ref(null)
const authorPanel = ref(null)
const mobileCatalogOpen = ref(false)
const workLoading = ref(false)
const loadError = ref('')
const shareNotice = ref('')
let focusReturnTarget = null
let originalBodyOverflow = ''

function setBackgroundInert(value) {
  for (const element of document.querySelectorAll('.reading-layout, .site-header')) {
    if (value)
      element.setAttribute('inert', '')
    else
      element.removeAttribute('inert')
  }
}

const authorPanelWorks = computed(() => authorPanel.value?.id ? works.value.filter(work => work.authorId === authorPanel.value.id) : [])
const sceneMood = computed(() => moodChoice.value === 'auto' ? byId.value.get(selectedId.value)?.mood || selectedWork.value?.mood || 'still' : moodChoice.value)
const neighbours = computed(() => {
  const list = filteredWorks.value.some(work => work.id === selectedId.value) ? filteredWorks.value : works.value
  const index = list.findIndex(work => work.id === selectedId.value)
  return { previous: index > 0 ? list[index - 1] : null, next: index >= 0 ? list[index + 1] || null : null }
})
let workLoadRequest = 0
let authorLoadRequest = 0

async function fetchWork(id) {
  if (!id)
    return
  const requestId = ++workLoadRequest
  selectedNote.value = null
  loadError.value = ''
  workLoading.value = true
  try {
    const nextWork = id === initialWork?.id ? initialWork : await loadWork(id)
    if (requestId === workLoadRequest) {
      showTranslation.value = false
      selectedWork.value = nextWork
      document.title = `${nextWork.title} · ${nextWork.author?.name || '文澜选读'} — 文澜选读`
    }
  }
  catch (error) {
    if (requestId === workLoadRequest)
      loadError.value = error.message
  }
  finally {
    if (requestId === workLoadRequest)
      workLoading.value = false
  }
}
watch(selectedId, fetchWork, { immediate: true })
watch(works, handlePopstate)

function updateFilter(key, value) {
  filters.value[key] = value
  if (key === 'topicGroup' && value !== 'all' && topicGroupFor(filters.value.topic) !== value)
    filters.value.topic = 'all'
  if (key === 'country')
    filters.value.region = 'all'
  if (key === 'form')
    filters.value.subform = 'all'
}
function resetFilters() {
  filters.value = { ...defaultCatalogFilters }
}
function revealInCatalog(id) {
  const language = byId.value.get(id)?.language
  if (language && filters.value.language !== 'all' && filters.value.language !== language)
    filters.value.language = language
}
function selectWork(id) {
  authorLoadRequest++
  revealInCatalog(id)
  if (id !== selectedId.value)
    window.history.pushState({}, '', `/works/${encodeURIComponent(id)}/`)
  selectedId.value = id
  mobileCatalogOpen.value = false
  authorPanel.value = null
}
function goHome() {
  window.history.pushState({}, '', '/')
  resetFilters()
  selectedId.value = home
  closeOverlays()
}
function openNote(note) {
  focusReturnTarget = document.activeElement
  selectedNote.value = note
}
function toggleBookmark(id) {
  bookmarks.value = bookmarks.value.includes(id) ? bookmarks.value.filter(item => item !== id) : [...bookmarks.value, id]
}
async function openAuthor(author, match = null) {
  if (!mobileCatalogOpen.value && !authorPanel.value)
    focusReturnTarget = document.activeElement
  mobileCatalogOpen.value = false
  reference.value = match
  authorLoadError.value = false
  authorPanel.value = author
  const requestId = ++authorLoadRequest
  await nextTick()
  if (match)
    authorDrawer.value?.querySelector('.drawer-close')?.focus()
  try {
    const profile = await loadAuthor(author.id)
    if (requestId !== authorLoadRequest)
      return
    authorPanel.value = profile
    if (match) {
      await nextTick()
      const target = authorDrawer.value?.querySelector('.reference-match') || authorDrawer.value?.querySelector(`[data-section="${match.section}"]`)
      target?.scrollIntoView({ block: 'center' })
    }
  }
  catch {
    if (requestId === authorLoadRequest)
      authorLoadError.value = true
  }
}
async function closeAuthor() {
  if (!reference.value || !isMobile.value) {
    closeOverlays()
    return
  }
  authorLoadRequest++
  authorPanel.value = null
  mobileCatalogOpen.value = true
  await nextTick()
  mobileCatalog.value?.focusSearch()
}
function openMobileCatalog() {
  focusReturnTarget = document.activeElement
  mobileCatalogOpen.value = true
}
function closeOverlays() {
  authorLoadRequest++
  selectedNote.value = null
  authorPanel.value = null
  mobileCatalogOpen.value = false
}
function countryLabel(country) {
  return countryLabels[country] || country
}
function regionLabel(region) {
  return regionLabels[region] || region
}
function selectRecommendation() {
  if (recommendation.value)
    selectWork(recommendation.value.id)
}
let themeFadeTimer = 0
function toggleTheme() {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('theme-fading')
    window.clearTimeout(themeFadeTimer)
    themeFadeTimer = window.setTimeout(() => document.documentElement.classList.remove('theme-fading'), 1000)
  }
  theme.value = theme.value === 'light' ? 'dark' : 'light'
}
function focusSearch() {
  catalog.value?.focusSearch()
}
async function focusVisibleSearch() {
  if (isMobile.value) {
    mobileCatalogOpen.value = true
    await nextTick()
    mobileCatalog.value?.focusSearch()
  }
  else {
    focusSearch()
  }
}
let shareNoticeTimer = 0
function notify(message) {
  shareNotice.value = message
  window.clearTimeout(shareNoticeTimer)
  shareNoticeTimer = window.setTimeout(() => {
    shareNotice.value = ''
  }, 2200)
}
async function shareWork() {
  const url = new URL(`/works/${encodeURIComponent(selectedId.value)}/`, location.origin).href
  try {
    if (navigator.share) {
      await navigator.share({ title: `${selectedWork.value?.title} · 文澜选读`, url })
    }
    else {
      await navigator.clipboard.writeText(url)
      notify('作品链接已复制')
    }
  }
  catch (error) {
    if (error.name !== 'AbortError')
      notify('暂时无法分享链接')
  }
}
function toggleBookmarkWithNotice() {
  const adding = !bookmarks.value.includes(selectedId.value)
  toggleBookmark(selectedId.value)
  notify(adding ? '已收入书签' : '已移出书签')
}
function handlePopstate() {
  const preferred = new URLSearchParams(location.search).get('work') || location.pathname.match(/^\/works\/([^/]+)(?:\/index\.html|\/)?$/)?.[1]
  const id = byId.value.has(preferred) || preferred === initialWork?.id ? preferred : home
  revealInCatalog(id)
  selectedId.value = id
}
function handleViewport() {
  isMobile.value = mobile.matches
  if (!isMobile.value)
    mobileCatalogOpen.value = false
}
function canTurnPage(event) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return false
  if (selectedNote.value || authorPanel.value || mobileCatalogOpen.value || document.querySelector('dialog[open], details.popover-menu[open]'))
    return false
  const target = event.target
  return !(target instanceof Element && target.closest('input, select, textarea, [contenteditable], .vertical-text, .chapter-reader'))
}
function handleKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    focusVisibleSearch()
  }
  if (event.key === 'Escape') {
    closeOverlays()
  }
  if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && canTurnPage(event)) {
    const target = event.key === 'ArrowLeft' ? neighbours.value.previous : neighbours.value.next
    if (target) {
      event.preventDefault()
      selectWork(target.id)
    }
  }
  if (event.key === 'Tab' && (selectedNote.value || authorPanel.value || mobileCatalogOpen.value)) {
    const dialog = mobileCatalogOpen.value
      ? document.querySelector('.mobile-catalog-overlay .catalog-panel')
      : document.querySelector('.detail-drawer')
    const focusable = [...(dialog?.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], summary, [tabindex="0"]') || [])].filter(element => element.offsetParent !== null)
    if (!focusable.length)
      return
    const first = focusable[0]
    const last = focusable.at(-1)
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    }
    else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}
watch(() => Boolean(selectedNote.value || authorPanel.value || mobileCatalogOpen.value), async (open) => {
  if (open) {
    originalBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    setBackgroundInert(true)
    await nextTick()
    const target = mobileCatalogOpen.value
      ? document.querySelector('.mobile-catalog-overlay input[type="search"]')
      : document.querySelector('.detail-drawer .drawer-close')
    target?.focus()
  }
  else {
    document.body.style.overflow = originalBodyOverflow
    setBackgroundInert(false)
    await nextTick()
    if (focusReturnTarget?.isConnected)
      focusReturnTarget.focus()
    focusReturnTarget = null
  }
})
onMounted(() => {
  mobile.addEventListener('change', handleViewport)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('popstate', handlePopstate)
})
onUnmounted(() => {
  mobile.removeEventListener('change', handleViewport)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('popstate', handlePopstate)
  window.clearTimeout(shareNoticeTimer)
  window.clearTimeout(themeFadeTimer)
  document.body.style.overflow = originalBodyOverflow
  setBackgroundInert(false)
})
</script>

<template>
  <div class="site-shell">
    <InkScenery :mode="scenery" :scene="sceneMood === 'off' ? 'still' : sceneMood" :show-sunlight="selectedId !== 'feng-qiao-ye-bo'" :weather="sceneMood !== 'off'" />
    <header class="site-header">
      <a class="brand" href="/" aria-label="文澜选读首页" @click.prevent="goHome">
        <WenlanSeal class="brand-art-mark" />
        <span class="brand-wordmark"><strong>文澜选读</strong><small>中外诗文 · 慢读</small></span>
      </a>
      <div class="header-actions">
        <button class="copyright-trigger" aria-label="版权说明" aria-haspopup="dialog" @click="copyrightDialog.open()">
          版权<span>说明</span>
        </button>
        <button class="mobile-catalog-open" aria-label="打开作品目录" @click="openMobileCatalog">
          <AppIcon name="list" /><span>目录</span>
        </button>
        <button class="header-icon-button" aria-label="搜索作品" :title="`搜索作品 · ${shortcutLabel}`" @click="focusVisibleSearch">
          <AppIcon name="search" />
        </button>
        <button class="header-icon-button theme-toggle" :aria-label="theme === 'light' ? '切换夜读模式' : '切换日间模式'" :title="theme === 'light' ? '夜读' : '日间'" @click="toggleTheme">
          <AppIcon :name="theme === 'light' ? 'moon' : 'sun'" />
        </button>
      </div>
    </header>

    <main id="top" class="reading-layout">
      <div v-if="!isMobile" class="desktop-catalog">
        <CatalogSidebar ref="catalog" v-bind="catalogProps" v-on="catalogEvents" />
      </div>
      <section v-if="loadError" class="reader-frame reader-error">
        <h2>无法打开作品</h2><p>{{ loadError }}</p><button class="outline-button" @click="fetchWork(selectedId)">
          重试
        </button>
      </section>
      <section v-else-if="selectedWork" class="reader-frame" :class="{ 'reader-frame-prose': ['essay', 'story'].includes(selectedWork.form), 'is-loading': workLoading }" :aria-busy="workLoading">
        <ReaderView
          :key="selectedWork.id"
          :work="selectedWork"
          :show-pinyin="showPinyin"
          :show-translation="showTranslation"
          :bookmarked="bookmarks.includes(selectedWork.id)"
          :mood="moodChoice"
          :font-size="fontSize"
          :line-height="lineHeight"
          :vertical="verticalText"
          :scenery="scenery"
          :previous-work="neighbours.previous"
          :next-work="neighbours.next"
          @toggle-pinyin="showPinyin = !showPinyin"
          @toggle-translation="showTranslation = !showTranslation"
          @toggle-vertical="verticalText = !verticalText"
          @open-author="openAuthor"
          @open-copyright="copyrightDialog.open()"
          @open-note="openNote"
          @set-mood="moodChoice = $event"
          @set-scenery="scenery = $event"
          @set-font-size="fontSize = $event"
          @set-line-height="lineHeight = $event"
          @toggle-bookmark="toggleBookmarkWithNotice"
          @share="shareWork"
          @select="selectWork"
        />
      </section>
      <section v-else class="reader-frame reader-loading" role="status">
        <WenlanSeal class="loading-seal" />正在打开作品…
      </section>
    </main>
    <CopyrightDialog ref="copyrightDialog" :work="selectedWork" />
    <Transition name="toast">
      <p v-if="shareNotice" class="share-toast" role="status">
        {{ shareNotice }}
      </p>
    </Transition>

    <Transition name="drawer">
      <div v-if="selectedNote" class="detail-backdrop" @click.self="selectedNote = null">
        <aside class="detail-drawer note-drawer" role="dialog" aria-modal="true" aria-label="词语注释">
          <button class="drawer-close" aria-label="关闭" @click="selectedNote = null">
            <AppIcon name="close" />
          </button><p class="eyebrow">
            词语注释 · WORD NOTE
          </p><h2>{{ selectedNote.quote }}</h2><p v-if="selectedNote.reading" class="note-reading">
            {{ selectedNote.reading }}
          </p><p class="drawer-body">
            {{ selectedNote.text }}
          </p><p v-if="selectedNote.source" class="drawer-source">
            出处：{{ selectedNote.source }}
          </p><div class="drawer-work-ref">
            <WenlanSeal class="tiny-seal" /><span>{{ selectedWork?.title }} · {{ selectedWork?.author?.name }}</span>
          </div>
        </aside>
      </div>
    </Transition>
    <Transition name="drawer">
      <div v-if="authorPanel" class="detail-backdrop" @click.self="closeOverlays">
        <aside ref="authorDrawer" class="detail-drawer author-drawer" role="dialog" aria-modal="true" aria-label="作者生平">
          <button class="drawer-close" aria-label="关闭" @click="closeAuthor">
            <AppIcon name="close" />
          </button><div class="drawer-author-mark" aria-hidden="true">
            {{ authorPanel.name?.slice(0, 1) }}
          </div><p class="eyebrow">
            生平与作品 · LIFE & WORK
          </p><h2>{{ authorPanel.name }}</h2><p class="author-meta">
            {{ countryLabel(authorPanel.country) }}<span v-if="authorPanel.region"> · {{ regionLabel(authorPanel.region) }}</span> · {{ authorPanel.era }} · {{ authorPanel.years }}
          </p><button v-if="authorLoadError" class="outline-button" @click="openAuthor(authorPanel, reference)">
            作者资料加载失败，点击重试
          </button><p v-for="(paragraph, index) in authorPanel.bio || [authorPanel.summary]" :key="index" class="drawer-body author-biography">
            {{ paragraph }}
          </p><div v-if="authorPanel.timeline?.length" class="author-timeline">
            <h3>生平小记</h3><div v-for="(item, index) in authorPanel.timeline" :key="index" class="timeline-item">
              <span>{{ item.year }}</span><p>{{ item.text }}</p>
            </div>
          </div><div v-if="authorPanelWorks.length" class="author-works">
            <h3>文澜收录 · {{ authorPanelWorks.length }}</h3>
            <button v-for="work in authorPanelWorks" :key="work.id" class="author-work-link" @click="selectWork(work.id)">
              <span :title="work.title">{{ work.chineseTitle || work.title }}</span>
              <small>
                {{ work.yearLabel || work.era }} · {{ formLabels[work.form] }}<template v-if="work.mode === 'catalog'"> · 荐</template><template v-if="work.edition?.type === 'local'"> · 全文</template><template v-else-if="work.mode === 'online'"> · {{ work.audioOnly ? '朗读' : '原文 ↗' }}</template>
              </small>
            </button>
          </div><div v-if="authorPanel.readingList?.length" class="author-works" data-section="readingList">
            <h3>延伸书目 · {{ authorPanel.readingList.length }}</h3>
            <p class="catalog-scope">
              以下作品或篇章可延伸阅读，本站尚未单独收录。
            </p>
            <p v-for="title in authorPanel.readingList" :key="title" class="reference-title" :class="{ 'reference-match': reference?.title === title }">
              {{ title }}
            </p>
          </div><div v-if="authorPanel.pending?.length" class="author-works" data-section="pending">
            <h3>待考篇目 · {{ authorPanel.pending.length }}</h3>
            <p class="catalog-scope">
              题名与年代来自征集清单，归属和版本请参看各条说明。
            </p>
            <p v-for="entry in authorPanel.pending" :key="entry.title" class="reference-title" :class="{ 'reference-match': reference?.title === entry.title }">
              {{ entry.title }}<small>{{ entry.year }} · {{ entry.note }}</small>
            </p>
          </div><div v-if="authorPanel.sources?.length" class="drawer-source-list">
            <span class="footer-label">参考资料</span><a v-for="source in authorPanel.sources || []" :key="source.url" :href="source.url" target="_blank" rel="noreferrer">{{ source.label }} ↗</a>
          </div><div class="drawer-work-ref">
            <WenlanSeal class="tiny-seal" /><span>文澜选读 · 作者小传</span>
          </div>
        </aside>
      </div>
    </Transition>
    <Transition name="drawer">
      <div v-if="mobileCatalogOpen" class="mobile-catalog-overlay" @click.self="closeOverlays">
        <CatalogSidebar ref="mobileCatalog" v-bind="catalogProps" drawer v-on="catalogEvents" @close="closeOverlays" />
      </div>
    </Transition>
  </div>
</template>
