import process from 'node:process'
import { countText, fullTextLimit, normaliseCountry, noteRanges, topicGroupFor } from '../src/lib/reading.js'
import { readContent } from './content.mjs'

const { works, authors } = readContent()
const errors = []
const ids = new Set()
const authorIds = new Set(authors.map(author => author.id))
const allowedForms = new Set(['poetry', 'essay', 'story', 'novel'])
const allowedMoods = new Set(['still', 'wind', 'rain', 'snow', 'thunder', 'moon', 'off'])
const allowedLanguages = new Set(['zh', 'en'])

function validSource(source) {
  try {
    const url = new URL(source.url)
    return ['http:', 'https:'].includes(url.protocol) && Boolean(source.label?.trim())
  }
  catch {
    return false
  }
}

if (!works.length)
  errors.push('作品库为空。')
if (works.length < 60)
  errors.push(`作品数量为 ${works.length}，目标至少 60 篇。`)
if (!authors.length)
  errors.push('作者资料为空。')

for (const work of works) {
  const label = `${work.id || 'unknown'} (${work.title || 'untitled'})`
  if (!work.id || ids.has(work.id))
    errors.push(`${label}: 缺少稳定 ID 或 ID 重复。`)
  ids.add(work.id)
  if (!work.title || !work.authorId || !authorIds.has(work.authorId))
    errors.push(`${label}: 题名或作者引用无效。`)
  if (!allowedForms.has(work.form))
    errors.push(`${label}: 体裁值无效。`)
  if (!allowedLanguages.has(work.language) || !work.originalLanguage)
    errors.push(`${label}: 展示语言必须为 zh 或 en，且需记录原作语言。`)
  if (!work.country || !work.era || !Array.isArray(work.topics) || !work.topics.length)
    errors.push(`${label}: 国家/地区、时期和主题标签不能为空。`)
  if (!allowedMoods.has(work.mood))
    errors.push(`${label}: 氛围值无效。`)
  if (!['full', 'catalog'].includes(work.mode))
    errors.push(`${label}: 阅读模式必须为 full 或 catalog。`)
  if (!Array.isArray(work.lines) || !work.lines.length)
    errors.push(`${label}: 缺少原文正文或目录简介。`)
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
  if (work.mode === 'full' && work.translation?.length !== work.lines?.length)
    errors.push(`${label}: 原文和译文段落数量必须对应。`)
  if (work.mode === 'full' && work.language === 'en' && !work.translation?.length)
    errors.push(`${label}: 英文全文条目需要中文译文。`)
  if (work.mode === 'full' && work.language === 'en' && !work.translationCredit)
    errors.push(`${label}: 英文全文条目需要译文署名。`)
  if (work.language === 'en' && work.originalLanguage !== 'en' && (!work.englishTranslator || !work.englishEdition))
    errors.push(`${label}: 非英语原作英译须标明英译者与具体英文版本。`)
  if (work.mode === 'catalog' && (!Array.isArray(work.contents) || !work.contents.length))
    errors.push(`${label}: 长篇目录必须明确提供目录数组。`)
  if (work.mode === 'catalog' && !work.tocLabel)
    errors.push(`${label}: 目录条目须说明目录、选章或场景导览的范围。`)
  if (work.mode === 'catalog' && work.translation?.length)
    errors.push(`${label}: 目录条目不应作为完整译文展示。`)
  if (work.mode === 'full' && work.form === 'novel')
    errors.push(`${label}: 长篇小说应采用目录模式。`)
  if (work.mode === 'full' && work.form !== 'poetry' && countText(work) > fullTextLimit)
    errors.push(`${label}: 散文或短篇超过约 ${fullTextLimit.toLocaleString()} 个${work.language === 'zh' ? '汉字' : '词'}，应改为目录模式。`)
  const lines = work.lines || []
  const noteIds = new Set()
  for (const note of work.notes || []) {
    const text = typeof lines[note.line] === 'string' ? lines[note.line] : lines[note.line]?.text
    if (!note.id || noteIds.has(note.id))
      errors.push(`${label}: 注释需要独立且不重复的 ID。`)
    noteIds.add(note.id)
    const validPosition = Number.isInteger(note.line) && note.line >= 0 && (note.occurrence === undefined || (Number.isInteger(note.occurrence) && note.occurrence >= 0))
    if (!validPosition || !text || !note.quote || !note.text || !noteRanges(text, [note], note.line).length)
      errors.push(`${label}: 注释 ${note.id || note.quote} 未能定位到原文。`)
  }
  for (let index = 0; index < lines.length; index++) {
    if (typeof lines[index] !== 'string')
      errors.push(`${label}: 原文段落必须是文本。`)
    if (work.mode === 'full' && typeof lines[index] === 'string' && typeof work.translation?.[index] === 'string' && Boolean(lines[index].trim()) !== Boolean(work.translation[index].trim()))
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
  console.log(`Validated ${works.length} works, ${authors.length} authors, and ${works.filter(work => work.mode === 'full').length} full texts.`)
}
