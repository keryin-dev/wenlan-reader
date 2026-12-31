import { readFileSync } from 'node:fs'
import process from 'node:process'
import { catalogReason, copyrightNotices, countText, fullTextLimit, hasChapterEdition, hasLocalText, languageLabels, normaliseCountry, normaliseSearch, noteRanges, topicGroupFor } from '../src/lib/reading.js'
import { readContent } from './content.mjs'

const { works, authors } = readContent()
const { home, daily } = JSON.parse(readFileSync('src/content/featured.json', 'utf8'))
const errors = []
const ids = new Set()
const authorIds = new Set(authors.map(author => author.id))
const allowedForms = new Set(['poetry', 'essay', 'story', 'novel', 'drama'])
const allowedMoods = new Set(['still', 'wind', 'rain', 'snow', 'thunder', 'moon', 'off'])
const allowedLanguages = new Set(['zh', 'en', 'ja'])

function validSource(source) {
  try {
    const url = new URL(source.url)
    const label = source.label?.trim()
    if (!['http:', 'https:'].includes(url.protocol) || !label || label.endsWith('·'))
      return false
    if (url.hostname === 'search.worldcat.org' && url.pathname === '/search') {
      const query = url.searchParams.get('q')?.trim()
      return Boolean(query) && !query.includes('ti:""')
    }
    return true
  }
  catch {
    return false
  }
}

if (!works.length)
  errors.push('作品库为空。')
if (!authors.length)
  errors.push('作者资料为空。')
if (!daily.length || ![home, ...daily].every(id => works.some(work => work.id === id && work.mode === 'full')))
  errors.push('首页与今日荐读需要指向有效的全文作品。')

for (const work of works) {
  const label = `${work.id || 'unknown'} (${work.title || 'untitled'})`
  const local = hasLocalText(work)
  if (!work.id || !/^[a-z0-9-]+$/.test(work.id) || ids.has(work.id))
    errors.push(`${label}: 缺少稳定 ID 或 ID 重复。`)
  ids.add(work.id)
  if (!work.title || !work.authorId || !authorIds.has(work.authorId))
    errors.push(`${label}: 题名或作者引用无效。`)
  if (!allowedForms.has(work.form))
    errors.push(`${label}: 体裁值无效。`)
  if (!allowedLanguages.has(work.language) || !Object.hasOwn(languageLabels, work.originalLanguage))
    errors.push(`${label}: 展示语言必须为 zh、en 或 ja，且需记录原作语言。`)
  if (!work.country || !work.era || !Array.isArray(work.topics) || !work.topics.length)
    errors.push(`${label}: 国家/地区、时期和主题标签不能为空。`)
  if (!allowedMoods.has(work.mood))
    errors.push(`${label}: 氛围值无效。`)
  if (!['full', 'catalog', 'online'].includes(work.mode))
    errors.push(`${label}: 阅读模式值无效。`)
  if (!Array.isArray(work.lines) || (local && (!countText(work) || work.lines.join('') === work.summary)))
    errors.push(`${label}: 全文需要独立正文。`)
  if (!local && (!work.summary?.trim() || work.lines?.length || work.notes?.length || work.translation?.length))
    errors.push(`${label}: 仅列外部版本和书目时需要简介，正文、注释与译文应留空。`)
  if (work.rights?.pending && (!Object.hasOwn(copyrightNotices, work.rights.pending) || local || work.edition))
    errors.push(`${label}: 授权待核时须声明所涉版本，不能发布正文或加载外部全文。`)
  if (work.mode !== 'full' && !work.rights?.pending && !work.edition)
    errors.push(`${label}: 需要说明版权状态或可读版本。`)
  if (work.mode !== 'full') {
    const guide = [work.summary, work.idea, work.reason]
    if (work.contents?.includes('人物、意象或论题') || work.reason?.includes('入手，再看作品如何把'))
      errors.push(`${label}: 请按具体作品编写阅读线索和推荐理由。`)
    if (!work.subform || guide.some(text => typeof text !== 'string' || !text.trim()) || new Set(guide).size !== guide.length)
      errors.push(`${label}: 推荐及外部版本需要分类、内容梗概、作品主旨和独立的推荐理由。`)
  }
  if (work.edition && (work.mode !== 'catalog' || !['local', 'partial', 'unavailable', 'standard', 'wikisource'].includes(work.edition.type)))
    errors.push(`${label}: 目录的版本类型无效。`)
  if (hasChapterEdition(work)) {
    const { chapters, type, repo } = work.edition
    if (!Array.isArray(chapters) || !chapters.length || chapters.some(chapter => typeof chapter !== 'string' || !chapter.trim()) || new Set(chapters).size !== chapters.length)
      errors.push(`${label}: 在线版本需要完整且不重复的章节清单。`)
    if (type === 'standard' && (work.language !== 'en' || !/^[\w-]+$/.test(repo || '') || !Array.isArray(chapters) || chapters.some(chapter => !/^[\w-]+$/.test(chapter))))
      errors.push(`${label}: 英文阅读版的书目或章节标识无效。`)
    if (type === 'wikisource' && !['zh', 'ja'].includes(work.language))
      errors.push(`${label}: 维基文库版本需明确中文或日文语种。`)
  }
  if (local && work.sourceCount !== undefined && work.sourceCount !== countText(work))
    errors.push(`${label}: 全文字数与底本不一致。`)
  if (work.edition?.type === 'partial' && !work.edition.scope?.trim())
    errors.push(`${label}: 选本须说明收录范围。`)
  if (work.aliases && (!Array.isArray(work.aliases) || work.aliases.some(alias => typeof alias !== 'string' || !alias.trim())))
    errors.push(`${label}: 异名须为有效题名。`)
  if (!Array.isArray(work.sources) || !work.sources.length || work.sources.some(source => !validSource(source)))
    errors.push(`${label}: 来源需要有名称和可访问 URL。`)
  if (!work.rights?.text)
    errors.push(`${label}: 缺少原文版本/权利说明。`)
  const author = authors.find(item => item.id === work.authorId)
  if (author && normaliseCountry(work.country) !== normaliseCountry(author.country))
    errors.push(`${label}: 作品国家与作者国家口径不一致（${work.country} / ${author.country}）。`)
  if (work.topics.some(topic => topicGroupFor(topic) === 'other'))
    errors.push(`${label}: 存在未归入主题域的主题标签。`)
  if (work.translation?.length && !work.translationCredit)
    errors.push(`${label}: 有译文但没有译者/译写署名。`)
  if (work.translation?.length && !work.rights?.translation)
    errors.push(`${label}: 有译文但没有译文权利说明。`)
  const vernacular = work.vernacular === true && work.language === 'zh' && work.originalLanguage === 'zh' && local
  if (work.vernacular && (!vernacular || work.translation?.length))
    errors.push(`${label}: 白话原作仅适用于无需译解的中文全文。`)
  if (local && !vernacular && work.translation?.length !== work.lines?.length)
    errors.push(`${label}: 原文和译文段落数量必须对应。`)
  if (local && work.language === 'en' && !work.translation?.length)
    errors.push(`${label}: 英文全文条目需要中文译文。`)
  if (local && work.language === 'en' && !work.translationCredit)
    errors.push(`${label}: 英文全文条目需要译文署名。`)
  if (!['zh', 'en'].includes(work.originalLanguage) && (!work.englishTranslator?.trim() || !work.englishEdition?.trim()))
    errors.push(`${label}: 非英语原作英译须标明英译者与具体英文版本。`)
  if (work.englishTranslator === 'Various translators' || work.englishEdition === 'Collected English translation')
    errors.push(`${label}: 英译资料不能使用批量导入的占位信息。`)
  if (work.mode === 'catalog' && (!Array.isArray(work.contents) || !work.contents.length))
    errors.push(`${label}: 长篇目录必须明确提供目录数组。`)
  if (work.mode === 'catalog' && !work.tocLabel)
    errors.push(`${label}: 目录条目须说明目录、选章或场景导览的范围。`)
  if (work.mode === 'catalog' && !catalogReason(work))
    errors.push(`${label}: 请核对推荐理由。独立短诗不能按长篇处理。`)
  if (work.mode === 'online' && (!work.sources?.[0] || work.sources[0].type === 'reference' || ['novel', 'drama'].includes(work.form)))
    errors.push(`${label}: 外部版本须以可阅读或可收听的来源为首项，长篇、剧本使用目录。`)
  if (work.mode === 'full' && ['novel', 'drama'].includes(work.form))
    errors.push(`${label}: 长篇小说与戏剧应采用目录模式。`)
  if (work.mode === 'full' && countText(work) > fullTextLimit)
    errors.push(`${label}: 站内全文超过 ${fullTextLimit.toLocaleString()} 个${work.language === 'zh' ? '汉字' : '词'}，应改为目录推荐。`)
  const lines = work.lines || []
  const noteIds = new Set()
  for (const note of work.notes || []) {
    const text = typeof lines[note.line] === 'string' ? lines[note.line] : lines[note.line]?.text
    if (!note.id || noteIds.has(note.id))
      errors.push(`${label}: 注释需要独立且不重复的 ID。`)
    if (note.reading && (!/^[\p{Script=Latin}\p{M} ]+$/u.test(note.reading) || note.reading.trim().split(/\s+/).length !== countText({ language: 'zh', lines: [note.quote] })))
      errors.push(`${label}: 注释 ${note.id} 的拼音格式无效。`)
    noteIds.add(note.id)
    const validPosition = Number.isInteger(note.line) && note.line >= 0 && (note.occurrence === undefined || (Number.isInteger(note.occurrence) && note.occurrence >= 0))
    if (!validPosition || !text || !note.quote || !note.text || !noteRanges(text, [note], note.line).length)
      errors.push(`${label}: 注释 ${note.id || note.quote} 未能定位到原文。`)
  }
  for (let index = 0; index < lines.length; index++) {
    if (typeof lines[index] !== 'string')
      errors.push(`${label}: 原文段落必须是文本。`)
    if (local && typeof lines[index] === 'string' && typeof work.translation?.[index] === 'string' && Boolean(lines[index].trim()) !== Boolean(work.translation[index].trim()))
      errors.push(`${label}: 第 ${index + 1} 行的原文与译文空行不对应，或存在漏译。`)
    const ranges = typeof lines[index] === 'string' ? noteRanges(lines[index], work.notes || [], index) : []
    if (ranges.some((range, position) => position > 0 && range.start < ranges[position - 1].end))
      errors.push(`${label}: 第 ${index + 1} 行有互相覆盖的注释。`)
  }
  for (const line of work.translation || []) {
    if (typeof line !== 'string')
      errors.push(`${label}: 译文段落必须是文本。`)
  }
}

const seenAuthors = new Set()
for (const author of authors) {
  const selected = works.filter(work => work.authorId === author.id)
  if (!selected.length)
    errors.push(`作者 ${author.id} 未关联任何作品。`)
  if ((author.readingList && !Array.isArray(author.readingList)) || (author.pending && !Array.isArray(author.pending)))
    errors.push(`作者 ${author.id} 的延伸书目和待考篇目应为数组。`)
  const titles = new Set(selected.flatMap(work => [work.title, work.chineseTitle, ...(work.aliases || [])]).filter(title => typeof title === 'string').map(normaliseSearch))
  const pending = Array.isArray(author.pending) ? author.pending : []
  const readingList = Array.isArray(author.readingList) ? author.readingList : []
  for (const title of [...readingList, ...pending.map(entry => entry?.title)]) {
    const key = typeof title === 'string' ? normaliseSearch(title) : ''
    if (!key || titles.has(key))
      errors.push(`作者 ${author.id} 书目题名无效或已收录：${title}`)
    titles.add(key)
  }
  if (pending.some(entry => !entry?.year || !entry?.note))
    errors.push(`作者 ${author.id} 的待考篇目须说明年代和待核原因。`)
  if (seenAuthors.has(author.id))
    errors.push(`作者 ${author.id}: ID 重复。`)
  seenAuthors.add(author.id)
  if (!author.id || !author.name || !author.country || !author.era || !Array.isArray(author.sources) || !author.sources.length)
    errors.push(`作者 ${author.id || 'unknown'} 缺少姓名、国家/地区、时期或来源。`)
  if (author.sources?.some(source => !validSource(source)))
    errors.push(`作者 ${author.id || 'unknown'} 的来源需要名称和有效 URL。`)
  if (!author.years || !author.summary || !Array.isArray(author.bio) || !author.bio.length || author.bio.some(paragraph => typeof paragraph !== 'string' || !paragraph.trim()) || !Array.isArray(author.timeline) || !author.timeline.length || author.timeline.some(entry => !entry.year || !entry.text))
    errors.push(`作者 ${author.id || 'unknown'} 缺少生卒年、生平介绍或经历时间线。`)
  if (normaliseCountry(author.country) === 'United Kingdom' && !author.region)
    errors.push(`作者 ${author.id || author.name}: 英国作者需要记录英格兰、苏格兰等地区。`)
}

if (errors.length) {
  console.error(`Content validation failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):`)
  for (const error of errors) console.error(`- ${error}`)
  process.exitCode = 1
}
else {
  const count = mode => works.filter(work => work.mode === mode).length
  const references = authors.reduce((total, author) => total + (author.readingList?.length || 0), 0)
  const pending = authors.reduce((total, author) => total + (author.pending?.length || 0), 0)
  const texts = works.filter(hasLocalText).length
  const unconfirmed = works.filter(work => work.rights.pending).length
  console.log(`Validated ${works.length} works by ${authors.length} authors: ${count('full')} regular entries, ${count('online')} external editions, ${count('catalog')} guides. ${texts} local texts, ${unconfirmed} rights pending. Separately: ${references} reading suggestions, ${pending} pending titles.`)
}
