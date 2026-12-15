import { hasLocalText, normaliseCountry, normaliseSearch, topicGroupsForWork } from './reading.js'

export function buildCatalog(works, authors, daily) {
  const items = works.map(({ id, title, aliases, originalTitle, chineseTitle, authorId, form, subform, language, originalLanguage, era, yearLabel, topics, mood, mode, lines, sources, edition }) => ({
    id,
    title,
    aliases,
    audioOnly: mode === 'online' && sources[0].type === 'audio' ? true : undefined,
    edition: edition?.type === 'local' ? { type: 'local' } : undefined,
    originalTitle: originalTitle !== title ? originalTitle : undefined,
    chineseTitle,
    authorId,
    form,
    subform,
    language,
    originalLanguage: originalLanguage !== language ? originalLanguage : undefined,
    era,
    yearLabel: yearLabel !== era ? yearLabel : undefined,
    topics,
    mood,
    mode,
    preview: daily.includes(id) ? lines[0].slice(0, 90) : undefined,
  }))
  const profiles = authors.map(({ id, name, originalName, chineseName, country, region, era }) => ({
    id,
    name,
    originalName: originalName !== name ? originalName : undefined,
    chineseName,
    country: normaliseCountry(country),
    region,
    era,
  }))
  return { works: items, authors: profiles }
}

export function expandCatalog({ works, authors }) {
  const profiles = new Map(authors.map(author => [author.id, author]))
  return works.map((work) => {
    const author = profiles.get(work.authorId)
    return {
      ...work,
      originalLanguage: work.originalLanguage || work.language,
      country: author.country,
      authorName: author.name,
      authorOriginalName: author.originalName,
      authorChineseName: author.chineseName,
      authorRegion: author.region,
      authorEra: author.era,
      topicGroups: topicGroupsForWork(work),
    }
  })
}

export function buildSearchIndex(works) {
  return Object.fromEntries(works.map(work => [work.id, normaliseSearch([
    work.summary,
    work.idea,
    work.reason,
    ...(hasLocalText(work) ? work.lines : []),
    ...(work.contents || []).map(entry => typeof entry === 'string' ? entry : entry.label || entry.title),
    ...work.translation,
  ].join(' '))]))
}

export function buildSearchData(works, authors) {
  const references = authors.filter(author => author.readingList?.length || author.pending?.length).map(author => ({
    id: author.id,
    name: author.name,
    chineseName: author.chineseName,
    originalName: author.originalName !== author.name ? author.originalName : undefined,
    readingList: author.readingList,
    pending: author.pending?.map(entry => entry.title),
  }))
  return { texts: buildSearchIndex(works), references }
}

export function findReferences(references, filters) {
  const query = normaliseSearch(filters.query)
  if (!query || filters.collection === 'bookmark' || !['reading', 'all'].includes(filters.mode))
    return []
  const matches = []
  for (const author of references) {
    if (filters.author !== 'all' && filters.author !== author.id)
      continue
    const name = author.chineseName || author.name
    const byAuthor = [name, author.name, author.originalName].some(value => normaliseSearch(value) === query)
    for (const section of ['pending', 'readingList']) {
      const titles = author[section] || []
      const title = byAuthor ? undefined : titles.find(value => normaliseSearch(value) === query) || titles.find(value => query.length > 1 && normaliseSearch(value).includes(query))
      if (title || (byAuthor && titles.length))
        matches.push({ id: author.id, name, section, title, count: titles.length })
    }
  }
  const authors = matches.filter(match => !match.title)
  return authors.length ? authors : matches
}

export function catalogWindow(count, rowHeight, viewportHeight, scrollTop) {
  const buffer = 5
  const top = Math.max(0, Math.min(scrollTop, count * rowHeight - viewportHeight))
  const first = Math.max(0, Math.floor(top / rowHeight) - buffer)
  const end = Math.min(count, Math.ceil((top + viewportHeight) / rowHeight) + buffer)
  return { first, end }
}
