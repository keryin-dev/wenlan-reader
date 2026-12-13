import assert from 'node:assert/strict'
import test from 'node:test'
import { readContent } from '../scripts/content.mjs'
import { filterWorks, normaliseCountry } from '../src/lib/reading.js'

const content = readContent()
const works = content.works.map((work) => {
  const author = content.authors.find(author => author.id === work.authorId)
  return { ...work, country: normaliseCountry(work.country), authorName: author.name, authorRegion: author.region, authorEra: author.era }
})
const all = { query: '', form: 'all', language: 'all', topic: 'all', country: 'all', era: 'all', mode: 'all' }

test('discovers the actual Scottish, translated Greek, and sonnet collections', () => {
  const scottish = filterWorks(works, { ...all, region: 'Scotland' })
  assert.ok(scottish.some(work => work.id === 'wealth-of-nations'))
  assert.ok(scottish.every(work => work.authorRegion === 'Scotland'))
  assert.deepEqual(filterWorks(works, { ...all, originalLanguage: 'grc' }).map(work => work.id).sort(), ['aesop-fox-grapes', 'aesop-hare-tortoise'])
  const sonnets = filterWorks(works, { ...all, subform: 'sonnet' })
  assert.ok(sonnets.some(work => work.id === 'when-i-have-fears'))
  assert.ok(sonnets.every(work => work.subform === 'sonnet'))
})

test('Chinese country and economic-domain search terms find matching works', () => {
  const british = filterWorks(works, { ...all, query: '英国' })
  assert.ok(british.some(work => work.id === 'of-studies'))
  const economy = filterWorks(works, { ...all, query: '经济金融' })
  assert.ok(economy.some(work => work.id === 'wealth-of-nations'))
  assert.ok(filterWorks(works, { ...all, query: '苏格兰' }).some(work => work.id === 'a-red-red-rose'))
})

test('language and author-country filters support Chinese-first browsing', () => {
  const chineseWorks = filterWorks(works, { ...all, language: 'zh' })
  const englishWorks = filterWorks(works, { ...all, language: 'en' })
  assert.equal(chineseWorks.length, 41)
  assert.ok(chineseWorks.every(work => work.language === 'zh'))
  assert.equal(englishWorks.length, 20)
  assert.ok(englishWorks.every(work => work.language === 'en'))

  const authorshipCases = [
    { ...works[0], authorCountry: 'United Kingdom', country: 'Scotland' },
    { ...works[1], authorCountry: '中国', country: 'United Kingdom' },
  ]
  assert.deepEqual(filterWorks(authorshipCases, { ...all, country: 'United Kingdom' }).map(work => work.id), [works[0].id])
  assert.deepEqual(filterWorks(authorshipCases, { ...all, country: '中国' }).map(work => work.id), [works[1].id])
})

test('default catalog shows readable Chinese works and explicitly reveals recommendations', () => {
  const defaultWorks = filterWorks(works)
  assert.equal(defaultWorks.length, 40)
  assert.ok(defaultWorks.every(work => work.language === 'zh' && work.mode === 'full'))
  assert.deepEqual(filterWorks(works, { mode: 'catalog' }).map(work => work.id), ['hong-lou-meng'])
  const recommendations = filterWorks(works, { language: 'all', mode: 'catalog' })
  assert.ok(recommendations.some(work => work.id === 'wealth-of-nations'))
  assert.ok(recommendations.every(work => work.mode === 'catalog'))
})
