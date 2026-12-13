export const formLabels = { poetry: '诗词', essay: '散文', story: '短篇', novel: '长篇目录', literature: '文学作品' }
export const moodLabels = { auto: '随作品', still: '静景', moon: '月色', wind: '清风', rain: '疏雨', snow: '落雪', thunder: '远雷', off: '关闭' }
export const fullTextLimit = 2000
export const countryLabels = { '中国': '中国', 'United States': '美国', 'United Kingdom': '英国', '古希腊': '古希腊' }
export const languageLabels = { zh: '中文', en: 'English', grc: '古希腊语' }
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
  psychology: new Set(['自我安慰', '心理', '欲望', '罪疚', '敬畏', '感官', '独处', '童真']),
  philosophy: new Set(['人生', '哲思', '哲理', '真理', '理想社会']),
  ethics: new Set(['修身', '伦理', '君子', '品格', '坚守', '坚持', '坚韧', '选择', '判断', '勤勉', '家训', '逆境', '鼓舞', '行动', '奋斗']),
  faith: new Set(['信仰', '异教', '禅意']),
  history: new Set(['历史', '兴亡', '兴衰', '怀古', '战乱', '胜利']),
  politics: new Set(['国家', '家国', '王权']),
  society: new Set(['社会', '阶层', '女性']),
  economy: new Set(['消费', '财富', '财产与继承', '经济思想', '分工', '贸易', '资本', '市场', '劳动', '财政', '货币', '银行']),
  literature: new Set(['咏物', '寓言', '讽刺', '幽默', '悬疑']),
  learning: new Set(['阅读', '学习']),
  art: new Set(['修辞', '想象', '创作', '创造', '名声', '身份']),
  travel: new Set(['羁旅', '旅夜', '旅程', '行旅', '行舟', '登高', '重阳', '金陵', '秦淮', '赤壁', '成都', '远行', '纽约', '航海']),
  life: new Set(['桃源', '居所', '山居', '饮酒', '闲适', '游兴', '归隐', '隐逸', '钟声', '比赛', '滋养', '幽静', '寂静', '火焰']),
  time: new Set(['死亡', '永恒', '时间', '回忆']),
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

export const defaultCatalogFilters = Object.freeze({ query: '', form: 'all', subform: 'all', language: 'zh', originalLanguage: 'all', topic: 'all', topicGroup: 'all', country: 'all', region: 'all', era: 'all', author: 'all', authorEra: 'all', mode: 'full', collection: 'all' })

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

export function countText(work) {
  const text = (work.lines || []).join(' ')
  return work.language === 'zh' ? (text.match(/\p{Script=Han}/gu) || []).length : (text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length
}

export function readingMinutes(work) {
  return Math.max(1, Math.ceil(countText(work) / (work.language === 'zh' ? 350 : 180)))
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

export function filterWorks(works, selectedFilters = {}, searchDocuments = []) {
  const filters = { ...defaultCatalogFilters, ...selectedFilters }
  const query = normaliseSearch(filters.query)
  const documents = new Map(searchDocuments.map(doc => [doc.id, doc.text]))
  return works.filter((work) => {
    if (filters.form === 'literature' && !['story', 'novel'].includes(work.form))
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
    if (filters.topicGroup && filters.topicGroup !== 'all' && !topicGroupsForWork(work).includes(filters.topicGroup))
      return false
    if (filters.topic !== 'all' && !work.topics.includes(filters.topic))
      return false
    if (filters.mode === 'full' && work.mode !== 'full')
      return false
    if (filters.mode === 'catalog' && work.mode !== 'catalog')
      return false
    if (filters.collection === 'bookmark' && !(filters.bookmarks || []).includes(work.id))
      return false
    if (!query)
      return true
    return normaliseSearch([work.title, work.originalTitle, work.authorName, work.authorOriginalName, work.authorCountry, work.authorEra, work.country, countryLabels[normaliseCountry(work.country)], regionLabels[work.authorRegion], work.era, work.subform, subformLabels[work.subform], languageLabels[work.originalLanguage], formLabels[work.form], ...topicGroupsForWork(work).map(group => topicGroupLabels[group]), work.summary, ...work.topics, documents.get(work.id)].join(' ')).includes(query)
  })
}

export function noteRanges(text, notes, lineIndex) {
  const ranges = []
  for (const note of notes.filter(note => note.line === lineIndex)) {
    let start = -1
    for (let n = 0; n <= (note.occurrence || 0); n++) start = text.indexOf(note.quote, start + 1)
    if (start >= 0)
      ranges.push({ start, end: start + note.quote.length, note })
  }
  return ranges.sort((a, b) => a.start - b.start)
}

export function splitLine(text, notes, lineIndex, syllables = []) {
  const ranges = noteRanges(text, notes, lineIndex)
  const chunks = []
  let offset = 0
  let codepointOffset = 0
  const append = (part, note = null) => {
    if (!part)
      return
    const chars = Array.from(part).map(char => ({ char, pinyin: syllables[codepointOffset++] || '' }))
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
