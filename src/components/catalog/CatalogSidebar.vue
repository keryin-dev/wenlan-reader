<script setup>
import { computed, ref } from 'vue'
import { formLabels } from '../../content/works.js'
import { normaliseCountry } from '../../lib/reading.js'

const props = defineProps({
  allWorks: { type: Array, required: true },
  works: { type: Array, required: true },
  selectedId: { type: String, default: '' },
  form: { type: String, default: 'all' },
  language: { type: String, default: 'all' },
  topic: { type: String, default: 'all' },
  country: { type: String, default: 'all' },
  era: { type: String, default: 'all' },
  mode: { type: String, default: 'all' },
  bookmarks: { type: Array, default: () => [] },
  searchLoading: Boolean,
  drawer: Boolean,
})
const emit = defineEmits(['select', 'close', 'updateForm', 'updateLanguage', 'updateTopic', 'updateCountry', 'updateEra', 'updateMode'])
const query = defineModel('query', { type: String, default: '' })
const searchInput = ref(null)

const topics = computed(() => [...new Set(props.allWorks.flatMap(work => work.topics || []))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const countries = computed(() => [...new Set(props.allWorks.map(work => normaliseCountry(work.country)).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const eras = computed(() => [...new Set(props.allWorks.map(work => work.era).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const resultLabel = computed(() => `${props.works.length}/${props.allWorks.length}`)
const countryLabels = { 'United States': '美国', 'United Kingdom': '英国' }

function focusSearch() {
  searchInput.value?.focus()
}
defineExpose({ focusSearch })
</script>

<template>
  <aside class="catalog-panel" :role="drawer ? 'dialog' : undefined" :aria-modal="drawer ? 'true' : undefined" aria-label="作品目录">
    <div class="catalog-heading">
      <h2>作品</h2>
      <span class="catalog-count">{{ resultLabel }}</span>
      <button v-if="drawer" class="catalog-close" aria-label="关闭目录" @click="emit('close')">
        ×
      </button>
    </div>

    <label class="search-box">
      <span class="search-icon">⌕</span>
      <input ref="searchInput" v-model="query" type="search" placeholder="搜索作品、作者">
      <span v-if="searchLoading" class="search-loading" aria-label="正在载入正文索引" />
      <kbd>⌘K</kbd>
    </label>

    <div class="filter-row" aria-label="体裁">
      <button class="filter-chip" :class="{ active: form === 'all' }" @click="emit('updateForm', 'all')">
        全部
      </button>
      <button v-for="[key, label] in Object.entries(formLabels)" :key="key" class="filter-chip" :class="{ active: form === key }" @click="emit('updateForm', key)">
        {{ label }}
      </button>
    </div>

    <details class="catalog-filters">
      <summary>筛选</summary>
      <div class="filter-select-grid">
        <label>语言<select :value="language" @change="emit('updateLanguage', $event.target.value)"><option value="all">全部</option><option value="zh">中文</option><option value="en">English</option></select></label>
        <label>主题<select :value="topic" @change="emit('updateTopic', $event.target.value)"><option value="all">全部</option><option v-for="item in topics" :key="item" :value="item">{{ item }}</option></select></label>
        <label>国家<select :value="country" @change="emit('updateCountry', $event.target.value)"><option value="all">全部</option><option v-for="item in countries" :key="item" :value="item">{{ countryLabels[item] || item }}</option></select></label>
        <label>时期<select :value="era" @change="emit('updateEra', $event.target.value)"><option value="all">全部</option><option v-for="item in eras" :key="item" :value="item">{{ item }}</option></select></label>
        <label>篇幅<select :value="mode" @change="emit('updateMode', $event.target.value)"><option value="all">全文与目录</option><option value="full">全文</option><option value="catalog">长篇目录</option><option value="bookmark">我的书签</option></select></label>
      </div>
    </details>

    <div class="catalog-list" role="list">
      <button v-for="work in works" :key="work.id" class="work-row" :class="{ selected: selectedId === work.id }" role="listitem" @click="emit('select', work.id)">
        <span class="work-row-mark" :class="`mark-${work.language}`">{{ work.language === 'en' ? 'EN' : '文' }}</span>
        <span class="work-row-copy"><strong>{{ work.title }}</strong><span>{{ work.authorName }} · {{ work.era }}<i v-if="work.mode === 'catalog'"> · 目录</i></span></span>
      </button>
      <p v-if="!works.length" class="empty-state">
        没有匹配作品
      </p>
    </div>
  </aside>
</template>
