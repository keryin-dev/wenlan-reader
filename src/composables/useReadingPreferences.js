import { ref, shallowRef, watch } from 'vue'
import { normalisePreferences } from '../lib/preferences.js'

export function useReadingPreferences() {
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches === true
  let initial = normalisePreferences({}, { prefersDark })
  try {
    initial = normalisePreferences(JSON.parse(localStorage.getItem('wenlan:preferences') || '{}'), { prefersDark })
  }
  catch { /* Reading stays available without local storage. */ }

  const showPinyin = shallowRef(initial.pinyin)
  const theme = shallowRef(initial.theme)
  const fontSize = shallowRef(initial.fontSize)
  const lineHeight = shallowRef(initial.lineHeight)
  const moodChoice = shallowRef(initial.atmosphere)
  const scenery = shallowRef(initial.scenery)
  const verticalText = shallowRef(initial.vertical)
  const bookmarks = ref(initial.bookmarks)

  watch(scenery, (value) => {
    document.documentElement.dataset.motion = value === 'flow' ? 'full' : 'quiet'
  }, { immediate: true })
  watch(theme, (value) => {
    document.documentElement.dataset.theme = value
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', value === 'dark' ? '#161b1c' : '#f3ede0')
  }, { immediate: true })
  watch([showPinyin, theme, fontSize, lineHeight, moodChoice, scenery, verticalText, bookmarks], () => {
    try {
      localStorage.setItem('wenlan:preferences', JSON.stringify({ version: 2, pinyin: showPinyin.value, theme: theme.value, fontSize: fontSize.value, lineHeight: lineHeight.value, atmosphere: moodChoice.value, scenery: scenery.value, vertical: verticalText.value, bookmarks: bookmarks.value }))
    }
    catch { /* Private browsing may disable storage. */ }
  }, { deep: true })

  return { showPinyin, theme, fontSize, lineHeight, moodChoice, scenery, verticalText, bookmarks }
}
