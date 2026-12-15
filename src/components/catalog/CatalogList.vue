<script setup>
import { computed, nextTick, onMounted, onUnmounted, shallowRef, useTemplateRef, watch } from 'vue'
import { catalogWindow } from '../../lib/catalog.js'
import { countryLabels, regionLabels } from '../../lib/reading.js'
import AppIcon from '../ui/AppIcon.vue'

const props = defineProps({
  works: { type: Array, required: true },
  selectedId: { type: String, required: true },
  bookmarks: { type: Array, required: true },
  drawer: Boolean,
})
const emit = defineEmits(['select'])
const formMarks = { poetry: '诗', essay: '文', story: '说', novel: '书', drama: '剧' }
const list = useTemplateRef('list')
const scrollTop = shallowRef(0)
const viewportHeight = shallowRef(0)
const rowHeight = computed(() => props.drawer ? 54 : 52)
const range = computed(() => catalogWindow(props.works.length, rowHeight.value, viewportHeight.value, scrollTop.value))
const rows = computed(() => props.works.slice(range.value.first, range.value.end))
const spacing = computed(() => ({
  paddingTop: `${range.value.first * rowHeight.value}px`,
  paddingBottom: `${(props.works.length - range.value.end) * rowHeight.value}px`,
}))

function revealRow(index) {
  const top = index * rowHeight.value
  if (index < 0 || top < scrollTop.value || top + rowHeight.value > scrollTop.value + viewportHeight.value) {
    const target = Math.max(0, top - (viewportHeight.value - rowHeight.value) / 2)
    list.value.scrollTo({ top: target, behavior: 'instant' })
    scrollTop.value = list.value.scrollTop
  }
}
function revealSelected() {
  revealRow(props.works.findIndex(work => work.id === props.selectedId))
}
async function moveFocus(event, index) {
  if (event.metaKey || event.ctrlKey || event.altKey)
    return
  const last = props.works.length - 1
  const targets = { ArrowDown: Math.min(index + 1, last), ArrowUp: Math.max(index - 1, 0), Home: 0, End: last }
  if (!Object.hasOwn(targets, event.key))
    return
  event.preventDefault()
  const target = targets[event.key]
  revealRow(target)
  await nextTick()
  list.value?.querySelector(`[aria-posinset="${target + 1}"] button`)?.focus({ preventScroll: true })
}
function measure() {
  viewportHeight.value = list.value.clientHeight
}
const observer = new ResizeObserver(measure)
onMounted(() => {
  observer.observe(list.value)
  measure()
  revealSelected()
})
onUnmounted(() => observer.disconnect())
watch([() => props.selectedId, () => props.works], revealSelected, { flush: 'post' })
</script>

<template>
  <div ref="list" class="catalog-list" @scroll.passive="scrollTop = $event.target.scrollTop">
    <div class="catalog-rows" role="list" :style="spacing">
      <div v-for="(work, index) in rows" :key="work.id" role="listitem" :aria-posinset="range.first + index + 1" :aria-setsize="works.length">
        <button class="work-row" :class="{ selected: selectedId === work.id }" :aria-current="selectedId === work.id ? 'page' : undefined" :style="{ height: `${rowHeight}px` }" @keydown="moveFocus($event, range.first + index)" @click="emit('select', work.id)">
          <span class="work-row-mark" :class="`mark-${work.language}`" aria-hidden="true">{{ formMarks[work.form] || '文' }}</span>
          <span class="work-row-copy">
            <span class="work-row-title">
              <strong :lang="work.language">{{ work.title }}</strong>
              <span v-if="work.mode === 'catalog'" class="work-recommendation-badge" aria-label="目录推荐" title="目录推荐">荐</span>
              <span v-if="work.edition?.type === 'local'" class="work-online-badge">全文</span>
              <span v-else-if="work.mode === 'online'" class="work-online-badge">{{ work.audioOnly ? '朗读' : '原文 ↗' }}</span>
            </span>
            <span class="work-row-meta"><template v-if="work.chineseTitle">{{ work.chineseTitle }} · </template>{{ work.authorName }} · {{ countryLabels[work.country] || work.country }}<template v-if="work.authorRegion"> · {{ regionLabels[work.authorRegion] || work.authorRegion }}</template> · {{ work.authorEra || work.era }}</span>
          </span>
          <AppIcon v-if="bookmarks.includes(work.id)" name="star-filled" class="work-row-bookmark" />
        </button>
      </div>
    </div>
  </div>
</template>
