import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { countText, normaliseCountry, readingMinutes, topicGroupsForWork } from '../src/lib/reading.js'
import { escapeHtml as e, readContent } from './content.mjs'

export function literaturePlugin() {
  const { works, authors } = readContent()
  const authorMap = new Map(authors.map(author => [author.id, author]))
  let pinyin = {}
  try {
    pinyin = JSON.parse(readFileSync('src/content/pinyin.generated.json', 'utf8'))
  }
  catch { /* First content build. */ }
  const index = works.map(work => ({
    ...Object.fromEntries(['id', 'title', 'originalTitle', 'authorId', 'form', 'subform', 'language', 'originalLanguage', 'era', 'yearLabel', 'topics', 'mood', 'mode', 'summary'].map(key => [key, work[key]])),
    country: normaliseCountry(work.country),
    topicGroups: topicGroupsForWork(work),
    authorName: authorMap.get(work.authorId)?.name || '',
    authorOriginalName: authorMap.get(work.authorId)?.originalName || '',
    authorCountry: normaliseCountry(authorMap.get(work.authorId)?.country),
    authorRegion: authorMap.get(work.authorId)?.region || '',
    authorEra: authorMap.get(work.authorId)?.era || '',
    preview: work.lines?.[0] || work.summary,
    minutes: readingMinutes(work),
    textCount: countText(work),
  }))
  const docs = works.map(work => ({ id: work.id, text: [...(work.lines || []), ...(work.translation || [])].join(' ') }))
  const indexPayload = { works: index, authors: authors.map(({ id, name, originalName, country, region, era, years, summary }) => ({ id, name, originalName, country: normaliseCountry(country), region, era, years, summary })) }
  const resources = new Map([
    ['search.json', JSON.stringify(docs)],
    ...works.map(work => [`works/${work.id}.json`, JSON.stringify({ ...work, pinyin: pinyin[work.id] || [], author: authorMap.get(work.authorId), minutes: readingMinutes(work), textCount: countText(work) })]),
    ...authors.map(author => [`authors/${author.id}.json`, JSON.stringify(author)]),
  ])
  return {
    name: 'wenlan-static-content',
    resolveId(id) {
      if (id === 'virtual:wenlan-index')
        return '\0wenlan-index'
    },
    load(id) {
      if (id === '\0wenlan-index')
        return `export const works=${JSON.stringify(indexPayload.works)}; export const authors=${JSON.stringify(indexPayload.authors)};`
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const key = decodeURIComponent((request.url || '').split('?')[0].replace(/^\/data\//, ''))
        if (!(request.url || '').startsWith('/data/') || !resources.has(key))
          return next()
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.end(resources.get(key))
      })
      server.watcher.add(resolve('src/content'))
      server.watcher.on('change', (path) => {
        if (/src\/content\/.+\.json$/.test(path))
          void server.restart()
      })
    },
    generateBundle() {
      for (const [name, source] of resources) this.emitFile({ type: 'asset', fileName: `data/${name}`, source })
    },
    writeBundle: {
      order: 'post',
      handler(options) {
        const outputDirectory = resolve(options.dir || 'dist')
        const template = readFileSync(resolve(outputDirectory, 'index.html'), 'utf8')
        for (const work of works) {
          const author = authorMap.get(work.authorId)
          const body = `<main class="static-reading"><a href="/">文澜选读 · 返回书房</a><article lang="${e(work.language)}"><h1>${e(work.title)}</h1><p>${e(author?.name)} · ${e(work.yearLabel)}</p><p>${e(work.summary)}</p>${work.mode === 'full' ? (work.lines || []).map(line => `<p>${e(line)}</p>`).join('') : ''}${work.mode === 'catalog' ? `<h2>${e(work.tocLabel || '目录')}</h2><ol>${(work.contents || []).map(entry => `<li>${e(typeof entry === 'string' ? entry : entry.label || entry.title)}</li>`).join('')}</ol>` : ''}${work.translation?.length ? `<details><summary>译文 · ${e(work.translationCredit)}</summary>${work.translation.map(line => `<p>${e(line)}</p>`).join('')}</details>` : ''}<h2>版本与来源</h2>${work.sources.map(source => `<p><a href="${e(source.url)}">${e(source.label)}</a></p>`).join('')}</article><noscript>启用 JavaScript 可使用拼音、注释和检索。</noscript></main>`
          const html = template.replace(/<title>.*?<\/title>/, `<title>${e(work.title)} · ${e(author?.name)} — 文澜选读</title>`).replace('<div id="app"></div>', `<div id="app">${body}</div>`)
          const workDirectory = resolve(outputDirectory, 'works', work.id)
          mkdirSync(workDirectory, { recursive: true })
          writeFileSync(resolve(workDirectory, 'index.html'), html)
        }
      },
    },
  }
}
