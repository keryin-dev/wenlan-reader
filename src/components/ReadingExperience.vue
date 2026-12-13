<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useReadingPreferences } from '../composables/useReadingPreferences.js'
import { loadAuthor, loadWork, works } from '../content/works.js'
import { countryLabels, defaultCatalogFilters, filterWorks, regionLabels, topicGroupFor } from '../lib/reading.js'
import CatalogSidebar from './catalog/CatalogSidebar.vue'
import InkScenery from './InkScenery.vue'
import ReaderView from './reader/ReaderView.vue'
import AppIcon from './ui/AppIcon.vue'

const pathWorkId = location.pathname.match(/^\/works\/([^/]+)\/?$/)?.[1]
const preferredId = new URLSearchParams(location.search).get('work') || pathWorkId
const defaultWork = works.find(work => work.language === 'zh' && work.form === 'poetry') || works[0]
const selectedId = ref(works.some(work => work.id === preferredId) ? preferredId : defaultWork?.id || '')
const recommendationIds = ['jing-ye-si', 'the-tyger', 'tao-hua-yuan-ji', 'after-twenty-years', 'yue-yang-lou-ji']
const now = new Date()
const localDay = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000)
const recommendation = computed(() => works.find(work => work.id === recommendationIds[localDay % recommendationIds.length]) || works[0])
const selectedWork = ref(null)
const initialWork = works.find(work => work.id === selectedId.value)
const filters = ref({ ...defaultCatalogFilters, language: initialWork?.language || defaultCatalogFilters.language })
const searchDocuments = ref([])
const catalog = ref(null)
const mobileCatalog = ref(null)
const showTranslation = ref(false)
const { showPinyin, theme, fontSize, lineHeight, moodChoice, scenery, verticalText, bookmarks } = useReadingPreferences()
const shortcutLabel = /Mac|iPhone|iPad/i.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K'
const selectedNote = ref(null)
const authorPanel = ref(null)
const mobileCatalogOpen = ref(false)
const searchLoading = ref(false)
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

const filteredWorks = computed(() => filterWorks(works, { ...filters.value, bookmarks: bookmarks.value }, searchDocuments.value))
const authorPanelWorks = computed(() => authorPanel.value?.id ? works.filter(work => work.authorId === authorPanel.value.id) : [])
const sceneMood = computed(() => moodChoice.value === 'auto' ? works.find(work => work.id === selectedId.value)?.mood || 'still' : moodChoice.value)
const neighbours = computed(() => {
  const list = filteredWorks.value.some(work => work.id === selectedId.value) ? filteredWorks.value : works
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
    const nextWork = await loadWork(id)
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
watch(() => filters.value.query, async (value) => {
  if (!value.trim() || searchDocuments.value.length)
    return
  searchLoading.value = true
  try {
    const response = await fetch('/data/search.json')
    if (response.ok)
      searchDocuments.value = await response.json()
  }
  catch { /* Keep metadata search available offline. */ }
  finally { searchLoading.value = false }
})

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
  const language = works.find(work => work.id === id)?.language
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
  const homeWorkId = defaultWork?.id
  if (!homeWorkId)
    return
  window.history.pushState({}, '', '/')
  resetFilters()
  selectedId.value = homeWorkId
  mobileCatalogOpen.value = false
  authorPanel.value = null
}
function openNote(note) {
  focusReturnTarget = document.activeElement
  selectedNote.value = note
}
function toggleBookmark(id) {
  bookmarks.value = bookmarks.value.includes(id) ? bookmarks.value.filter(item => item !== id) : [...bookmarks.value, id]
}
async function openAuthor(author) {
  focusReturnTarget = document.activeElement
  authorPanel.value = author
  const requestId = ++authorLoadRequest
  try {
    const profile = await loadAuthor(author.id)
    if (requestId === authorLoadRequest)
      authorPanel.value = profile
  }
  catch { /* Keep the indexed author summary visible. */ }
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
  if (window.matchMedia('(max-width: 760px)').matches) {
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
  const url = new URL(`/works/${selectedId.value}/`, location.origin).href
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
  const id = new URLSearchParams(location.search).get('work') || location.pathname.match(/^\/works\/([^/]+)\/?$/)?.[1] || defaultWork?.id
  if (works.some(work => work.id === id)) {
    revealInCatalog(id)
    selectedId.value = id
  }
}
function handleKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    focusVisibleSearch()
  }
  if (event.key === 'Escape') {
    closeOverlays()
  }
  if (event.key === 'Tab' && (selectedNote.value || authorPanel.value || mobileCatalogOpen.value)) {
    const dialog = mobileCatalogOpen.value
      ? document.querySelector('.mobile-catalog-overlay .catalog-panel')
      : document.querySelector('.detail-drawer')
    const focusable = [...(dialog?.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], summary') || [])].filter(element => element.offsetParent !== null)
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
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('popstate', handlePopstate)
})
onUnmounted(() => {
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
        <span class="brand-art-mark"><img src="/fuchun-mountains.jpg" alt=""><i>澜</i></span>
        <span class="brand-wordmark"><strong>文澜选读</strong><small>中外诗文 · 慢读</small></span>
      </a>
      <div class="header-actions">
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
      <div class="desktop-catalog">
        <CatalogSidebar
          ref="catalog"
          v-model:query="filters.query"
          :all-works="works"
          :works="filteredWorks"
          :recommendation="recommendation"
          :selected-id="selectedId"
          :form="filters.form"
          :subform="filters.subform"
          :language="filters.language"
          :original-language="filters.originalLanguage"
          :topic="filters.topic"
          :topic-group="filters.topicGroup"
          :country="filters.country"
          :region="filters.region"
          :era="filters.era"
          :author="filters.author"
          :author-era="filters.authorEra"
          :mode="filters.mode"
          :collection="filters.collection"
          :search-loading="searchLoading"
          :bookmarks="bookmarks"
          :shortcut-label="shortcutLabel"
          @select="selectWork"
          @recommend="selectRecommendation"
          @update-form="updateFilter('form', $event)"
          @update-subform="updateFilter('subform', $event)"
          @update-language="updateFilter('language', $event)"
          @update-original-language="updateFilter('originalLanguage', $event)"
          @update-topic="updateFilter('topic', $event)"
          @update-topic-group="updateFilter('topicGroup', $event)"
          @update-country="updateFilter('country', $event)"
          @update-region="updateFilter('region', $event)"
          @update-era="updateFilter('era', $event)"
          @update-author="updateFilter('author', $event)"
          @update-author-era="updateFilter('authorEra', $event)"
          @update-mode="updateFilter('mode', $event)"
          @update-collection="updateFilter('collection', $event)"
          @reset="resetFilters"
        />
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
        <span class="loading-seal" aria-hidden="true">澜</span>正在打开作品…
      </section>
    </main>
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
            <span class="tiny-seal">澜</span><span>{{ selectedWork?.title }} · {{ selectedWork?.author?.name }}</span>
          </div>
        </aside>
      </div>
    </Transition>
    <Transition name="drawer">
      <div v-if="authorPanel" class="detail-backdrop" @click.self="closeOverlays">
        <aside class="detail-drawer author-drawer" role="dialog" aria-modal="true" aria-label="作者生平">
          <button class="drawer-close" aria-label="关闭" @click="closeOverlays">
            <AppIcon name="close" />
          </button><div class="drawer-author-mark" aria-hidden="true">
            {{ authorPanel.name?.slice(0, 1) }}
          </div><p class="eyebrow">
            生平与作品 · LIFE & WORK
          </p><h2>{{ authorPanel.name }}</h2><p class="author-meta">
            {{ countryLabel(authorPanel.country) }}<span v-if="authorPanel.region"> · {{ regionLabel(authorPanel.region) }}</span> · {{ authorPanel.era }} · {{ authorPanel.years }}
          </p><p v-for="(paragraph, index) in authorPanel.bio || []" :key="index" class="drawer-body author-biography">
            {{ paragraph }}
          </p><div v-if="authorPanel.timeline?.length" class="author-timeline">
            <h3>生平小记</h3><div v-for="(item, index) in authorPanel.timeline" :key="index" class="timeline-item">
              <span>{{ item.year }}</span><p>{{ item.text }}</p>
            </div>
          </div><div v-if="authorPanelWorks.length" class="author-works">
            <h3>文澜收录</h3>
            <button v-for="work in authorPanelWorks" :key="work.id" class="author-work-link" @click="selectWork(work.id)">
              <span>{{ work.title }}</span><small>{{ work.yearLabel || work.era }} · {{ work.form === 'poetry' ? '诗歌' : work.form === 'essay' ? '散文' : work.form === 'story' ? '短篇' : '目录' }}</small>
            </button>
          </div><div class="drawer-source-list">
            <span class="footer-label">参考资料</span><a v-for="source in authorPanel.sources || []" :key="source.url" :href="source.url" target="_blank" rel="noreferrer">{{ source.label }} ↗</a>
          </div><div class="drawer-work-ref">
            <span class="tiny-seal">澜</span><span>文澜选读 · 作者小传</span>
          </div>
        </aside>
      </div>
    </Transition>
    <Transition name="drawer">
      <div v-if="mobileCatalogOpen" class="mobile-catalog-overlay" @click.self="closeOverlays">
        <CatalogSidebar ref="mobileCatalog" v-model:query="filters.query" :all-works="works" :works="filteredWorks" :recommendation="recommendation" :selected-id="selectedId" :form="filters.form" :subform="filters.subform" :language="filters.language" :original-language="filters.originalLanguage" :topic="filters.topic" :topic-group="filters.topicGroup" :country="filters.country" :region="filters.region" :era="filters.era" :author="filters.author" :author-era="filters.authorEra" :mode="filters.mode" :collection="filters.collection" :bookmarks="bookmarks" :search-loading="searchLoading" :shortcut-label="shortcutLabel" :drawer="true" @close="closeOverlays" @select="selectWork" @recommend="selectRecommendation" @update-form="updateFilter('form', $event)" @update-subform="updateFilter('subform', $event)" @update-language="updateFilter('language', $event)" @update-original-language="updateFilter('originalLanguage', $event)" @update-topic="updateFilter('topic', $event)" @update-topic-group="updateFilter('topicGroup', $event)" @update-country="updateFilter('country', $event)" @update-region="updateFilter('region', $event)" @update-era="updateFilter('era', $event)" @update-author="updateFilter('author', $event)" @update-author-era="updateFilter('authorEra', $event)" @update-mode="updateFilter('mode', $event)" @update-collection="updateFilter('collection', $event)" @reset="resetFilters" />
      </div>
    </Transition>
  </div>
</template>
