<script setup>
import { computed, onUnmounted, shallowRef, useTemplateRef, watch } from 'vue'
import { countryLabels, defaultCatalogFilters, formLabels, languageLabels, literaryForms, normaliseCountry, regionLabels, subformLabels, topicGroupFor, topicGroupLabels } from '../../lib/reading.js'
import AppIcon from '../ui/AppIcon.vue'
import CatalogList from './CatalogList.vue'

const props = defineProps({
  allWorks: { type: Array, required: true },
  works: { type: Array, required: true },
  recommendation: { type: Object, default: null },
  selectedId: { type: String, default: '' },
  form: { type: String, default: 'all' },
  subform: { type: String, default: 'all' },
  language: { type: String, default: defaultCatalogFilters.language },
  originalLanguage: { type: String, default: 'all' },
  topic: { type: String, default: 'all' },
  topicGroup: { type: String, default: 'all' },
  country: { type: String, default: 'all' },
  region: { type: String, default: 'all' },
  era: { type: String, default: 'all' },
  author: { type: String, default: 'all' },
  authorEra: { type: String, default: 'all' },
  mode: { type: String, default: defaultCatalogFilters.mode },
  collection: { type: String, default: 'all' },
  bookmarks: { type: Array, default: () => [] },
  searchLoading: Boolean,
  searchError: Boolean,
  catalogError: Boolean,
  expandedMatches: { type: Number, default: 0 },
  expandWithinLanguage: Boolean,
  references: { type: Array, default: () => [] },
  drawer: Boolean,
  shortcutLabel: { type: String, default: '⌘K' },
})
const emit = defineEmits(['select', 'recommend', 'close', 'reset', 'openReference', 'expandSearch', 'prefetchSearch', 'retrySearch', 'retryCatalog', 'updateForm', 'updateSubform', 'updateLanguage', 'updateOriginalLanguage', 'updateTopic', 'updateTopicGroup', 'updateCountry', 'updateRegion', 'updateEra', 'updateAuthor', 'updateAuthorEra', 'updateMode', 'updateCollection'])
const query = defineModel('query', { type: String, default: '' })
const searchDelay = 160
const draftQuery = shallowRef(query.value)
let queryTimer = 0
function commitQuery() {
  window.clearTimeout(queryTimer)
  queryTimer = 0
  if (draftQuery.value !== query.value)
    query.value = draftQuery.value
}
watch(query, (value) => {
  window.clearTimeout(queryTimer)
  queryTimer = 0
  draftQuery.value = value
})
watch(draftQuery, (value) => {
  window.clearTimeout(queryTimer)
  if (value === query.value)
    return
  if (!value.trim()) {
    commitQuery()
    return
  }
  if (!props.searchError && !props.searchLoading)
    emit('prefetchSearch')
  queryTimer = window.setTimeout(commitQuery, searchDelay)
})
onUnmounted(commitQuery)
function clearSearch(event) {
  if (!draftQuery.value)
    return
  event.stopPropagation()
  draftQuery.value = ''
}
function resetFilters() {
  window.clearTimeout(queryTimer)
  queryTimer = 0
  draftQuery.value = query.value
  emit('reset')
}
const searchInput = useTemplateRef('searchInput')
const filtersOpen = shallowRef(false)
const advancedFilterKeys = ['originalLanguage', 'subform', 'topicGroup', 'topic', 'region', 'author', 'authorEra', 'era', 'mode', 'collection']

const topics = computed(() => [...new Set(props.allWorks.flatMap(work => work.topics || []))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const countries = computed(() => [...new Set(props.allWorks.map(work => normaliseCountry(work.authorCountry || work.country)).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const regions = computed(() => [...new Set(props.allWorks.filter(work => props.country === 'all' || normaliseCountry(work.country) === props.country).map(work => work.authorRegion).filter(Boolean))])
const originalLanguages = computed(() => [...new Set(props.allWorks.map(work => work.originalLanguage).filter(Boolean))])
const subforms = computed(() => [...new Set(props.allWorks.filter(work => props.form === 'all' || (props.form === 'literature' ? literaryForms.includes(work.form) : props.form === work.form)).map(work => work.subform).filter(Boolean))].sort((a, b) => (subformLabels[a] || a).localeCompare(subformLabels[b] || b, 'zh-CN')))
const eras = computed(() => [...new Set(props.allWorks.map(work => work.era).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const authorEras = computed(() => [...new Set(props.allWorks.map(work => work.authorEra).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const availableTopicGroups = computed(() => {
  const available = new Set(props.allWorks.flatMap(work => work.topicGroups))
  return Object.entries(topicGroupLabels).filter(([id]) => available.has(id))
})
const authors = computed(() => {
  const unique = new Map()
  for (const work of props.allWorks) {
    if (!work.authorId || unique.has(work.authorId))
      continue
    unique.set(work.authorId, { id: work.authorId, name: work.authorName, country: normaliseCountry(work.authorCountry || work.country), region: work.authorRegion || '', era: work.authorEra || '' })
  }
  return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
})
const groupedTopics = computed(() => Object.entries(topicGroupLabels)
  .map(([id, label]) => ({ id, label, topics: topics.value.filter(topic => topicGroupFor(topic) === id) }))
  .filter(group => group.topics.length && (props.topicGroup === 'all' || props.topicGroup === group.id)))
const topLevelForms = ['poetry', 'essay', 'literature']
const resultLabel = computed(() => `${props.works.length}/${props.allWorks.length}`)
const hasFilters = computed(() => query.value || Object.keys(defaultCatalogFilters).some(key => key !== 'query' && props[key] !== defaultCatalogFilters[key]))
const advancedFilterCount = computed(() => advancedFilterKeys.filter(key => props[key] !== defaultCatalogFilters[key]).length)

function focusSearch() {
  searchInput.value?.focus()
}
defineExpose({ focusSearch })
</script>

<template>
  <aside class="catalog-panel" :role="drawer ? 'dialog' : undefined" :aria-modal="drawer ? 'true' : undefined" aria-label="作品目录">
    <div class="catalog-heading">
      <h2>作品</h2>
      <button v-if="hasFilters" class="reset-filters" @click="resetFilters">
        重置
      </button>
      <span class="catalog-count">{{ resultLabel }}</span>
      <button v-if="drawer" class="catalog-close" aria-label="关闭目录" @click="emit('close')">
        <AppIcon name="close" />
      </button>
    </div>

    <button v-if="recommendation" class="recommendation-row" :class="{ selected: selectedId === recommendation.id }" @click="emit('recommend')">
      <span class="recommendation-kicker">今日荐读</span>
      <strong :lang="recommendation.language">{{ recommendation.title }}</strong>
      <small>{{ recommendation.authorName }} · {{ recommendation.authorEra || recommendation.era }}</small>
      <em :lang="recommendation.language">{{ recommendation.preview || recommendation.summary }}</em>
    </button>

    <label class="search-box">
      <AppIcon name="search" class="search-icon" />
      <input ref="searchInput" v-model="draftQuery" type="search" placeholder="搜索作品、作者、诗句" aria-label="搜索作品、作者、诗句" @keydown.enter="commitQuery" @keydown.esc="clearSearch">
      <span v-if="searchLoading" class="search-loading" aria-label="正在载入正文索引" />
      <kbd v-else-if="!draftQuery">{{ shortcutLabel }}</kbd>
    </label>

    <div class="filter-row" role="group" aria-label="作品体裁">
      <span class="filter-row-label">体裁</span>
      <button class="filter-chip" :class="{ active: form === 'all' }" :aria-pressed="form === 'all'" @click="emit('updateForm', 'all')">
        全部
      </button>
      <button v-for="key in topLevelForms" :key="key" class="filter-chip" :class="{ active: form === key }" :aria-pressed="form === key" @click="emit('updateForm', key)">
        {{ formLabels[key] }}
      </button>
    </div>

    <div class="catalog-quick-filters">
      <div class="filter-row language-filters" role="group" aria-label="作品语言">
        <span class="filter-row-label">语种</span>
        <button class="filter-chip" :class="{ active: language === 'zh' }" :aria-pressed="language === 'zh'" @click="emit('updateLanguage', 'zh')">
          中文
        </button>
        <button class="filter-chip" :class="{ active: language === 'en' }" :aria-pressed="language === 'en'" @click="emit('updateLanguage', 'en')">
          English
        </button>
        <button class="filter-chip" :class="{ active: language === 'ja' }" :aria-pressed="language === 'ja'" @click="emit('updateLanguage', 'ja')">
          日语
        </button>
        <button class="filter-chip" :class="{ active: language === 'all' }" :aria-pressed="language === 'all'" @click="emit('updateLanguage', 'all')">
          全部语种
        </button>
      </div>
      <div class="filter-row author-country-filters" role="group" aria-label="作者国家或地区">
        <span class="filter-row-label">作者国别</span>
        <button class="filter-chip" :class="{ active: country === 'all' }" :aria-pressed="country === 'all'" @click="emit('updateCountry', 'all')">
          全部
        </button>
        <button v-for="item in countries" :key="item" class="filter-chip" :class="{ active: country === item }" :aria-pressed="country === item" @click="emit('updateCountry', item)">
          {{ countryLabels[item] || item }}
        </button>
      </div>
    </div>

    <details class="catalog-filters" @toggle="filtersOpen = $event.target.open">
      <summary><span>更多筛选</span><span v-if="advancedFilterCount" class="filter-count">{{ advancedFilterCount }}</span><AppIcon name="chevron-down" /></summary>
      <div v-if="filtersOpen" class="filter-select-grid">
        <label>作品范围<select :value="mode" @change="emit('updateMode', $event.target.value)"><option value="all">全部作品</option><option value="reading">不含推荐</option><option value="full">仅看站内全文</option><option value="online">仅看外部版本</option><option value="catalog">仅看推荐</option></select></label>
        <label>书签<select :value="collection" @change="emit('updateCollection', $event.target.value)"><option value="all">全部</option><option value="bookmark">我的书签</option></select></label>
        <label>语言<select :value="language" @change="emit('updateLanguage', $event.target.value)"><option value="all">全部</option><option value="zh">中文</option><option value="en">English</option><option value="ja">日语</option></select></label>
        <label>原作语言<select :value="originalLanguage" @change="emit('updateOriginalLanguage', $event.target.value)"><option value="all">全部</option><option v-for="item in originalLanguages" :key="item" :value="item">{{ languageLabels[item] || item }}</option></select></label>
        <label>细分体裁<select :value="subform" @change="emit('updateSubform', $event.target.value)"><option value="all">全部</option><option v-for="item in subforms" :key="item" :value="item">{{ subformLabels[item] || item }}</option></select></label>
        <label>主题域<select :value="topicGroup" @change="emit('updateTopicGroup', $event.target.value)"><option value="all">全部</option><option v-for="([key, label]) in availableTopicGroups" :key="key" :value="key">{{ label }}</option></select></label>
        <label>主题<select :value="topic" @change="emit('updateTopic', $event.target.value)"><option value="all">全部</option><optgroup v-for="group in groupedTopics" :key="group.id" :label="group.label"><option v-for="item in group.topics" :key="item" :value="item">{{ item }}</option></optgroup></select></label>
        <label>作者国家/地区<select :value="country" @change="emit('updateCountry', $event.target.value)"><option value="all">全部</option><option v-for="item in countries" :key="item" :value="item">{{ countryLabels[item] || item }}</option></select></label>
        <label>作者地区<select :value="region" @change="emit('updateRegion', $event.target.value)"><option value="all">全部</option><option v-for="item in regions" :key="item" :value="item">{{ regionLabels[item] || item }}</option></select></label>
        <label>作者<select :value="author" @change="emit('updateAuthor', $event.target.value)"><option value="all">全部</option><option v-for="item in authors" :key="item.id" :value="item.id">{{ item.name }} · {{ countryLabels[item.country] || item.country }}<template v-if="item.region"> · {{ regionLabels[item.region] || item.region }}</template><template v-if="item.era"> · {{ item.era }}</template></option></select></label>
        <label>朝代/时代<select :value="authorEra" @change="emit('updateAuthorEra', $event.target.value)"><option value="all">全部</option><option v-for="item in authorEras" :key="item" :value="item">{{ item }}</option></select></label>
        <label>作品时期<select :value="era" @change="emit('updateEra', $event.target.value)"><option value="all">全部</option><option v-for="item in eras" :key="item" :value="item">{{ item }}</option></select></label>
      </div>
    </details>

    <button v-if="searchError && query" class="outline-button" @click="emit('retrySearch')">
      正文检索暂不可用，点击重试
    </button>
    <button v-if="expandedMatches" class="outline-button expand-search" @click="emit('expandSearch')">
      {{ expandWithinLanguage ? `查看${languageLabels[language]}全部作品` : '查看全部语种与推荐' }}（{{ expandedMatches }}）
    </button>
    <div v-if="references.length" class="catalog-references">
      <button v-for="item in references" :key="`${item.id}-${item.section}`" class="outline-button" @click="emit('openReference', item)">
        {{ item.name }} · {{ item.section === 'pending' ? '待考篇目' : '延伸书目' }}{{ item.title ? `《${item.title}》` : `（${item.count}）` }}
      </button>
    </div>
    <CatalogList v-if="works.length" :works="works" :bookmarks="bookmarks" :selected-id="selectedId" :drawer="drawer" @select="emit('select', $event)" />
    <div v-else class="catalog-list empty-state" role="status">
      <button v-if="catalogError" class="outline-button" @click="emit('retryCatalog')">
        目录加载失败，点击重试
      </button>
      <p v-else-if="!allWorks.length || searchLoading">
        正在查找作品…
      </p>
      <template v-else>
        <p>{{ references.length ? '以上为书目线索，尚未独立收录。' : '当前筛选下没有匹配的作品' }}</p>
        <button v-if="hasFilters" class="outline-button" @click="resetFilters">
          清除筛选
        </button>
      </template>
    </div>
  </aside>
</template>
