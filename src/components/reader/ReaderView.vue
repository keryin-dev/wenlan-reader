<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { fontSizes, lineHeights, sceneryModes } from '../../lib/preferences.js'
import { countryLabels, formLabels, groupReadingLines, moodLabels, readingLineText, splitLine } from '../../lib/reading.js'
import AppIcon from '../ui/AppIcon.vue'
import WenlanSeal from '../ui/WenlanSeal.vue'

const props = defineProps({
  work: { type: Object, required: true },
  showPinyin: { type: Boolean, default: false },
  showTranslation: Boolean,
  bookmarked: Boolean,
  mood: { type: String, default: 'auto' },
  fontSize: { type: Number, default: 24 },
  lineHeight: { type: Number, default: 2.05 },
  vertical: Boolean,
  scenery: { type: String, default: 'flow' },
  previousWork: { type: Object, default: null },
  nextWork: { type: Object, default: null },
})
const emit = defineEmits(['togglePinyin', 'toggleTranslation', 'toggleVertical', 'openAuthor', 'openNote', 'setMood', 'setScenery', 'toggleBookmark', 'setFontSize', 'setLineHeight', 'share', 'select'])

const fontSizeLabels = { 20: '小', 24: '中', 28: '大', 32: '特大' }
const lineHeightLabels = { 1.7: '紧', 2.05: '适中', 2.4: '宽' }
const sceneryLabels = { flow: '流动', still: '静止', off: '关闭' }

const root = ref(null)
const linkedLine = ref(-1)
const isChinese = computed(() => props.work.language === 'zh')
const isProse = computed(() => ['essay', 'story'].includes(props.work.form))
const isPoem = computed(() => props.work.form === 'poetry')
const verticalMode = computed(() => props.vertical && isChinese.value)
const rubyMode = computed(() => isChinese.value && props.showPinyin && Boolean(props.work.pinyin?.length))
const author = computed(() => props.work.author || { name: props.work.authorName || '佚名' })
const notes = computed(() => props.work.notes || [])
const proseFontSize = computed(() => Math.max(props.fontSize - 3, 17))
const minutes = computed(() => props.work.minutes || (isChinese.value ? 1 : 2))
const englishVersion = computed(() => props.work.originalLanguage !== 'en' && props.work.language === 'en')
const linesAlign = computed(() => props.work.translation?.length === props.work.lines?.length)
const lineGroups = computed(() => groupReadingLines(props.work, { pairPoetry: !verticalMode.value }))

function chunks(line, index) {
  const pinyin = typeof line === 'string' ? props.work.pinyin?.[index] : line.pinyin
  return splitLine(readingLineText(line), notes.value, index, Array.isArray(pinyin) ? pinyin : [])
}
function contentLabel(entry) {
  return typeof entry === 'string' ? entry : entry.label || entry.title || ''
}
function openSegmentNote(segment) {
  if (segment.note)
    emit('openNote', segment.note)
}
function linkLine(index, event) {
  if (props.showTranslation && linesAlign.value && event.pointerType === 'mouse')
    linkedLine.value = index
}
function unlinkLine(index) {
  if (linkedLine.value === index)
    linkedLine.value = -1
}
function handleVerticalWheel(event) {
  const element = event.currentTarget
  if (!verticalMode.value || event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || element.scrollWidth <= element.clientWidth)
    return
  event.preventDefault()
  element.scrollLeft -= event.deltaY * (event.deltaMode === 1 ? 32 : 1)
}
function closeMenus(event) {
  for (const menu of root.value?.querySelectorAll('details.popover-menu[open]') || []) {
    if (!menu.contains(event.target))
      menu.open = false
  }
}
function handleKeydown(event) {
  const menu = event.key === 'Escape' && root.value?.querySelector('details.popover-menu[open]')
  if (!menu)
    return
  menu.open = false
  menu.querySelector('summary')?.focus()
}
onMounted(() => {
  document.addEventListener('pointerdown', closeMenus)
  document.addEventListener('keydown', handleKeydown)
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', closeMenus)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <article ref="root" class="reader-view" :class="{ 'reader-reveal': mood !== 'off' }" :lang="work.language" :style="{ '--reader-font-size': `${fontSize}px`, '--reader-prose-font-size': `${proseFontSize}px`, '--reader-line-height': lineHeight }">
    <header class="reader-header">
      <div class="reader-heading">
        <p class="reader-byline">
          <span>{{ formLabels[work.form] || work.form }}</span>
          <span>{{ work.yearLabel || work.era }}</span>
          <span>{{ countryLabels[work.country] || work.country }}</span>
        </p>
        <h1>{{ work.title }}</h1>
        <div class="reader-author-row">
          <button class="author-link" :title="`${author.name} · 作者生平`" @click="emit('openAuthor', author)">
            {{ author.name }}
          </button>
          <span v-if="work.mode !== 'catalog'" class="reading-time">{{ isChinese ? '约 ' : '' }}{{ minutes }}{{ isChinese ? ' 分钟' : ' min' }}</span>
        </div>
      </div>
      <div class="reader-header-actions">
        <button class="icon-button bookmark-toggle" :aria-pressed="bookmarked" :aria-label="bookmarked ? '取消收藏' : '收藏'" :title="bookmarked ? '取消收藏' : '收藏'" @click="emit('toggleBookmark')">
          <AppIcon :name="bookmarked ? 'star-filled' : 'star'" />
        </button>
        <button class="icon-button" aria-label="分享作品" title="分享作品" @click="emit('share')">
          <AppIcon name="share" />
        </button>
      </div>
    </header>

    <details v-if="work.mode !== 'catalog' && work.summary" class="reader-intro">
      <summary><AppIcon name="chevron-down" />简介</summary>
      <p>{{ work.summary }}</p>
      <p v-if="work.reason">
        {{ work.reason }}
      </p>
    </details>

    <div v-if="work.mode === 'catalog'" class="catalog-reading-card">
      <p class="catalog-recommendation-notice">
        <span class="work-recommendation-badge">荐</span>目录推荐 · 本站提供简介与目录，全文请见在线版本。
      </p>
      <p class="catalog-summary">
        {{ work.summary }}
      </p>
      <p class="catalog-scope">
        {{ work.tocLabel || '精选目录' }}
      </p>
      <div class="catalog-source-links">
        <a v-for="source in work.sources || []" :key="source.url" :href="source.url" target="_blank" rel="noreferrer">在线版本：{{ source.label }} ↗</a>
      </div>
      <ol v-if="work.contents?.length" class="contents-list">
        <li v-for="(entry, index) in work.contents" :key="entry.id || index">
          <span>{{ String(index + 1).padStart(2, '0') }}</span>
          <a v-if="entry.href?.startsWith('https://')" :href="entry.href" target="_blank" rel="noreferrer">{{ contentLabel(entry) }}</a>
          <span v-else>{{ contentLabel(entry) }}</span>
        </li>
      </ol>
    </div>

    <template v-else>
      <div class="reader-toolbar">
        <div class="toolbar-actions" role="group" aria-label="阅读选项">
          <button v-if="isChinese" class="toolbar-toggle" :aria-pressed="showPinyin" @click="emit('togglePinyin')">
            拼音
          </button>
          <button v-if="work.translation?.length" class="toolbar-toggle" :aria-pressed="showTranslation" @click="emit('toggleTranslation')">
            {{ isChinese ? '白话译解' : '中译' }}
          </button>
          <button v-if="isChinese" class="toolbar-toggle" :aria-pressed="vertical" title="竖排阅读" @click="emit('toggleVertical')">
            竖排
          </button>
          <span v-if="notes.length" class="note-count" title="点击带虚线的词语看注释">注 {{ notes.length }}</span>
        </div>
        <details class="reader-settings popover-menu">
          <summary class="toolbar-settings" aria-label="阅读设置" title="阅读设置">
            <AppIcon name="sliders" /><span>设置</span>
          </summary>
          <div class="settings-popover">
            <div class="setting-row">
              <span class="setting-label">字号</span>
              <div class="segmented" role="group" aria-label="字号">
                <button v-for="size in fontSizes" :key="size" :aria-pressed="fontSize === size" @click="emit('setFontSize', size)">
                  {{ fontSizeLabels[size] }}
                </button>
              </div>
            </div>
            <div class="setting-row">
              <span class="setting-label">行距</span>
              <div class="segmented" role="group" aria-label="行距">
                <button v-for="height in lineHeights" :key="height" :aria-pressed="lineHeight === height" @click="emit('setLineHeight', height)">
                  {{ lineHeightLabels[height] }}
                </button>
              </div>
            </div>
            <div class="setting-row setting-row-stack">
              <span class="setting-label">氛围</span>
              <div class="segmented segmented-grid" role="group" aria-label="氛围">
                <button v-for="(label, value) in moodLabels" :key="value" :aria-pressed="mood === value" @click="emit('setMood', value)">
                  {{ label }}
                </button>
              </div>
            </div>
            <div class="setting-row">
              <span class="setting-label">山水</span>
              <div class="segmented" role="group" aria-label="山水背景">
                <button v-for="value in sceneryModes" :key="value" :aria-pressed="scenery === value" @click="emit('setScenery', value)">
                  {{ sceneryLabels[value] }}
                </button>
              </div>
            </div>
          </div>
        </details>
      </div>

      <section class="text-stage" :class="{ 'has-translation': showTranslation, 'is-vertical': verticalMode }">
        <div class="original-column">
          <div class="text-label">
            {{ isChinese ? '原文' : englishVersion ? 'English translation' : 'Original' }}
            <span v-if="englishVersion">{{ work.englishTranslator }}</span>
          </div>
          <div
            :key="verticalMode ? 'vertical' : 'horizontal'"
            class="original-text"
            :class="{ 'prose-text': isProse, 'poetry-text': isPoem, 'vertical-text': verticalMode }"
            :tabindex="verticalMode ? 0 : undefined"
            :aria-label="verticalMode ? '竖排原文' : undefined"
            @wheel="handleVerticalWheel"
          >
            <div class="text-body">
              <template v-for="group in lineGroups" :key="`${work.id}-${group[0].index}`">
                <div v-if="!readingLineText(group[0].line).trim()" class="stanza-break" aria-hidden="true" />
                <div v-else class="text-line-group" :class="{ 'poem-couplet': group.length === 2 }">
                  <div
                    v-for="{ line, index } in group"
                    :key="index"
                    class="text-line-wrap"
                    :class="{ 'is-linked': showTranslation && linkedLine === index }"
                    :style="{ '--line-index': Math.min(index, 14) }"
                    @pointerenter="linkLine(index, $event)"
                    @pointerleave="unlinkLine(index)"
                  >
                    <p class="text-line">
                      <span
                        v-for="(segment, segmentIndex) in chunks(line, index)"
                        :key="`${index}-${segmentIndex}`"
                        :class="{ 'note-word': segment.note }"
                        :role="segment.note ? 'button' : undefined"
                        :tabindex="segment.note ? 0 : undefined"
                        :title="segment.note ? `释义：${segment.note.text}` : undefined"
                        @click="openSegmentNote(segment)"
                        @keydown.enter.space.prevent="openSegmentNote(segment)"
                      ><template v-if="rubyMode"><ruby v-for="(item, charIndex) in segment.chars" :key="`${charIndex}-${item.char}`">{{ item.char }}<rt v-if="/\p{Script=Han}/u.test(item.char)">{{ item.pinyin }}</rt></ruby></template><template v-else>{{ segment.text }}</template></span>
                    </p>
                  </div>
                </div>
              </template>
              <p v-if="isChinese" class="colophon">
                <span>{{ work.era }} · {{ author.name }}</span>
                <WenlanSeal class="seal" />
              </p>
            </div>
          </div>
          <p v-if="isChinese && showPinyin && !work.pinyin?.length" class="pinyin-hint">
            此篇尚无拼音
          </p>
        </div>

        <div v-if="showTranslation && work.translation?.length" class="translation-column" lang="zh-CN">
          <div class="text-label">
            {{ isChinese ? '白话译解' : '中文译文' }} <span>{{ work.translationCredit }}</span>
          </div>
          <div class="translation-text" :class="{ 'prose-text': isProse }">
            <template v-for="(line, index) in work.translation" :key="`${work.id}-translation-${index}`">
              <div v-if="!line.trim()" class="stanza-break" aria-hidden="true" />
              <p v-else :class="{ 'is-linked': linkedLine === index }" @pointerenter="linkLine(index, $event)" @pointerleave="unlinkLine(index)">
                {{ line }}
              </p>
            </template>
          </div>
        </div>
      </section>
    </template>

    <footer class="reader-footer">
      <details class="source-details popover-menu">
        <summary>来源与版本</summary>
        <div class="source-popover">
          <a v-for="source in work.sources || []" :key="source.url" :href="source.url" target="_blank" rel="noreferrer">{{ source.label }} ↗</a>
          <p v-if="englishVersion">
            英译：{{ work.englishTranslator }} · {{ work.englishEdition }}
          </p>
          <p>{{ work.rights?.text }}</p>
          <p v-if="work.rights?.translation">
            {{ work.rights.translation }}
          </p>
        </div>
      </details>
      <nav class="reader-pager" aria-label="翻阅">
        <button class="pager-button" :disabled="!previousWork" :title="previousWork ? `上一篇：${previousWork.title}` : '已是第一篇'" @click="emit('select', previousWork.id)">
          <AppIcon name="chevron-left" /><span class="pager-label">上一篇</span><span v-if="previousWork" class="pager-title">{{ previousWork.title }}</span>
        </button>
        <button class="pager-button pager-next" :disabled="!nextWork" :title="nextWork ? `下一篇：${nextWork.title}` : '已是最后一篇'" @click="emit('select', nextWork.id)">
          <span v-if="nextWork" class="pager-title">{{ nextWork.title }}</span><span class="pager-label">下一篇</span><AppIcon name="chevron-right" />
        </button>
      </nav>
    </footer>
  </article>
</template>
