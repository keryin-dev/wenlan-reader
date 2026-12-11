export const formLabels = { poetry: '诗歌', essay: '散文', story: '短篇', novel: '长篇目录' }
export const moodLabels = { auto: '随作品', still: '静景', wind: '清风', rain: '疏雨', snow: '落雪', thunder: '远雷', off: '关闭' }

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
  if (country === 'England' || country === 'United Kingdom')
    return 'United Kingdom'
  if (country === 'United States of America' || country === 'US')
    return 'United States'
  return country || ''
}

export function filterWorks(works, filters, searchDocuments = []) {
  const query = normaliseSearch(filters.query)
  const documents = new Map(searchDocuments.map(doc => [doc.id, doc.text]))
  return works.filter((work) => {
    if (filters.form !== 'all' && work.form !== filters.form)
      return false
    if (filters.language !== 'all' && work.language !== filters.language)
      return false
    if (filters.country !== 'all' && normaliseCountry(work.country) !== filters.country)
      return false
    if (filters.era !== 'all' && work.era !== filters.era)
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
    return normaliseSearch([work.title, work.originalTitle, work.authorName, work.authorOriginalName, work.summary, ...work.topics, documents.get(work.id)].join(' ')).includes(query)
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
