import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildCatalog, buildSearchData } from '../src/lib/catalog.js'
import { copyrightNotice, countText, guideSections, hasLocalText, mergedWorkIds, readingMinutes, readingNotice, sourceHeading, sourceLabel } from '../src/lib/reading.js'
import { escapeHtml as e, readContent } from './content.mjs'

function staticReading(work, author) {
  const paragraphs = lines => lines.map(line => `<p>${e(line)}</p>`).join('')
  const isFull = hasLocalText(work)
  const title = work.chineseTitle ? `《${e(work.chineseTitle)}》` : ''
  const overview = work.mode === 'full'
    ? `<p>${title}${e(work.summary)}</p>`
    : `${title}<dl>${guideSections(work).map(section => `<dt>${e(section.title)}</dt><dd>${e(section.text)}</dd>`).join('')}</dl>`
  const guide = work.contents?.length
    ? `<h2>${e(work.tocLabel)}</h2><ol>${work.contents.map(entry => `<li>${e(typeof entry === 'string' ? entry : entry.label || entry.title)}</li>`).join('')}</ol>`
    : ''
  const notice = [work.edition?.chapters && work.edition.scope, readingNotice(work), copyrightNotice(work)].filter(Boolean)
  const body = paragraphs(notice) + (isFull ? paragraphs(work.lines) : '') + guide
  const translation = work.translation?.length
    ? `<details lang="zh-CN"><summary>译文 · ${e(work.translationCredit)}</summary>${paragraphs(work.translation)}</details>`
    : ''
  const edition = work.englishTranslator ? `<p>英译：${e(work.englishTranslator)} · ${e(work.englishEdition)}</p>` : ''
  const sources = work.sources.map((source) => {
    return `<p><a href="${e(source.url)}">${work.mode === 'full' ? '' : `${sourceLabel(source, work)} · `}${e(source.label)}</a></p>`
  }).join('')
  return `<main class="static-reading"><a href="/">文澜选读 · 返回书房</a><article lang="${e(work.language)}"><h1>${e(work.title)}</h1><p>${e(author.name)} · ${e(work.yearLabel || work.era)}</p><div lang="zh-CN">${overview}</div>${body}${translation}<details><summary>${work.mode === 'full' ? '来源与版本' : sourceHeading(work)}</summary>${edition}${sources}</details><details lang="zh-CN"><summary>版权与使用说明</summary><p>本站仅供学习交流使用。原作、译文与录音的权利归各自权利人所有，转载前请核对授权。</p><p>${e(work.rights.text)}</p></details></article><noscript>启用 JavaScript 可使用分章阅读、拼音、注释和检索。</noscript></main>`
}

export function literaturePlugin() {
  const { works, authors } = readContent()
  const { home, daily } = JSON.parse(readFileSync('src/content/featured.json', 'utf8'))
  const authorMap = new Map(authors.map(author => [author.id, author]))
  let pinyin = {}
  try {
    pinyin = JSON.parse(readFileSync('src/content/pinyin.generated.json', 'utf8'))
  }
  catch { /* First content build. */ }
  function workData(work) {
    const { id, name, country, region, era, years, summary } = authorMap.get(work.authorId)
    const author = { id, name, country, region, era, years, summary }
    return JSON.stringify({ ...work, pinyin: pinyin[work.id] || [], author, minutes: readingMinutes(work), textCount: countText(work) })
  }
  const resources = new Map([
    ['catalog.json', JSON.stringify(buildCatalog(works, authors, daily))],
    ['search.json', JSON.stringify(buildSearchData(works, authors))],
    ...works.map(work => [`works/${work.id}.json`, workData(work)]),
    ...authors.map(author => [`authors/${author.id}.json`, JSON.stringify(author)]),
  ])
  function withInitialWork(html, id) {
    const data = resources.get(`works/${id}.json`) || resources.get(`works/${home}.json`)
    return html.replace('</body>', () => `<script type="application/json" id="initial-work">${data.replaceAll('<', '\\u003c')}</script>\n  </body>`)
  }
  return {
    name: 'wenlan-static-content',
    transformIndexHtml(html, context) {
      if (context.server)
        return withInitialWork(html, context.originalUrl?.match(/^\/works\/([^/?]+)/)?.[1])
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const oldId = request.url?.match(/^\/works\/([^/?]+)(?:\/index\.html|\/)?(?:\?|$)/)?.[1]
        if (mergedWorkIds.has(oldId)) {
          response.writeHead(301, { Location: `/works/${mergedWorkIds.get(oldId)}/` })
          response.end()
          return
        }
        const key = decodeURIComponent((request.url || '').split('?')[0].replace(/^\/data\//, ''))
        if (!(request.url || '').startsWith('/data/') || !resources.has(key))
          return next()
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.end(resources.get(key))
      })
      server.watcher.add(resolve('src/content'))
      server.watcher.on('all', (event, path) => {
        if (['change', 'add', 'unlink'].includes(event) && /src\/content\/.+\.json$/.test(path))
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
        writeFileSync(resolve(outputDirectory, 'index.html'), withInitialWork(template, home))
        for (const [oldId, id] of mergedWorkIds) {
          const directory = resolve(outputDirectory, 'works', oldId)
          mkdirSync(directory, { recursive: true })
          const target = `/works/${id}/`
          writeFileSync(resolve(directory, 'index.html'), `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${target}"><a href="${target}">继续阅读</a>`)
        }
        for (const work of works) {
          const author = authorMap.get(work.authorId)
          const html = template.replace(/<title>.*?<\/title>/, () => `<title>${e(work.title)} · ${e(author.name)} — 文澜选读</title>`)
            .replace('<div id="app"></div>', () => `<div id="app">${staticReading(work, author)}</div>`)
          const workDirectory = resolve(outputDirectory, 'works', work.id)
          mkdirSync(workDirectory, { recursive: true })
          writeFileSync(resolve(workDirectory, 'index.html'), withInitialWork(html, work.id))
        }
      },
    },
  }
}
