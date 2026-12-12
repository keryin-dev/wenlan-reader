<script setup>
import { computed } from 'vue'
import { countryLabels, formLabels, moodLabels, splitLine } from '../../lib/reading.js'
import AtmosphereLayer from './AtmosphereLayer.vue'

const props = defineProps({
  work: { type: Object, required: true },
  showPinyin: { type: Boolean, default: false },
  showTranslation: Boolean,
  bookmarked: Boolean,
  mood: { type: String, default: 'auto' },
  fontSize: { type: Number, default: 24 },
  lineHeight: { type: Number, default: 2.05 },
})
const emit = defineEmits(['togglePinyin', 'toggleTranslation', 'openAuthor', 'openNote', 'setMood', 'toggleBookmark', 'setFontSize', 'setLineHeight', 'share'])

const isChinese = computed(() => props.work.language === 'zh')
const isShortPoem = computed(() => props.work.form === 'poetry' && (props.work.lines?.length || 0) <= 8)
const author = computed(() => props.work.author || { name: props.work.authorName || '佚名' })
const notes = computed(() => props.work.notes || [])
const proseFontSize = computed(() => Math.max(props.fontSize - 3, 17))
const minutes = computed(() => props.work.minutes || (isChinese.value ? 1 : 2))
const atmosphereMood = computed(() => props.mood === 'auto' ? props.work.mood || 'still' : props.mood)
const englishVersion = computed(() => props.work.originalLanguage !== 'en' && props.work.language === 'en')

function chunks(line, index) {
  const text = typeof line === 'string' ? line : line.text
  const pinyin = typeof line === 'string' ? props.work.pinyin?.[index] : line.pinyin
  return splitLine(text, notes.value, index, Array.isArray(pinyin) ? pinyin : [])
}

function contentLabel(entry) {
  return typeof entry === 'string' ? entry : entry.label || entry.title || ''
}
</script>

<template>
  <article class="reader-view" :lang="work.language" :style="{ '--reader-font-size': `${fontSize}px`, '--reader-prose-font-size': `${proseFontSize}px`, '--reader-line-height': lineHeight }">
    <header class="reader-header">
      <div class="reader-heading">
        <div class="reader-byline">
          <span>{{ formLabels[work.form] || work.form }}</span>
          <span>{{ work.yearLabel || work.era }}</span>
          <span>{{ countryLabels[work.country] || work.country }}</span>
        </div>
        <h1>{{ work.title }}</h1>
        <div class="reader-author-row">
          <button class="author-link" @click="emit('openAuthor', author)">
            {{ author.name }}
          </button>
          <span>{{ isChinese ? '约' : '' }}{{ minutes }}{{ isChinese ? ' 分钟' : ' min' }}</span>
          <button class="bookmark-toggle" :aria-pressed="bookmarked" :title="bookmarked ? '取消收藏' : '收藏'" @click="emit('toggleBookmark')">
            {{ bookmarked ? '★' : '☆' }}
          </button>
          <button class="reader-share-icon" title="分享作品" @click="emit('share')">
            ↗
          </button>
        </div>
      </div>
    </header>

    <details v-if="work.mode !== 'catalog' && work.summary" class="reader-intro">
      <summary>简介</summary>
      <p>{{ work.summary }}</p>
      <p v-if="work.reason">
        {{ work.reason }}
      </p>
    </details>

    <div v-if="work.mode === 'catalog'" class="catalog-reading-card">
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
        <div class="toolbar-actions">
          <button v-if="isChinese" class="toolbar-button" :aria-pressed="showPinyin" @click="emit('togglePinyin')">
            {{ showPinyin ? '拼音开' : '拼音' }}
          </button>
          <button v-if="work.translation?.length" class="toolbar-button" :aria-pressed="showTranslation" @click="emit('toggleTranslation')">
            {{ showTranslation ? '收起译文' : isChinese ? '白话译解' : '中译' }}
          </button>
          <span v-if="notes.length" class="note-count">注 {{ notes.length }}</span>
        </div>
        <div class="toolbar-actions">
          <details class="reader-settings">
            <summary title="阅读设置" aria-label="阅读设置">
              ⚙
            </summary>
            <div class="settings-popover">
              <label>字号
                <select :value="fontSize" @change="emit('setFontSize', Number($event.target.value))"><option value="20">小</option><option value="24">中</option><option value="28">大</option><option value="32">特大</option></select>
              </label>
              <label>行距
                <select :value="lineHeight" @change="emit('setLineHeight', Number($event.target.value))"><option value="1.7">紧</option><option value="2.05">适中</option><option value="2.4">宽</option></select>
              </label>
              <label>氛围
                <select :value="mood" @change="emit('setMood', $event.target.value)"><option v-for="(label, value) in moodLabels" :key="value" :value="value">{{ label }}</option></select>
              </label>
            </div>
          </details>
        </div>
      </div>

      <section class="text-stage" :class="{ 'has-translation': showTranslation, 'short-poem': isShortPoem }">
        <AtmosphereLayer :key="atmosphereMood" :mood="atmosphereMood" :enabled="atmosphereMood !== 'off'" />
        <div class="original-column">
          <div class="text-label">
            {{ isChinese ? '原文' : englishVersion ? 'English translation' : 'Original' }}
            <span v-if="englishVersion">{{ work.englishTranslator }}</span>
          </div>
          <div class="original-text" :class="{ 'prose-text': ['essay', 'story'].includes(work.form), 'short-poem-text': isShortPoem && !showTranslation }">
            <div v-for="(line, index) in work.lines" :key="`${work.id}-${index}`" class="text-line-wrap">
              <p class="text-line">
                <template v-for="(segment, segmentIndex) in chunks(line, index)" :key="`${index}-${segmentIndex}`">
                  <template v-if="isChinese">
                    <button v-if="segment.note" class="note-word" :title="`释义：${segment.note.text}`" @click="emit('openNote', segment.note)">
                      <ruby v-for="(item, charIndex) in segment.chars" :key="`${charIndex}-${item.char}`"><span>{{ item.char }}</span><rt v-if="showPinyin && /\p{Script=Han}/u.test(item.char)">{{ item.pinyin }}</rt></ruby>
                    </button>
                    <span v-else><ruby v-for="(item, charIndex) in segment.chars" :key="`${charIndex}-${item.char}`"><span>{{ item.char }}</span><rt v-if="showPinyin && /\p{Script=Han}/u.test(item.char)">{{ item.pinyin }}</rt></ruby></span>
                  </template>
                  <template v-else>
                    <button v-if="segment.note" class="note-word" :title="`释义：${segment.note.text}`" @click="emit('openNote', segment.note)">
                      {{ segment.text }}
                    </button>
                    <span v-else>{{ segment.text }}</span>
                  </template>
                </template>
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
          <div class="translation-text" :class="{ 'prose-text': ['essay', 'story'].includes(work.form) }">
            <p v-for="(line, index) in work.translation" :key="`${work.id}-translation-${index}`">
              {{ line }}
            </p>
          </div>
        </div>
      </section>
    </template>

    <footer class="reader-footer">
      <details class="source-details">
        <summary>来源</summary>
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
    </footer>
  </article>
</template>
