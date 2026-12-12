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
