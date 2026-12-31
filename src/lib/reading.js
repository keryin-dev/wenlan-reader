export const formLabels = { poetry: '诗词', essay: '散文', story: '短篇', novel: '长篇目录', drama: '戏剧', literature: '文学作品' }
export const literaryForms = ['story', 'novel', 'drama']
export const moodLabels = { auto: '随作品', still: '静景', moon: '月色', wind: '清风', rain: '疏雨', snow: '落雪', thunder: '远雷', off: '关闭' }
export const fullTextLimit = 2000
export const mergedWorkIds = new Map([['ding-ling-ri-guang', 'ding-ling-shafei']])
export const countryLabels = { '中国': '中国', 'United States': '美国', 'United Kingdom': '英国', '古希腊': '古希腊' }
export const languageLabels = {
  zh: '中文',
  en: 'English',
  ar: '阿拉伯语',
  bg: '保加利亚语',
  bn: '孟加拉语',
  cs: '捷克语',
  da: '丹麦语',
  de: '德语',
  es: '西班牙语',
  et: '爱沙尼亚语',
  fa: '波斯语',
  fi: '芬兰语',
  fr: '法语',
  grc: '古希腊语',
  he: '希伯来语',
  hi: '印地语',
  hr: '克罗地亚语',
  hu: '匈牙利语',
  id: '印度尼西亚语',
  is: '冰岛语',
  it: '意大利语',
  ja: '日语',
  ko: '韩语',
  la: '拉丁语',
  lt: '立陶宛语',
  lv: '拉脱维亚语',
  nl: '荷兰语',
  nn: '新挪威语',
  no: '挪威语',
  pl: '波兰语',
  pt: '葡萄牙语',
  ro: '罗马尼亚语',
  ru: '俄语',
  sh: '塞尔维亚克罗地亚语',
  sq: '阿尔巴尼亚语',
  sr: '塞尔维亚语',
  sv: '瑞典语',
  th: '泰语',
  tr: '土耳其语',
  ur: '乌尔都语',
  vi: '越南语',
}
export const subformLabels = { 'didactic poem': '哲理诗', 'song': '抒情歌谣', 'fable': '寓言', 'story': '短篇小说', 'narrative poem': '叙事诗', 'lyric poem': '抒情诗', 'elegy': '挽歌', 'essay': '随笔', 'sonnet': '十四行诗', 'novel of manners': '风俗小说', 'political economy treatise': '政治经济论著' }

export const topicGroupLabels = {
  nature: '山水地理',
  flora: '花鸟生灵',
  season: '时令天象',
  emotion: '情绪心境',
  relations: '亲情友情爱情',
  psychology: '心理与欲望',
  philosophy: '人生哲学',
  ethics: '修身伦理',
  faith: '信仰宗教',
  history: '历史兴亡',
  politics: '家国政治',
  society: '社会阶层',
  economy: '经济金融',
  literature: '文学与文体',
  learning: '读书与教育',
  art: '创作与艺术',
  travel: '行旅与地点',
  life: '生活与日常',
  time: '时间与生死',
  other: '其他主题',
}

const topicGroups = {
  nature: new Set(['自然', '山水', '山林', '山河', '田园', '清泉', '潭水', '瀑布', '秋山', '空山', '西湖', '江南', '长江', '江月', '寒江', '沙漠', '洞庭湖', '废墟']),
  flora: new Set(['荷花', '莲花', '竹林', '红叶', '鸟鸣', '羔羊']),
  season: new Set(['夏日', '夕照', '夜', '早春', '春夜', '春日', '春雨', '月夜', '月色', '深秋', '惜春', '秋日', '中秋', '细雨', '阴晴', '雪', '风暴']),
  emotion: new Set(['失落', '孤独', '希望', '哀悼', '离愁', '忧乐', '畅快', '旷达']),
  relations: new Set(['爱情', '相思', '思乡', '离别', '送别', '友情', '亲情', '誓言', '家庭', '家族', '婚姻']),
  psychology: new Set(['自我安慰', '心理', '欲望', '罪疚', '敬畏', '感官', '独处', '童真', '梦境', '成长', '医学']),
  philosophy: new Set(['人生', '哲思', '哲理', '真理', '理想社会', '自由', '正义', '荒诞']),
  ethics: new Set(['修身', '伦理', '君子', '品格', '坚守', '坚持', '坚韧', '选择', '判断', '勤勉', '家训', '逆境', '鼓舞', '行动', '奋斗']),
  faith: new Set(['信仰', '异教', '禅意']),
  history: new Set(['历史', '兴亡', '兴衰', '衰落', '怀古', '战乱', '战争', '胜利', '殖民']),
  politics: new Set(['国家', '家国', '政治', '王权', '权力', '外交']),
  society: new Set(['社会', '阶层', '女性', '城市', '土地', '贫困', '迁徙', '族群', '礼俗']),
  economy: new Set(['消费', '财富', '财产与继承', '经济思想', '分工', '贸易', '资本', '市场', '劳动', '财政', '货币', '银行']),
  literature: new Set(['咏物', '寓言', '讽刺', '幽默', '悬疑', '语言', '人物', '文学', '文学批评', '侠义', '复仇']),
  learning: new Set(['阅读', '学习', '教育', '科学', '技术']),
  art: new Set(['修辞', '想象', '创作', '创造', '名声', '身份', '音乐', '审美']),
  travel: new Set(['羁旅', '旅夜', '旅程', '行旅', '行舟', '登高', '重阳', '金陵', '秦淮', '赤壁', '成都', '远行', '纽约', '航海']),
  life: new Set(['桃源', '居所', '山居', '饮酒', '饮食', '闲适', '游兴', '归隐', '隐逸', '钟声', '比赛', '滋养', '幽静', '寂静', '火焰']),
  time: new Set(['死亡', '永恒', '时间', '回忆', '疾病', '生命']),
}

export function topicGroupFor(topic) {
  for (const [group, topics] of Object.entries(topicGroups)) {
    if (topics.has(topic))
      return group
  }
  return 'other'
}

export function topicGroupsForWork(work) {
  return [...new Set((work.topics || []).map(topicGroupFor))]
}

export const regionLabels = { England: '英格兰', Scotland: '苏格兰' }

export const defaultCatalogFilters = Object.freeze({ query: '', form: 'all', subform: 'all', language: 'zh', originalLanguage: 'all', topic: 'all', topicGroup: 'all', country: 'all', region: 'all', era: 'all', author: 'all', authorEra: 'all', mode: 'all', collection: 'all' })

export function readingLineText(line) {
  return typeof line === 'string' ? line : line.text || ''
}

export function groupReadingLines(work, { pairPoetry = true } = {}) {
  const lines = (work.lines || []).map((line, index) => ({ line, index }))
  const verseLengths = lines.filter(({ line }) => readingLineText(line).trim()).map(({ line }) => {
    const verse = readingLineText(line).replace(/[\p{P}\s]/gu, '')
    return /^\p{Script=Han}+$/u.test(verse) ? Array.from(verse).length : 0
  })
  const canPair = pairPoetry && work.language === 'zh' && work.form === 'poetry'
    && [5, 7].includes(verseLengths[0]) && verseLengths.every(length => length === verseLengths[0])
  const groups = []
  for (let index = 0; index < lines.length; index++) {
    const group = [lines[index]]
    if (canPair && readingLineText(lines[index].line).trim() && lines[index + 1] && readingLineText(lines[index + 1].line).trim())
      group.push(lines[++index])
    groups.push(group)
  }
  return groups
}

export function hasLocalText(work) {
  return work.mode === 'full' || (work.mode === 'catalog' && work.edition?.type === 'local')
}

export function hasChapterEdition(work) {
  return work.mode === 'catalog' && !work.rights?.pending && ['standard', 'wikisource'].includes(work.edition?.type)
}

export function guideSections(work) {
  const category = literaryForms.includes(work.form) ? formLabels.literature : formLabels[work.form]
  const genre = subformLabels[work.subform] || work.subform
  return [
    { title: '作品分类', text: [category, genre, ...work.topics].filter(Boolean).join(' · ') },
    { title: '内容梗概', text: work.summary },
    { title: '作品主旨', text: work.idea },
    { title: '推荐理由', text: work.reason },
  ]
}

export function sourceHeading(work) {
  if (work.sources.every(source => source.type === 'reference'))
    return '书目资料'
  if (work.sources[0].type === 'audio')
    return '朗读链接'
  return '阅读链接'
}

export function countText(work) {
  if (work.mode && !hasLocalText(work))
    return 0
  const text = (work.lines || []).join(' ')
  return work.language === 'zh' ? (text.match(/\p{Script=Han}/gu) || []).length : (text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length
}

export function readingMinutes(work) {
  if (work.mode && !hasLocalText(work))
    return 0
  return Math.max(1, Math.ceil(countText(work) / (work.language === 'zh' ? 350 : 180)))
}

export function sourceLabel(source, work) {
  if (source.type === 'audio')
    return '朗读目录'
  if (source.type === 'reference')
    return '书目资料'
  if (work && hasChapterEdition(work))
    return source.url === work.sources[0].url ? '阅读底本' : '对照版本'
  return '在线版本'
}

export const copyrightNotices = {
  original: '本站尚未确认原作的全文转载授权，暂不刊载正文。',
  translation: '本站尚未确认此译本的全文转载授权，暂不刊载译文。',
  both: '本站尚未确认原作和译本的全文转载授权，暂不刊载正文。',
}

export function copyrightNotice(work) {
  const status = work.rights?.pending
  if (!Object.hasOwn(copyrightNotices, status))
    return ''
  return copyrightNotices[status]
}

export function catalogReason(work) {
  if (work.form === 'novel')
    return '长篇作品'
  if (work.form === 'drama')
    return '剧本'
  if (work.catalogReason === 'reference' && ['essay', 'story', 'poetry'].includes(work.form) && work.sources?.length && work.sources.every(source => source.type === 'reference'))
    return '版本书目'
  if (work.catalogReason === 'edition' && ['essay', 'story'].includes(work.form) && work.sources?.some(source => source.type !== 'reference'))
    return '外部选篇'
  if (work.catalogReason === 'collection' && ['文言小说集', '短篇小说集', '中短篇小说集', '笔记小说', '散文集', '政论文组篇', '京都赋', '散文诗集', '诗集', '组诗'].includes(work.subform))
    return '作品集'
  if (work.form === 'poetry')
    return work.catalogReason === 'epic' && ['史诗', '叙事长诗', '抒情长诗', '长诗'].includes(work.subform) ? '长篇诗作' : ''
  if (work.catalogReason === 'book' && work.form === 'essay')
    return '整部著作'
  if (work.catalogReason === 'novella' && work.form === 'story' && work.subform === '中篇小说')
    return '中篇小说'
  if (work.catalogReason !== 'length')
    return ''
  const unit = work.language === 'zh' ? '汉字' : '词'
  if (work.sourceCount === undefined && work.extentSource?.trim())
    return `原作超过 ${fullTextLimit} ${unit}`
  return Number.isInteger(work.sourceCount) && work.sourceCount > fullTextLimit ? `原作 ${work.sourceCount} ${unit}` : ''
}

export function readingNotice(work) {
  if (work.mode === 'online') {
    return work.sources[0].type === 'audio' ? '请在出版社朗读目录中按题名查找。' : '原文由外部站点提供。'
  }
  if (work.mode !== 'catalog')
    return ''
  const reason = catalogReason(work)
  if (hasLocalText(work))
    return `目录推荐 · ${reason}，可在本站阅读全文。`
  if (work.edition?.type === 'unavailable')
    return `目录推荐 · ${reason}。尚未核实完整底本，暂提供简介和书目。`
  if (work.edition?.type === 'partial')
    return `目录推荐 · ${reason}。${work.edition.scope}`
  if (hasChapterEdition(work))
    return `目录推荐 · ${reason}。在线版本由${work.edition.type === 'wikisource' ? '维基文库' : 'Standard Ebooks'}提供。`
  const scope = work.sources.every(source => source.type === 'reference') ? '书目资料' : '在线版本'
  return `目录推荐（${reason}）· 本站仅提供简介、导读和${scope}。`
}

export function normaliseSearch(text) {
  return (text || '').normalize('NFKC').toLocaleLowerCase().replace(/[\p{P}\s]/gu, '')
}

export function normaliseCountry(country) {
  if (country === 'England' || country === 'Scotland' || country === 'United Kingdom')
    return 'United Kingdom'
  if (country === 'United States of America' || country === 'US')
    return 'United States'
  return country || ''
}

const metadata = new WeakMap()

function searchMetadata(work) {
  if (!metadata.has(work)) {
    const groups = work.topicGroups || topicGroupsForWork(work)
    metadata.set(work, normaliseSearch([
      work.title,
      ...(work.aliases || []),
      work.originalTitle,
      work.chineseTitle,
      work.authorName,
      work.authorOriginalName,
      work.authorChineseName,
      work.authorCountry,
      work.authorEra,
      work.country,
      countryLabels[normaliseCountry(work.country)],
      regionLabels[work.authorRegion] || work.authorRegion,
      work.era,
      work.yearLabel,
      work.subform,
      subformLabels[work.subform],
      languageLabels[work.originalLanguage],
      formLabels[work.form],
      ...groups.map(group => topicGroupLabels[group]),
      work.summary,
      ...work.topics,
    ].join(' ')))
  }
  return metadata.get(work)
}

export function filterWorks(works, selectedFilters = {}, searchIndex = {}) {
  const filters = { ...defaultCatalogFilters, ...selectedFilters }
  const query = normaliseSearch(filters.query)
  return works.filter((work) => {
    if (filters.form === 'literature' && !literaryForms.includes(work.form))
      return false
    if (filters.form !== 'all' && filters.form !== 'literature' && work.form !== filters.form)
      return false
    if (filters.language !== 'all' && work.language !== filters.language)
      return false
    if (filters.country !== 'all' && normaliseCountry(work.authorCountry || work.country) !== filters.country)
      return false
    if (filters.region && filters.region !== 'all' && work.authorRegion !== filters.region)
      return false
    if (filters.originalLanguage && filters.originalLanguage !== 'all' && work.originalLanguage !== filters.originalLanguage)
      return false
    if (filters.subform && filters.subform !== 'all' && work.subform !== filters.subform)
      return false
    if (filters.era !== 'all' && work.era !== filters.era)
      return false
    if (filters.author && filters.author !== 'all' && work.authorId !== filters.author)
      return false
    if (filters.authorEra && filters.authorEra !== 'all' && work.authorEra !== filters.authorEra)
      return false
    if (filters.topicGroup && filters.topicGroup !== 'all' && !(work.topicGroups || topicGroupsForWork(work)).includes(filters.topicGroup))
      return false
    if (filters.topic !== 'all' && !work.topics.includes(filters.topic))
      return false
    if (filters.mode === 'reading' && work.mode === 'catalog')
      return false
    if (filters.mode === 'full' && !hasLocalText(work))
      return false
    if (['catalog', 'online'].includes(filters.mode) && filters.mode !== work.mode)
      return false
    if (filters.collection === 'bookmark' && !(filters.bookmarks || []).includes(work.id))
      return false
    if (!query)
      return true
    return searchMetadata(work).includes(query) || searchIndex[work.id]?.includes(query)
  })
}

export function noteRanges(text, notes, lineIndex) {
  const ranges = []
  for (const note of notes.filter(note => note.line === lineIndex)) {
    let start = -1
    for (let position = 0; position <= (note.occurrence || 0); position++) {
      start = text.indexOf(note.quote, start + 1)
      if (start < 0)
        break
    }
    if (start >= 0)
      ranges.push({ start, end: start + note.quote.length, note })
  }
  return ranges.sort((a, b) => a.start - b.start)
}

export function applyNoteReadings(text, notes, lineIndex, syllables) {
  const result = [...syllables]
  for (const { start, note } of noteRanges(text, notes, lineIndex)) {
    if (!note.reading)
      continue
    const reading = note.reading.trim().split(/\s+/)
    let offset = Array.from(text.slice(0, start)).length
    let index = 0
    for (const char of note.quote) {
      if (/\p{Script=Han}/u.test(char))
        result[offset] = reading[index++]
      offset++
    }
  }
  return result
}

export function splitLine(text, notes, lineIndex, syllables = []) {
  const ranges = noteRanges(text, notes, lineIndex)
  const chunks = []
  let offset = 0
  let codepointOffset = 0
  const append = (part, note = null) => {
    if (!part)
      return
    const chars = syllables && Array.from(part, char => ({ char, pinyin: syllables[codepointOffset++] || '' }))
    chunks.push({ text: part, note, chars })
  }
  for (const range of ranges) {
    if (range.start < offset)
      continue
    append(text.slice(offset, range.start))
    append(text.slice(range.start, range.end), range.note)
    offset = range.end
  }
  append(text.slice(offset))
  return chunks
}
