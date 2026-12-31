import { mergedWorkIds, moodLabels } from './reading.js'

export const fontSizes = [20, 24, 28, 32]
export const lineHeights = [1.7, 2.05, 2.4]
export const sceneryModes = ['flow', 'still', 'off']

export function normalisePreferences(stored = {}, { prefersDark = false } = {}) {
  const value = stored && typeof stored === 'object' ? stored : {}
  return {
    version: 2,
    pinyin: value.version === 2 && value.pinyin === true,
    theme: value.theme === 'dark' || (value.theme !== 'light' && prefersDark) ? 'dark' : 'light',
    fontSize: fontSizes.includes(value.fontSize) ? value.fontSize : 24,
    lineHeight: lineHeights.includes(value.lineHeight) ? value.lineHeight : 2.05,
    atmosphere: Object.hasOwn(moodLabels, value.atmosphere) ? value.atmosphere : 'auto',
    scenery: sceneryModes.includes(value.scenery) ? value.scenery : 'flow',
    vertical: value.vertical === true,
    bookmarks: Array.isArray(value.bookmarks)
      ? [...new Set(value.bookmarks.filter(id => typeof id === 'string').map(id => mergedWorkIds.get(id) ?? id))]
      : [],
  }
}
