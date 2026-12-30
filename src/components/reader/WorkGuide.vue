<script setup>
import { computed } from 'vue'
import { copyrightNotice, guideSections, hasChapterEdition, hasLocalText, readingNotice, sourceHeading, sourceLabel } from '../../lib/reading.js'
import AppIcon from '../ui/AppIcon.vue'

const props = defineProps({ work: { type: Object, required: true } })
const emit = defineEmits(['openCopyright', 'read'])
const rightsMessage = computed(() => copyrightNotice(props.work))
const sections = computed(() => guideSections(props.work))
const remote = computed(() => hasChapterEdition(props.work))
</script>

<template>
  <section class="catalog-reading-card" lang="zh-CN" aria-label="作品导读">
    <p v-if="work.chineseTitle || work.aliases?.length" class="guide-alias">
      {{ work.chineseTitle ? `《${work.chineseTitle}》` : `又名 ${work.aliases.join('、')}` }}
    </p>
    <dl class="guide-sections">
      <template v-for="section in sections" :key="section.title">
        <dt>{{ section.title }}</dt>
        <dd>{{ section.text }}</dd>
      </template>
    </dl>
    <p v-if="work.edition?.scope && remote" class="catalog-scope">
      {{ work.edition.scope }}
    </p>
    <p v-if="work.mode === 'catalog'" class="catalog-recommendation-notice">
      <span class="work-recommendation-badge">荐</span>{{ readingNotice(work) }}
    </p>
    <p v-if="rightsMessage" class="copyright-note">
      {{ rightsMessage }} <button class="copyright-trigger" aria-haspopup="dialog" @click="emit('openCopyright')">
        版权说明
      </button>
    </p>
    <button v-if="hasLocalText(work) || remote" class="online-reading-link" @click="emit('read')">
      {{ remote ? '在线阅读' : '阅读正文' }}<AppIcon name="chevron-right" />
    </button>
    <details v-if="work.contents?.length" class="guide-disclosure">
      <summary>{{ work.tocLabel }}<AppIcon name="chevron-down" /></summary>
      <ol class="contents-list">
        <li v-for="(entry, index) in work.contents" :key="entry.id || index">
          <span>{{ String(index + 1).padStart(2, '0') }}</span>
          <a v-if="entry.href?.startsWith('https://')" :href="entry.href" target="_blank" rel="noreferrer">{{ entry.label || entry.title }} ↗</a>
          <span v-else>{{ typeof entry === 'string' ? entry : entry.label || entry.title }}</span>
        </li>
      </ol>
    </details>
    <details class="guide-disclosure">
      <summary>{{ sourceHeading(work) }}<AppIcon name="chevron-down" /></summary>
      <p v-if="work.mode === 'online'" class="catalog-scope">
        {{ readingNotice(work) }}
      </p>
      <p v-if="work.originalTitle && work.originalTitle !== work.title" class="catalog-scope">
        原题 · <bdi :lang="work.originalLanguage">{{ work.originalTitle }}</bdi>
      </p>
      <p v-if="work.englishTranslator" class="catalog-scope">
        英译 · {{ work.englishTranslator }} · {{ work.englishEdition }}
      </p>
      <div class="catalog-source-links">
        <a v-for="source in work.sources" :key="source.url" :href="source.url" target="_blank" rel="noreferrer">{{ sourceLabel(source, work) }} · <bdi>{{ source.label }}</bdi> ↗</a>
      </div>
    </details>
  </section>
</template>
