import assert from 'node:assert/strict'
import test from 'node:test'
import { setImmediate } from 'node:timers/promises'
import { effectScope, ref } from 'vue'
import { readContent } from '../scripts/content.mjs'
import { useCatalog } from '../src/composables/useCatalog.js'
import { buildCatalog, buildSearchData, findReferences } from '../src/lib/catalog.js'
import { defaultCatalogFilters } from '../src/lib/reading.js'

const { works, authors } = readContent()
const catalog = buildCatalog(works, authors, [])
const index = buildSearchData(works, authors)

test('reading lists and unconfirmed attributions stay out of the initial catalog and full text filter', () => {
  assert.ok(catalog.authors.every(author => !author.readingList && !author.pending))
  const search = (query, options = {}) => findReferences(index.references, { ...defaultCatalogFilters, query, ...options })
  assert.deepEqual(search('李太白').map(match => match.id), ['li-bai'])
  assert.deepEqual(search('李白').map(match => match.id), ['li-bai'])
  assert.equal(search('关山月')[0].title, '关山月')
  assert.deepEqual(search('梦游天姥吟留别'), [])
  assert.ok(works.some(work => work.authorId === 'li-bai' && work.title === '梦游天姥吟留别' && work.mode === 'full'))
  for (const title of ['普通读者', '三枚金币']) {
    assert.deepEqual(search(title, { language: 'all' }), [])
    assert.equal(catalog.works.filter(work => work.authorId === 'virginia-woolf' && work.chineseTitle === title).length, 1)
  }
  assert.deepEqual(search('达洛维夫人'), [])
  assert.ok(catalog.works.some(work => work.authorId === 'virginia-woolf' && work.chineseTitle === '达洛维夫人'))
  assert.equal(search('自信人生二百年')[0].section, 'pending')
  assert.equal(search('七绝.咏蛙')[0].section, 'pending')
  assert.equal(search('毛泽东').find(item => item.section === 'pending').count, 21)
  assert.deepEqual(search('咏蛙', { author: 'du-fu' }), [])
  assert.deepEqual(search('麦琪的礼物'), [])
  assert.deepEqual(search('咏蛙', { collection: 'bookmark' }), [])
  for (const mode of ['full', 'catalog', 'online'])
    assert.deepEqual(search('咏蛙', { mode }), [])
  assert.ok(works.every(work => work.title !== '七绝·咏蛙'))
  assert.ok(index.references.every(author => !author.bio && !author.pending?.some(title => typeof title !== 'string')))
})

test('deferred titles stay out of works and references while the namesake essay remains searchable', () => {
  const search = query => findReferences(index.references, { ...defaultCatalogFilters, mode: 'all', query })
  const titles = works.flatMap(work => [work.title, work.chineseTitle, work.originalTitle, ...(work.aliases || [])])
  for (const title of ['十个词汇里的中国', '秧歌', '赤地之恋', 'China in Ten Words', 'The Rice-Sprout Song', 'Naked Earth']) {
    assert.ok(!titles.includes(title), title)
    assert.deepEqual(search(title), [], title)
  }
  assert.deepEqual(search('为人民服务'), [])
  assert.deepEqual(works.filter(work => work.title === '为人民服务').map(work => [work.authorId, work.mode]), [['mao-ze-dong', 'catalog']])
})

function setupCatalog(context, fetchResource) {
  const scope = effectScope()
  context.after(() => scope.stop())
  context.mock.method(globalThis, 'fetch', fetchResource)
  const filters = ref({ ...defaultCatalogFilters })
  const state = scope.run(() => useCatalog(filters, ref([])))
  return { filters, ...state }
}

test('a failed catalog request can be retried without loading the full text index', async (context) => {
  const requests = []
  const state = setupCatalog(context, async (url) => {
    requests.push(url)
    return requests.length === 1 ? new Response(null, { status: 503 }) : Response.json(catalog)
  })
  await setImmediate()
  assert.equal(state.catalogError.value, true)
  assert.equal(state.works.value.length, 0)
  await state.refreshCatalog()
  assert.equal(state.catalogError.value, false)
  assert.equal(state.works.value.length, works.length)
  assert.deepEqual(requests, ['/data/catalog.json', '/data/catalog.json'])
})

test('expanding an empty language selection preserves the language and other filters', async (context) => {
  const state = setupCatalog(context, async () => Response.json(catalog))
  await setImmediate()
  state.filters.value.mode = 'reading'
  Object.assign(state.filters.value, { language: 'ja', form: 'literature' })
  assert.equal(state.filteredWorks.value.length, 0)
  assert.equal(state.expandedMatches.value, 1)
  state.expandSearch()
  assert.equal(state.filters.value.language, 'ja')
  assert.equal(state.filters.value.form, 'literature')
  assert.deepEqual(state.filteredWorks.value.map(work => work.id), ['genji-monogatari'])
})

test('metadata search survives index failure and can expand mixed and recommendation-only results', async (context) => {
  let attempts = 0
  const state = setupCatalog(context, async (url) => {
    if (url === '/data/catalog.json')
      return Response.json(catalog)
    attempts++
    return attempts === 1 ? new Response(null, { status: 503 }) : Response.json(index)
  })
  await setImmediate()
  assert.equal(attempts, 0)
  assert.equal(state.expandedMatches.value, 0)
  state.filters.value.mode = 'reading'
  state.filters.value.query = '鲁迅'
  await setImmediate()
  assert.equal(state.searchError.value, true)
  assert.ok(state.filteredWorks.value.some(work => work.id === 'yi-jian-xiao-shi'))
  assert.ok(state.expandedMatches.value > state.filteredWorks.value.length)
  await state.search()
  assert.equal(state.searchError.value, false)
  state.filters.value.query = '天生我材必有用'
  assert.ok(state.filteredWorks.value.some(work => work.id === 'jiang-jin-jiu'))
  state.filters.value.query = '毛泽东'
  await setImmediate()
  assert.ok(state.filteredWorks.value.some(work => work.id === 'qin-yuan-chun-xue'))
  assert.ok(state.expandedMatches.value > state.filteredWorks.value.length)
  state.filters.value.query = '余华'
  assert.equal(state.filteredWorks.value.length, 0)
  const count = state.expandedMatches.value
  assert.ok(count > 0)
  state.expandSearch()
  assert.equal(state.filteredWorks.value.length, count)
  assert.ok(state.filteredWorks.value.some(work => work.id === 'huo-zhe'))
  assert.equal(state.expandedMatches.value, 0)
  assert.equal(attempts, 2)
})
