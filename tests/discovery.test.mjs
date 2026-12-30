import assert from 'node:assert/strict'
import test from 'node:test'
import { readContent } from '../scripts/content.mjs'
import { buildCatalog, buildSearchIndex, catalogWindow, expandCatalog } from '../src/lib/catalog.js'
import { catalogReason, copyrightNotice, countText, filterWorks, hasLocalText, normaliseCountry, readingMinutes, readingNotice } from '../src/lib/reading.js'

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
  const greek = filterWorks(works, { ...all, originalLanguage: 'grc' })
  assert.ok(greek.every(work => work.originalLanguage === 'grc' && work.englishTranslator && work.englishEdition))
  for (const id of ['aesop-fox-grapes', 'aesop-hare-tortoise', 'iliad', 'odyssey'])
    assert.ok(greek.some(work => work.id === id))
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
  assert.equal(chineseWorks.length, content.works.filter(work => work.language === 'zh').length)
  assert.ok(chineseWorks.every(work => work.language === 'zh'))
  assert.equal(englishWorks.length, content.works.filter(work => work.language === 'en').length)
  assert.ok(englishWorks.every(work => work.language === 'en'))

  const authorshipCases = [
    { ...works[0], authorCountry: 'United Kingdom', country: 'Scotland' },
    { ...works[1], authorCountry: '中国', country: 'United Kingdom' },
  ]
  assert.deepEqual(filterWorks(authorshipCases, { ...all, country: 'United Kingdom' }).map(work => work.id), [works[0].id])
  assert.deepEqual(filterWorks(authorshipCases, { ...all, country: '中国' }).map(work => work.id), [works[1].id])
})

test('default catalog shows all Chinese works including recommendations', () => {
  const defaultWorks = filterWorks(works)
  assert.equal(defaultWorks.length, content.works.filter(work => work.language === 'zh').length)
  assert.ok(defaultWorks.every(work => work.language === 'zh'))
  assert.ok(filterWorks(works, { mode: 'reading' }).every(work => work.mode !== 'catalog'))
  assert.equal(filterWorks(works, { language: 'all', mode: 'all' }).length, content.works.length)
  assert.deepEqual(filterWorks(works, { mode: 'catalog' }), works.filter(work => work.language === 'zh' && work.mode === 'catalog'))
  const recommendations = filterWorks(works, { language: 'all', mode: 'catalog' })
  assert.ok(recommendations.some(work => work.id === 'wealth-of-nations'))
  assert.ok(recommendations.every(work => work.mode === 'catalog'))
  assert.deepEqual(filterWorks(works, { mode: 'all', query: '沁园春.雪' }).map(work => work.id), ['qin-yuan-chun-xue'])
  assert.ok(filterWorks(works, { mode: 'all' }).some(work => work.id === 'qi-lv-chang-zheng'))
  assert.deepEqual(filterWorks(works, { ...all, mode: 'full' }), works.filter(hasLocalText))
  assert.deepEqual(filterWorks(works, { ...all, mode: 'online' }), works.filter(work => work.mode === 'online'))
})

const compact = buildCatalog(content.works, content.authors, ['jing-ye-si'])
const catalog = expandCatalog(JSON.parse(JSON.stringify(compact)))
const searchIndex = buildSearchIndex(content.works)

test('catalog drops bodies, biographies and unused previews but keeps filtering metadata', () => {
  assert.ok(compact.works.every(work => !work.lines && !work.summary && !work.translation && !work.pinyin))
  assert.ok(compact.authors.every(author => !author.bio && !author.timeline && !author.summary))
  assert.deepEqual(compact.works.filter(work => work.preview).map(work => work.id), ['jing-ye-si'])
  for (const filters of [{}, { ...all, originalLanguage: 'zh' }, { ...all, topicGroup: 'nature' }, { ...all, region: 'Scotland' }, { ...all, form: 'literature' }]) {
    assert.deepEqual(filterWorks(catalog, filters).map(work => work.id), filterWorks(works, filters).map(work => work.id))
  }
})

test('finds canonical authors, title translations, plays and public-domain texts in the expanded collection', () => {
  for (const [query, id] of [['李白', 'jiang-jin-jiu'], ['杜甫', 'wang-yue'], ['辛弃疾', 'qing-yu-an-yuan-xi'], ['徐志摩', 'zai-bie-kang-qiao']])
    assert.ok(filterWorks(catalog, { mode: 'all', query }).some(work => work.id === id))
  for (const [query, id] of [['老舍', 'cha-guan'], ['余华', 'huo-zhe'], ['战争与和平', 'war-and-peace'], ['泰戈尔', 'gitanjali-35']])
    assert.ok(filterWorks(catalog, { ...all, query }).some(work => work.id === id))
  assert.ok(filterWorks(catalog, { ...all, form: 'literature', subform: '话剧' }).some(work => work.id === 'cha-guan'))
})

test('finds the selected poems, alternate titles and distinct settings without loading the text index', () => {
  const selected = filterWorks(catalog, { author: 'mao-ze-dong', mode: 'all' })
  assert.ok(selected.length >= 63)
  for (const [query, id] of [['沁园春.雪', 'qin-yuan-chun-xue'], ['七律长征', 'qi-lv-chang-zheng'], ['五言诗·挽易昌陶', 'wu-gu-wan-yi-chang-tao'], ['虞美人·赠杨开慧', 'yu-mei-ren-zhen-shang'], ['临江仙·赠丁玲同志', 'lin-jiang-xian-gei-ding-ling']])
    assert.deepEqual(filterWorks(selected, { mode: 'all', query }).map(work => work.id), [id])
  assert.equal(filterWorks(selected, { mode: 'all', query: '浣溪沙·和柳亚子先生' }).length, 2)
  assert.deepEqual(new Set(filterWorks(catalog, { mode: 'all', query: '卜算子·咏梅' }).map(work => work.authorId)), new Set(['mao-ze-dong', 'lu-you']))
  const anchor = 'https://www.shigeku.com/shiku/gs/maozedong.htm#'
  const links = works.filter(work => work.authorId === 'mao-ze-dong').flatMap(work => work.sources.map(source => source.url))
  for (let index = 1; index <= 36; index++)
    assert.equal(links.filter(url => url === anchor + index).length, 1)
  assert.ok(works.find(work => work.id === 'qin-yuan-chun-xue').sources.some(source => source.url === `${anchor}18`))
  assert.ok(works.find(work => work.id === 'qi-lv-chang-zheng').sources.some(source => source.url === `${anchor}15`))
})

test('every author is discoverable and each work has one reading mode with accurate counts', () => {
  const ids = new Set()
  for (const author of content.authors) {
    const selections = filterWorks(catalog, { ...all, author: author.id })
    assert.ok(selections.length, author.id)
    for (const work of selections)
      ids.add(work.id)
  }
  assert.equal(ids.size, works.length)
  for (const work of works) {
    if (hasLocalText(work)) {
      assert.ok(countText(work) > 0 && readingMinutes(work) > 0, work.id)
      assert.ok(work.mode === 'full' ? !readingNotice(work) : readingNotice(work).includes('可在本站阅读全文'), work.id)
      assert.ok(work.lines.length > 0, work.id)
      assert.ok(work.mode !== 'catalog' || catalogReason(work), work.id)
      assert.equal(work.rights.pending, undefined, work.id)
      assert.ok(catalog.find(item => item.id === work.id).edition?.type === 'local' || work.mode === 'full', work.id)
      continue
    }
    assert.equal(countText(work), 0)
    assert.equal(readingMinutes(work), 0)
    assert.equal(work.lines.length, 0, work.id)
    if (work.mode === 'catalog') {
      assert.ok(catalogReason(work), work.id)
      assert.match(readingNotice(work), /目录推荐/)
      if (work.form === 'poetry' && work.catalogReason === 'reference') {
        assert.ok(work.rights.pending, work.id)
        assert.ok(work.sources.every(source => source.type === 'reference'), work.id)
        assert.match(readingNotice(work), /书目资料/)
      }
      else if (work.form === 'poetry') {
        assert.ok(['epic', 'collection'].includes(work.catalogReason), work.id)
      }
    }
    else {
      assert.equal(work.mode, 'online')
      assert.doesNotMatch(readingNotice(work), /推荐/)
      assert.equal(Boolean(catalog.find(item => item.id === work.id).audioOnly), work.sources[0].type === 'audio')
    }
  }
})

test('copyright notices distinguish the original, a translation, and an incomplete edition', () => {
  const work = id => works.find(item => item.id === id)
  assert.match(copyrightNotice(work('qin-yuan-chun-xue')), /原作.*转载授权/)
  assert.match(copyrightNotice(work('qi-lv-chang-zheng')), /原作.*转载授权/)
  assert.match(copyrightNotice(work('huo-zhe')), /原作.*转载授权/)
  assert.match(copyrightNotice(work('metamorphosis')), /此译本/)
  assert.match(copyrightNotice(work('one-hundred-years-of-solitude')), /原作和译本/)
  assert.match(work('genji-monogatari').edition.scope, /日文原作共五十四帖.*英译选本.*前十七帖/)
  assert.ok(filterWorks(catalog, { ...all, language: 'ja' }).some(item => item.id === 'genji-monogatari'))
  for (const item of works) {
    assert.equal(Boolean(copyrightNotice(item)), Boolean(item.rights.pending), item.id)
    if (item.rights.pending) {
      assert.equal(item.lines.length, 0, item.id)
      assert.equal(item.edition, undefined, item.id)
    }
  }
})

test('a recommendation with a complete local edition supports full text search and counts', () => {
  const selected = filterWorks(catalog, { mode: 'full', query: '鲁镇的酒店的格局' }, searchIndex)
  assert.deepEqual(selected.map(item => item.id), ['kong-yi-ji'])
  assert.equal(selected[0].mode, 'catalog')
  for (const [id, expected] of [['kong-yi-ji', 2181], ['bai-cao-yuan', 2130], ['zhu-fu', 7834], ['yue-ya-er', 13772]]) {
    const item = works.find(work => work.id === id)
    assert.equal(countText(item), expected)
    assert.ok(item.vernacular)
    assert.equal(copyrightNotice(item), '')
  }
})

test('lazy search matches original lines, translations, summaries and reading guides', () => {
  for (const [query, id] of [['天生我材，必有用', 'jiang-jin-jiu'], ['Shall I compare THEE', 'sonnet-18'], ['知识人人可以自由获得', 'gitanjali-35'], ['老牛的名字', 'huo-zhe'], ['父亲翻过月台', 'bei-ying']]) {
    assert.ok(!filterWorks(catalog, { ...all, query }).some(work => work.id === id))
    assert.ok(filterWorks(catalog, { ...all, query }, searchIndex).some(work => work.id === id))
  }
})

test('finds titles and authors in Chinese without waiting for the full text index', () => {
  for (const [query, id] of [['傲慢与偏见', 'pride-and-prejudice'], ['简·奥斯汀', 'pride-and-prejudice'], ['源氏物语', 'genji-monogatari'], ['荷马', 'odyssey'], ['百年孤独', 'one-hundred-years-of-solitude'], ['阿契贝', 'things-fall-apart'], ['欧亨利', 'after-twenty-years'], ['William Sydney Porter', 'after-twenty-years']])
    assert.ok(filterWorks(catalog, { ...all, query }).some(work => work.id === id))
})

test('limits the catalog DOM window and covers both ends on desktop and mobile', () => {
  for (const rowHeight of [52, 54]) {
    assert.deepEqual(catalogWindow(0, rowHeight, 300, 0), { first: 0, end: 0 })
    assert.deepEqual(catalogWindow(3, rowHeight, 300, 0), { first: 0, end: 3 })
    assert.deepEqual(catalogWindow(3, rowHeight, 300, 9000), { first: 0, end: 3 })
    assert.deepEqual(catalogWindow(3, rowHeight, 300, -9000), { first: 0, end: 3 })
    for (const offset of [0, 385, rowHeight * 10000 - 300]) {
      const { first, end } = catalogWindow(10000, rowHeight, 300, offset)
      assert.ok(first * rowHeight <= offset && end * rowHeight >= offset + 300)
      assert.ok(end - first <= 17)
    }
  }
})
