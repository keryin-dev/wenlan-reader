import assert from 'node:assert/strict'
import test from 'node:test'
import { filterWorks, normaliseCountry, normaliseSearch, splitLine, topicGroupsForWork } from '../src/lib/reading.js'

const works = [
  { id: 'moon', title: '静夜思', authorName: '李白', form: 'poetry', language: 'zh', country: '中国', era: '唐', topics: ['思乡'], mode: 'full' },
  { id: 'tyger', title: 'The Tyger', authorName: 'William Blake', form: 'poetry', language: 'en', country: '英国', era: 'Romantic', topics: ['nature'], mode: 'full' },
  { id: 'novel', title: 'Pride and Prejudice', authorName: 'Jane Austen', form: 'novel', language: 'en', country: '英国', era: 'Regency', topics: ['society'], mode: 'catalog' },
  { id: 'short-story', title: 'The Tell-Tale Heart', authorName: 'Edgar Allan Poe', form: 'story', language: 'en', country: '美国', era: '1843', topics: ['mystery'], mode: 'catalog' },
]

test('normaliseSearch ignores spaces and punctuation across languages', () => {
  assert.equal(normaliseSearch('静夜 思！'), '静夜思')
  assert.equal(normaliseSearch('Pride and Prejudice.'), 'prideandprejudice')
})

test('filters works by dynasty, type, topic, region, reading mode, and title', () => {
  assert.deepEqual(filterWorks(works, { query: '', form: 'poetry', language: 'zh', country: '中国', era: '唐', topic: '思乡', mode: 'full' }).map(work => work.id), ['moon'])
  assert.deepEqual(filterWorks(works, { query: 'jane austen', form: 'all', language: 'all', country: 'all', era: 'all', topic: 'all', mode: 'bookmark', bookmarks: ['novel'] }).map(work => work.id), ['novel'])
  assert.deepEqual(filterWorks(works, { query: 'pride and prejudice', form: 'all', language: 'all', country: 'all', era: 'all', topic: 'all', mode: 'all' }).map(work => work.id), ['novel'])
  assert.deepEqual(filterWorks(works, { query: '', form: 'literature', language: 'all', country: 'all', era: 'all', topic: 'all', mode: 'all' }).map(work => work.id), ['novel', 'short-story'])
})

test('filters by author country-era and overlapping topic domains', () => {
  const enrichedWorks = [
    { ...works[0], authorId: 'li-bai', authorEra: '唐', topics: ['思乡', '月夜'] },
    { ...works[1], authorId: 'william-blake', authorEra: 'Romantic period', topics: ['nature'] },
  ]
  assert.deepEqual(filterWorks(enrichedWorks, { query: '', form: 'all', language: 'all', country: 'all', era: 'all', topic: 'all', topicGroup: 'relations', author: 'li-bai', authorEra: '唐', mode: 'all' }).map(work => work.id), ['moon'])
  assert.ok(topicGroupsForWork(enrichedWorks[0]).includes('season'))
  assert.equal(normaliseCountry('Scotland'), 'United Kingdom')
})

test('splits a note phrase and keeps character pinyin aligned on both sides', () => {
  const chunks = splitLine('白日依山尽', [{ id: 'note', line: 0, quote: '依山', occurrence: 0, text: '靠着山。' }], 0, ['bái', 'rì', 'yī', 'shān', 'jìn'])
  assert.deepEqual(chunks.map(chunk => chunk.text), ['白日', '依山', '尽'])
  assert.equal(chunks[1].note.id, 'note')
  assert.deepEqual(chunks[1].chars.map(char => char.pinyin), ['yī', 'shān'])
})

test('locates a specified occurrence of a repeated note word', () => {
  const chunks = splitLine('月照月', [{ id: 'second-moon', line: 0, quote: '月', occurrence: 1, text: '第二处月字。' }], 0, ['yuè', 'zhào', 'yuè'])
  assert.deepEqual(chunks.map(chunk => chunk.text), ['月照', '月'])
  assert.equal(chunks.at(-1).note.id, 'second-moon')
  assert.equal(chunks.at(-1).chars[0].pinyin, 'yuè')
})
