<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { formLabels } from '../../content/works.js'
import { countryLabels, defaultCatalogFilters, languageLabels, normaliseCountry, regionLabels, subformLabels, topicGroupFor, topicGroupLabels, topicGroupsForWork } from '../../lib/reading.js'
import AppIcon from '../ui/AppIcon.vue'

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
  drawer: Boolean,
  shortcutLabel: { type: String, default: '⌘K' },
})
const emit = defineEmits(['select', 'recommend', 'close', 'reset', 'updateForm', 'updateSubform', 'updateLanguage', 'updateOriginalLanguage', 'updateTopic', 'updateTopicGroup', 'updateCountry', 'updateRegion', 'updateEra', 'updateAuthor', 'updateAuthorEra', 'updateMode', 'updateCollection'])
const query = defineModel('query', { type: String, default: '' })
const searchInput = ref(null)
const list = ref(null)
const formMarks = { poetry: '诗', essay: '文', story: '说', novel: '书' }
const advancedFilterKeys = ['originalLanguage', 'subform', 'topicGroup', 'topic', 'region', 'author', 'authorEra', 'era', 'mode', 'collection']

const topics = computed(() => [...new Set(props.allWorks.flatMap(work => work.topics || []))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const countries = computed(() => [...new Set(props.allWorks.map(work => normaliseCountry(work.authorCountry || work.country)).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const regions = computed(() => [...new Set(props.allWorks.filter(work => props.country === 'all' || normaliseCountry(work.country) === props.country).map(work => work.authorRegion).filter(Boolean))])
const originalLanguages = computed(() => [...new Set(props.allWorks.map(work => work.originalLanguage).filter(Boolean))])
const subforms = computed(() => [...new Set(props.allWorks.filter(work => props.form === 'all' || (props.form === 'literature' ? ['story', 'novel'].includes(work.form) : props.form === work.form)).map(work => work.subform).filter(Boolean))].sort((a, b) => (subformLabels[a] || a).localeCompare(subformLabels[b] || b, 'zh-CN')))
const eras = computed(() => [...new Set(props.allWorks.map(work => work.era).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const authorEras = computed(() => [...new Set(props.allWorks.map(work => work.authorEra).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const availableTopicGroups = computed(() => {
  const available = new Set(props.allWorks.flatMap(topicGroupsForWork))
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

function workCountry(work) {
  const country = normaliseCountry(work.authorCountry || work.country)
  return countryLabels[country] || country
}
function focusSearch() {
  searchInput.value?.focus()
}
async function revealSelected() {
  await nextTick()
  const row = list.value?.querySelector('.work-row.selected')
  if (!row)
    return
  const top = row.offsetTop
  const bottom = top + row.offsetHeight
  if (top < list.value.scrollTop || bottom > list.value.scrollTop + list.value.clientHeight)
    list.value.scrollTop = top - (list.value.clientHeight - row.offsetHeight) / 2
}
watch(() => props.selectedId, revealSelected)
onMounted(revealSelected)
defineExpose({ focusSearch })
</script>

<template>
  <aside class="catalog-panel" :role="drawer ? 'dialog' : undefined" :aria-modal="drawer ? 'true' : undefined" aria-label="作品目录">
    <div class="catalog-heading">
      <h2>作品</h2>
      <button v-if="hasFilters" class="reset-filters" @click="emit('reset')">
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
      <input ref="searchInput" v-model="query" type="search" placeholder="搜索作品、作者、诗句" aria-label="搜索作品、作者、诗句">
      <span v-if="searchLoading" class="search-loading" aria-label="正在载入正文索引" />
      <kbd v-else-if="!query">{{ shortcutLabel }}</kbd>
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
      <div class="filter-row" role="group" aria-label="作品语言">
        <span class="filter-row-label">语种</span>
        <button class="filter-chip" :class="{ active: language === 'zh' }" :aria-pressed="language === 'zh'" @click="emit('updateLanguage', 'zh')">
          中文
        </button>
        <button class="filter-chip" :class="{ active: language === 'en' }" :aria-pressed="language === 'en'" @click="emit('updateLanguage', 'en')">
          English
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

    <details class="catalog-filters">
      <summary><span>更多筛选</span><span v-if="advancedFilterCount" class="filter-count">{{ advancedFilterCount }}</span><AppIcon name="chevron-down" /></summary>
      <div class="filter-select-grid">
        <label>是否推荐<select :value="mode" @change="emit('updateMode', $event.target.value)"><option value="full">不含推荐</option><option value="catalog">仅看推荐</option><option value="all">全部作品</option></select></label>
        <label>书签<select :value="collection" @change="emit('updateCollection', $event.target.value)"><option value="all">全部</option><option value="bookmark">我的书签</option></select></label>
        <label>语言<select :value="language" @change="emit('updateLanguage', $event.target.value)"><option value="all">全部</option><option value="zh">中文</option><option value="en">English</option></select></label>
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

    <div ref="list" class="catalog-list">
      <TransitionGroup name="row" tag="div" class="catalog-rows" role="list">
        <div v-for="(work, index) in works" :key="work.id" role="listitem" :style="{ '--row-index': index }">
          <button class="work-row" :class="{ selected: selectedId === work.id }" :aria-current="selectedId === work.id ? 'page' : undefined" @click="emit('select', work.id)">
            <span class="work-row-mark" :class="`mark-${work.language}`" aria-hidden="true">{{ formMarks[work.form] || '文' }}</span>
            <span class="work-row-copy">
              <span class="work-row-title"><strong :lang="work.language">{{ work.title }}</strong><span v-if="work.mode === 'catalog'" class="work-recommendation-badge" aria-label="目录推荐" title="目录推荐">荐</span></span>
              <span class="work-row-meta">{{ work.authorName }} · {{ workCountry(work) }}<template v-if="work.authorRegion"> · {{ regionLabels[work.authorRegion] || work.authorRegion }}</template> · {{ work.authorEra || work.era }}</span>
            </span>
            <AppIcon v-if="bookmarks.includes(work.id)" name="star-filled" class="work-row-bookmark" />
          </button>
        </div>
      </TransitionGroup>
      <div v-if="!works.length" class="empty-state">
        <p>没有匹配的作品</p>
        <button v-if="hasFilters" class="outline-button" @click="emit('reset')">
          清除筛选
        </button>
      </div>
    </div>
  </aside>
</template>
