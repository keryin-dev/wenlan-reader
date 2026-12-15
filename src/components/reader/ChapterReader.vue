<script setup>
import { computed, ref, shallowRef, watch } from 'vue'
import { chapterLabel, loadChapter } from '../../lib/editions.js'
import AppIcon from '../ui/AppIcon.vue'

const props = defineProps({ work: { type: Object, required: true } })
const index = defineModel('index', { type: Number, required: true })
const chapters = computed(() => props.work.edition.chapters)
const paragraphs = shallowRef([])
const loading = ref(false)
const failed = ref(false)
const retry = ref(0)

watch([index, retry], async ([position], previous, onCleanup) => {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)
  let current = true
  onCleanup(() => {
    current = false
    clearTimeout(timeout)
    controller.abort()
  })
  loading.value = true
  failed.value = false
  paragraphs.value = []
  try {
    const lines = await loadChapter(props.work, position, controller.signal)
    if (current)
      paragraphs.value = lines
  }
  catch {
    if (current)
      failed.value = true
  }
  finally {
    clearTimeout(timeout)
    if (current)
      loading.value = false
  }
}, { immediate: true })
</script>

<template>
  <section class="chapter-reader" aria-label="在线阅读">
    <div v-if="chapters.length > 1" class="chapter-tools">
      <button class="pager-button" aria-label="上一章" :disabled="index === 0" @click="index--">
        <AppIcon name="chevron-left" />上一章
      </button>
      <select v-model="index" aria-label="选择章节">
        <option v-for="(chapter, position) in chapters" :key="chapter" :value="position">
          {{ chapterLabel(work.edition, position) }} · {{ position + 1 }}/{{ chapters.length }}
        </option>
      </select>
      <button class="pager-button" aria-label="下一章" :disabled="index === chapters.length - 1" @click="index++">
        下一章<AppIcon name="chevron-right" />
      </button>
    </div>
    <div class="chapter-source" lang="zh-CN">
      <span v-if="work.language === 'ja'">日文原作 · 渋谷栄一校订 · CC BY-SA 3.0</span>
      <span v-else-if="work.englishTranslator">英译 · {{ work.englishTranslator }}</span>
      <a :href="work.sources[0].url" target="_blank" rel="noreferrer">{{ work.edition.type === 'standard' ? 'Standard Ebooks' : '维基文库' }} ↗</a>
    </div>
    <p v-if="loading" class="chapter-status" role="status">
      正在加载正文…
    </p>
    <div v-else-if="failed" class="chapter-status" role="alert">
      <p>当前章节暂时无法加载，可重试或前往来源页阅读。</p>
      <button class="outline-button" @click="retry++">
        重新加载
      </button>
      <a :href="work.sources[0].url" target="_blank" rel="noreferrer">打开来源页 ↗</a>
    </div>
    <div v-else :key="index" class="chapter-text" :class="{ 'chapter-poem': work.form === 'poetry' }" tabindex="0" :aria-label="chapterLabel(work.edition, index)">
      <p v-for="(paragraph, line) in paragraphs" :key="line">
        {{ paragraph }}
      </p>
    </div>
  </section>
</template>
