import assert from 'node:assert/strict'
import test from 'node:test'
import { readContent } from '../scripts/content.mjs'
import { buildCatalog, buildSearchIndex } from '../src/lib/catalog.js'
import { chapterLabel, chapterUrl } from '../src/lib/editions.js'
import { guideSections, hasChapterEdition, normaliseSearch, sourceHeading, sourceLabel } from '../src/lib/reading.js'

const { works, authors } = readContent()
const byId = new Map(works.map(work => [work.id, work]))

test('every recommended, linked or recorded work has its own searchable guide', () => {
  const compact = buildCatalog(works, authors, [])
  assert.ok(compact.works.every(work => !work.idea && !work.reason && !work.edition?.chapters))
  const search = buildSearchIndex(works)
  const reasons = new Set()
  for (const work of works.filter(item => item.mode !== 'full')) {
    const sections = guideSections(work)
    assert.deepEqual(sections.map(section => section.title), ['作品分类', '内容梗概', '作品主旨', '推荐理由'], work.id)
    assert.ok(sections.every(section => section.text.trim()), work.id)
    assert.equal(new Set(sections.map(section => section.text)).size, 4, work.id)
    assert.ok(!reasons.has(work.reason), work.id)
    reasons.add(work.reason)
    for (const paragraph of [work.summary, work.idea, work.reason])
      assert.ok(search[work.id].includes(normaliseSearch(paragraph)), work.id)
  }
  assert.equal(sourceHeading(byId.get('qin-yuan-chun-xue')), '阅读链接')
  assert.equal(sourceHeading(byId.get('wu-lv-kan-shan')), '朗读链接')
  assert.equal(sourceHeading(byId.get('huo-zhe')), '书目资料')
})

test('reading links distinguish chapter editions, alternatives, recordings and references', () => {
  const labels = work => work.sources.map(source => sourceLabel(source, work))
  for (const work of works.filter(hasChapterEdition)) {
    const [primary, ...others] = labels(work)
    assert.equal(primary, '阅读底本', work.id)
    assert.ok(!others.includes('阅读底本'), work.id)
  }
  assert.deepEqual(labels(byId.get('pride-and-prejudice')), ['阅读底本', '对照版本'])
  assert.deepEqual(labels(byId.get('genji-monogatari')), ['阅读底本', '书目资料', '对照版本'])
  assert.deepEqual(labels(byId.get('qin-yuan-chun-xue')), ['在线版本', '书目资料'])
  assert.deepEqual(labels(byId.get('wu-lv-kan-shan')), ['朗读目录'])
})

test('chapter selection respects edition boundaries and refuses pending rights', () => {
  for (const work of works) {
    if (!hasChapterEdition(work)) {
      assert.equal(chapterUrl(work, 0), null, work.id)
      continue
    }
    const { chapters, type } = work.edition
    assert.equal(chapterUrl(work, -1), null)
    assert.equal(chapterUrl(work, chapters.length), null)
    assert.equal(chapterUrl({ ...work, rights: { pending: 'original' } }, 0), null)
    for (const [index, chapter] of chapters.entries()) {
      const url = new URL(chapterUrl(work, index))
      assert.ok(chapterLabel(work.edition, index), work.id)
      if (type === 'standard') {
        assert.equal(url.origin, 'https://raw.githubusercontent.com')
        assert.ok(url.pathname.endsWith(`/${chapter}.xhtml`))
      }
      else {
        assert.equal(url.origin, `https://${work.language}.wikisource.org`)
        assert.equal(url.searchParams.get('variant'), work.language === 'zh' ? 'zh-hans' : null)
        assert.equal(url.searchParams.get('page'), chapter)
      }
    }
  }
  assert.equal(chapterLabel(byId.get('hong-lou-meng').edition, 119), '第120回')
  assert.equal(chapterLabel(byId.get('pride-and-prejudice').edition, 60), 'Chapter 61')
  assert.equal(chapterLabel(byId.get('genji-monogatari').edition, 53), '夢浮橋')
  assert.deepEqual(byId.get('gift-of-the-magi').edition.chapters, ['the-gift-of-the-magi'])
  assert.deepEqual(byId.get('the-tell-tale-heart').edition.chapters, ['the-telltale-heart'])
})

test('Wikisource chapter URLs preserve the edition and exact page names', () => {
  const page = (id, index) => new URL(chapterUrl(byId.get(id), index)).searchParams.get('page')
  assert.equal(page('cha-guan', 0), '茶馆/人物表')
  assert.equal(page('luo-tuo-xiang-zi', 0), '駱駝祥子 (1950)/序')
  assert.equal(page('luo-tuo-xiang-zi', 24), '駱駝祥子 (1950)/24')
  assert.equal(page('ye-cao', 1), '秋夜 (魯迅)')
  assert.equal(page('ye-cao', 8), '雪 (鲁迅)')
  assert.equal(page('ye-cao', 13), '狗的駁詰')
  assert.equal(page('zhao-hua-xi-shi', 1), '狗·猫·鼠')
  assert.equal(page('zhao-hua-xi-shi', 5), '无常')
  assert.equal(page('zhao-hua-xi-shi', 7), '父亲的病')
  assert.equal(page('zhao-hua-xi-shi', 8), '琐记')
})

test('local drama retains the cast, three acts and closing stage direction', () => {
  const play = byId.get('long-xu-gou')
  assert.equal(play.edition.type, 'local')
  assert.equal(play.lines[1], '人物')
  assert.deepEqual(play.lines.filter(line => /^第.幕$/.test(line)), ['第一幕', '第二幕', '第三幕'])
  assert.equal(play.lines.at(-1), '——全剧终')
})
