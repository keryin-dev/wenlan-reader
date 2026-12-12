import { ref, shallowRef, watch } from 'vue'
import { normalisePreferences } from '../lib/preferences.js'

export function useReadingPreferences() {
  let initial = normalisePreferences()
  try {
    initial = normalisePreferences(JSON.parse(localStorage.getItem('wenlan:preferences') || '{}'))
  }
  catch { /* Reading stays available without local storage. */ }

  const showPinyin = shallowRef(initial.pinyin)
  const theme = shallowRef(initial.theme)
  const fontSize = shallowRef(initial.fontSize)
  const lineHeight = shallowRef(initial.lineHeight)
  const moodChoice = shallowRef(initial.atmosphere)
  const bookmarks = ref(initial.bookmarks)

  watch(theme, (value) => {
    document.documentElement.dataset.theme = value
  }, { immediate: true })
  watch([showPinyin, theme, fontSize, lineHeight, moodChoice, bookmarks], () => {
    try {
      localStorage.setItem('wenlan:preferences', JSON.stringify({ version: 2, pinyin: showPinyin.value, theme: theme.value, fontSize: fontSize.value, lineHeight: lineHeight.value, atmosphere: moodChoice.value, bookmarks: bookmarks.value }))
    }
    catch { /* Private browsing may disable storage. */ }
  }, { deep: true })

  return { showPinyin, theme, fontSize, lineHeight, moodChoice, bookmarks }
}
