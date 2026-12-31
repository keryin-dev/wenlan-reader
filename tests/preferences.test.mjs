import assert from 'node:assert/strict'
import test from 'node:test'
import { normalisePreferences } from '../src/lib/preferences.js'

test('new and legacy readers start with pinyin disabled and automatic atmosphere', () => {
  assert.equal(normalisePreferences().pinyin, false)
  assert.equal(normalisePreferences({ pinyin: true }).pinyin, false)
  assert.equal(normalisePreferences(null).atmosphere, 'auto')
  assert.equal(normalisePreferences().scenery, 'flow')
  assert.equal(normalisePreferences().vertical, false)
})

test('theme follows the system until the reader picks one', () => {
  assert.equal(normalisePreferences({}, { prefersDark: true }).theme, 'dark')
  assert.equal(normalisePreferences({ theme: 'light' }, { prefersDark: true }).theme, 'light')
  assert.equal(normalisePreferences({ theme: 'dark' }).theme, 'dark')
})

test('reader settings keep valid spacing and disabled atmosphere across reloads', () => {
  const saved = JSON.parse(JSON.stringify({ version: 2, pinyin: true, theme: 'dark', fontSize: 32, lineHeight: 2.4, atmosphere: 'off', scenery: 'still', vertical: true, bookmarks: ['jing-ye-si'] }))
  const settings = normalisePreferences(saved)
  assert.equal(settings.pinyin, true)
  assert.equal(settings.theme, 'dark')
  assert.equal(settings.fontSize, 32)
  assert.equal(settings.lineHeight, 2.4)
  assert.equal(settings.atmosphere, 'off')
  assert.equal(settings.scenery, 'still')
  assert.equal(settings.vertical, true)
  assert.deepEqual(settings.bookmarks, ['jing-ye-si'])
})

test('merged reading guides retain a single bookmark for the work', () => {
  const saved = normalisePreferences({ bookmarks: ['ding-ling-ri-guang', 'jing-ye-si', 'ding-ling-shafei'] })
  assert.deepEqual(saved.bookmarks, ['ding-ling-shafei', 'jing-ye-si'])
})

test('invalid saved settings fall back without breaking reading', () => {
  const settings = normalisePreferences({ fontSize: 100, lineHeight: 0, atmosphere: 'storm', scenery: 'fireworks', vertical: 'yes', bookmarks: [null, 1, 'jiang-xue', 'jiang-xue'] })
  assert.equal(settings.fontSize, 24)
  assert.equal(settings.lineHeight, 2.05)
  assert.equal(settings.atmosphere, 'auto')
  assert.equal(settings.scenery, 'flow')
  assert.equal(settings.vertical, false)
  assert.deepEqual(settings.bookmarks, ['jiang-xue'])
})
