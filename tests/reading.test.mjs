import assert from 'node:assert/strict'
import test from 'node:test'
import { applyNoteReadings, catalogReason, countText, defaultCatalogFilters, filterWorks, groupReadingLines, normaliseCountry, normaliseSearch, readingLineText, splitLine, topicGroupsForWork } from '../src/lib/reading.js'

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

test('short works and summaries cannot qualify as long texts just by switching mode', () => {
  const story = { mode: 'catalog', language: 'en', form: 'story', catalogReason: 'length', lines: ['A short introduction.'] }
  assert.equal(countText(story), 0)
  assert.equal(countText({ ...story, mode: 'full' }), 3)
  assert.equal(catalogReason(story), '')
  assert.equal(catalogReason({ ...story, sourceCount: 2000 }), '')
  assert.match(catalogReason({ ...story, sourceCount: 2001 }), /2001/)
  assert.equal(catalogReason({ ...story, form: 'poetry', subform: '七言律诗', catalogReason: 'epic' }), '')
  assert.equal(catalogReason({ ...story, form: 'poetry', subform: 'sonnet' }), '')
  assert.equal(catalogReason({ ...story, form: 'poetry', subform: '七言绝句', catalogReason: 'collection' }), '')
  assert.equal(catalogReason({ ...story, form: 'poetry', subform: '诗集', catalogReason: 'collection' }), '作品集')
})

test('catalog explains external editions and bibliography-only references accurately', () => {
  const anthologyStory = { form: 'story', catalogReason: 'edition', sources: [{ url: 'https://example.org/book' }] }
  const bibliographyStory = { form: 'story', catalogReason: 'reference', sources: [{ url: 'https://example.org/search', type: 'reference' }] }
  assert.equal(catalogReason(anthologyStory), '外部选篇')
  assert.equal(catalogReason(bibliographyStory), '版本书目')
  assert.equal(catalogReason({ ...bibliographyStory, form: 'poetry', subform: '新诗' }), '版本书目')
  assert.equal(catalogReason({ ...anthologyStory, form: 'poetry', catalogReason: 'reference' }), '')
  assert.equal(catalogReason({ ...anthologyStory, sources: [{ url: 'https://example.org/search', type: 'reference' }] }), '')
  assert.equal(catalogReason({ ...bibliographyStory, sources: [] }), '')
})

test('filters works by dynasty, type, topic, region, reading mode, and title', () => {
  assert.deepEqual(filterWorks(works, { query: '', form: 'poetry', language: 'zh', country: '中国', era: '唐', topic: '思乡', mode: 'full' }).map(work => work.id), ['moon'])
  assert.deepEqual(filterWorks(works, { query: 'jane austen', form: 'all', language: 'all', country: 'all', era: 'all', topic: 'all', mode: 'all', collection: 'bookmark', bookmarks: ['novel'] }).map(work => work.id), ['novel'])
  assert.deepEqual(filterWorks(works, { query: 'pride and prejudice', form: 'all', language: 'all', country: 'all', era: 'all', topic: 'all', mode: 'all' }).map(work => work.id), ['novel'])
  assert.deepEqual(filterWorks(works, { query: '', form: 'literature', language: 'all', country: 'all', era: 'all', topic: 'all', mode: 'all' }).map(work => work.id), ['novel', 'short-story'])
})

test('catalog shows all works by default and can exclude recommendations on request', () => {
  assert.equal(defaultCatalogFilters.mode, 'all')
  assert.deepEqual(filterWorks(works).map(work => work.id), ['moon'])
  assert.deepEqual(filterWorks(works, { language: 'all' }).map(work => work.id), ['moon', 'tyger', 'novel', 'short-story'])
  assert.deepEqual(filterWorks(works, { language: 'all', mode: 'reading' }).map(work => work.id), ['moon', 'tyger'])
  assert.deepEqual(filterWorks(works, { language: 'all', query: 'pride' }).map(work => work.id), ['novel'])
  assert.deepEqual(filterWorks(works, { language: 'all', mode: 'reading', query: 'pride' }), [])
  const filters = { ...defaultCatalogFilters, mode: 'catalog', language: 'all' }
  assert.deepEqual(filterWorks(works, filters).map(work => work.id), ['novel', 'short-story'])
  Object.assign(filters, { ...defaultCatalogFilters, mode: 'reading' })
  assert.deepEqual(filterWorks(works, filters).map(work => work.id), ['moon'])
})

test('recommendation choices combine with language, genre, search, and bookmarks', () => {
  const filters = { language: 'all', mode: 'all', collection: 'bookmark', bookmarks: ['moon', 'novel'] }
  assert.deepEqual(filterWorks(works, filters).map(work => work.id), ['moon', 'novel'])
  assert.deepEqual(filterWorks(works, { ...filters, mode: 'full' }).map(work => work.id), ['moon'])
  assert.deepEqual(filterWorks(works, { ...filters, mode: 'catalog' }).map(work => work.id), ['novel'])
  assert.deepEqual(filterWorks(works, { ...filters, mode: 'catalog', language: 'zh' }), [])
  assert.deepEqual(filterWorks(works, { ...filters, mode: 'catalog', form: 'poetry' }), [])
  assert.deepEqual(filterWorks(works, { ...filters, mode: 'catalog', query: 'Jane Austen' }).map(work => work.id), ['novel'])
  assert.deepEqual(filterWorks(works, { ...filters, mode: 'catalog', bookmarks: [] }), [])
})

test('pairs five- and seven-character poems while preserving original line indices', () => {
  for (const lines of [
    ['床前明月光，', '疑是地上霜。', '举头望明月，', '低头思故乡。'],
    ['风急天高猿啸哀，', '渚清沙白鸟飞回。', '无边落木萧萧下，', '不尽长江滚滚来。'],
  ]) {
    const groups = groupReadingLines({ language: 'zh', form: 'poetry', lines })
    assert.deepEqual(groups.map(group => group.map(({ index }) => index)), [[0, 1], [2, 3]])
    assert.deepEqual(groups.flat().map(({ line }) => line), lines)
  }
})

test('keeps stanza breaks and unpaired final verses without joining across stanzas', () => {
  const lines = ['床前明月光，', '', '疑是地上霜。', '举头望明月，', '低头思故乡。', '']
  const groups = groupReadingLines({ language: 'zh', form: 'poetry', lines })
  assert.deepEqual(groups.map(group => group.map(({ index }) => index)), [[0], [1], [2, 3], [4], [5]])
  assert.deepEqual(groups.flat().map(({ line }) => line), lines)
})

test('preserves standalone lines for vertical text, prose, English, and irregular verse', () => {
  const poem = { language: 'zh', form: 'poetry', lines: ['床前明月光，', '疑是地上霜。'] }
  assert.deepEqual(groupReadingLines(poem, { pairPoetry: false }).map(group => group.length), [1, 1])
  for (const work of [
    { ...poem, form: 'essay' },
    { ...poem, language: 'en', lines: ['Tyger Tyger, burning bright,', 'In the forests of the night;'] },
    { ...poem, lines: ['明月几时有？把酒问青天。', '不知天上宫阙，今夕是何年。'] },
    { ...poem, lines: ['床前明月光，', '疑是地上霜。', '风急天高猿啸哀，'] },
  ]) {
    assert.ok(groupReadingLines(work).every(group => group.length === 1))
  }
  assert.deepEqual(groupReadingLines({ language: 'zh', form: 'poetry' }), [])
})

test('paired verses retain their notes and pinyin on the second original line', () => {
  const lines = ['床前明月光，', { text: '疑是地上霜。', pinyin: ['yí', 'shì', 'dì', 'shàng', 'shuāng', ''] }]
  const [{ line, index }] = groupReadingLines({ language: 'zh', form: 'poetry', lines })[0].slice(1)
  const note = { line: 1, quote: '疑', text: '这里指恍惚间以为。' }
  const segments = splitLine(readingLineText(line), [note], index, line.pinyin)
  assert.equal(segments[0].note, note)
  assert.equal(segments[0].chars[0].pinyin, 'yí')
  assert.equal(segments[1].chars[0].pinyin, 'shì')
  assert.equal(index, 1)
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

test('reading overrides count only Han characters, preserving punctuation and code point positions', () => {
  const text = '𠮷，藻、荇。'
  const initial = ['jí', '，', 'zao', '、', 'xing', '。']
  const notes = [{ line: 3, quote: '藻、荇', reading: 'zǎo xìng' }]
  assert.deepEqual(applyNoteReadings(text, notes, 3, initial), ['jí', '，', 'zǎo', '、', 'xìng', '。'])
  assert.deepEqual(applyNoteReadings(text, notes, 1, initial), initial)
})

test('missing occurrences never wrap back to the first match', () => {
  const notes = [{ line: 0, quote: '还', occurrence: 2, reading: 'huán' }]
  assert.deepEqual(applyNoteReadings('还在', notes, 0, ['hái', 'zài']), ['hái', 'zài'])
  assert.equal(splitLine('还在', notes, 0, null)[0].note, null)
})
