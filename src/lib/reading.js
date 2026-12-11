export const formLabels = { poetry: '诗词', essay: '散文', story: '短篇', novel: '长篇目录', literature: '文学作品' }
export const moodLabels = { auto: '随作品', still: '静景', wind: '清风', rain: '疏雨', snow: '落雪', thunder: '远雷', off: '关闭' }
export const fullTextLimit = 2000
export const countryLabels = { '中国': '中国', 'United States': '美国', 'United Kingdom': '英国', '古希腊': '古希腊' }

export const topicGroupLabels = {
  nature: '自然与山水',
  emotion: '情感与关系',
  thought: '人生与哲思',
  society: '社会与家国',
  literature: '文学与艺术',
  life: '行旅与日常',
  economy: '经济与财富',
  other: '其他主题',
}

const topicGroups = {
  nature: new Set(['自然', '山水', '山林', '山河', '田园', '荷花', '莲花', '清泉', '潭水', '瀑布', '竹林', '红叶', '秋山', '空山', '西湖', '江南', '长江', '江月', '寒江', '春雨', '细雨', '雪', '风暴', '鸟鸣', '羔羊', '火焰', '航海', '沙漠', '滋养', '寂静', '幽静', '废墟']),
  emotion: new Set(['爱情', '相思', '思乡', '离别', '离愁', '送别', '友情', '亲情', '家庭', '家族', '婚姻', '誓言', '孤独', '失落', '哀悼', '羁旅', '自我安慰', '回忆', '希望']),
  thought: new Set(['人生', '哲思', '哲理', '真理', '永恒', '死亡', '信仰', '修身', '伦理', '君子', '品格', '坚守', '坚持', '坚韧', '理想社会', '欲望', '选择', '判断', '敬畏', '心理', '罪疚', '奋斗', '鼓舞', '勤勉', '家训', '忧乐', '时间', '旷达', '行动', '禅意']),
  society: new Set(['历史', '兴亡', '兴衰', '国家', '家国', '战乱', '社会', '阶层', '王权', '逆境', '胜利', '女性', '创作', '学习', '阅读', '怀古']),
  literature: new Set(['文学', '修辞', '咏物', '寓言', '想象', '讽刺', '幽默', '感官', '名声', '身份', '异教', '童真', '悬疑', '创造']),
  life: new Set(['夜', '月夜', '月色', '春夜', '春日', '早春', '惜春', '夏日', '秋日', '深秋', '夕照', '成都', '旅夜', '旅程', '行旅', '行舟', '登高', '重阳', '金陵', '秦淮', '赤壁', '洞庭湖', '桃源', '居所', '山居', '饮酒', '闲适', '畅快', '游兴', '阴晴', '中秋', '归隐', '隐逸', '独处', '远行', '钟声', '比赛', '纽约']),
  economy: new Set(['消费', '财富', '财产与继承']),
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

export function filterWorks(works, filters, searchDocuments = []) {
  const query = normaliseSearch(filters.query)
  const documents = new Map(searchDocuments.map(doc => [doc.id, doc.text]))
  return works.filter((work) => {
    if (filters.form === 'literature' && !['story', 'novel'].includes(work.form))
      return false
    if (filters.form !== 'all' && filters.form !== 'literature' && work.form !== filters.form)
      return false
    if (filters.language !== 'all' && work.language !== filters.language)
      return false
    if (filters.country !== 'all' && normaliseCountry(work.country) !== filters.country)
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
    if (filters.mode === 'bookmark' && !(filters.bookmarks || []).includes(work.id))
      return false
    if (!query)
      return true
    return normaliseSearch([work.title, work.originalTitle, work.authorName, work.authorOriginalName, work.authorCountry, work.authorEra, work.country, work.era, work.subform, work.summary, ...work.topics, documents.get(work.id)].join(' ')).includes(query)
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
