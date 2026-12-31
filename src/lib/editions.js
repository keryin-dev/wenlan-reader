import { hasChapterEdition } from './reading.js'

export function chapterLabel(edition, index) {
  const chapter = edition.chapters[index]
  if (index === 0 && edition.opening)
    return edition.opening
  if (edition.type === 'wikisource') {
    const name = chapter.split('/').at(-1)
    if (/^\d+$/.test(name))
      return `第 ${name} 章`
    return name.replace(/^(第|卷)0+(?=\d)/, '$1')
  }
  return chapter.replace(/-(?=\d)/, ' ').replace(/(\d)-(?=\d)/g, '$1.').replaceAll('-', ' ').replace(/^./, first => first.toUpperCase())
}

export function chapterUrl(work, index) {
  if (!hasChapterEdition(work) || !Number.isInteger(index))
    return null
  const { type, repo, chapters } = work.edition
  const chapter = chapters?.[index]
  if (!chapter)
    return null
  if (type === 'standard') {
    if (!/^[\w-]+$/.test(repo || '') || !/^[\w-]+$/.test(chapter))
      return null
    return `https://raw.githubusercontent.com/standardebooks/${repo}/master/src/epub/text/${chapter}.xhtml`
  }
  const params = new URLSearchParams({ origin: '*', action: 'parse', prop: 'text', format: 'json', formatversion: '2', redirects: '1', page: chapter })
  if (work.language === 'ja')
    return `https://ja.wikisource.org/w/api.php?${params}`
  params.set('variant', 'zh-hans')
  return `https://zh.wikisource.org/w/api.php?${params}`
}

function prepareWikisource(content) {
  content.querySelectorAll('#navigationHeader, #navigationFooter, table:not(.wikitable), .navbox, .sistersitebox, .mw-empty-elt, .mw-collapsible').forEach(node => node.remove())
  // Transcluded pages can leave bare paragraphs between block elements.
  for (const page of content.querySelectorAll('.prp-pages-output')) {
    for (const node of [...page.childNodes]) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        const paragraph = document.createElement('p')
        node.replaceWith(paragraph)
        paragraph.append(node)
      }
    }
  }
  // Keep an introductory line before a nested list without repeating its items.
  for (const list of content.querySelectorAll('dd > dl:last-child'))
    list.parentNode.after(list)
}

const blockSelector = 'h1, h2, h3, h4, h5, h6, p, dd, dt, li, tr, caption, pre, .center, .poem, .ws-poem, .wst-juben-stage, .prp-pages-output > div:not([class]), blockquote > cite, footer > cite, footer > b'
const wikiNavigation = /^(?:(?:原著第[一二三四五六七八九十百]+回|(?:高续)?[上下]一[章节回卷篇本]|回目录|回目錄|返回目录)\s*)+$/

function blockText(block) {
  if (block.localName === 'tr') {
    const cells = Array.from(block.cells, cell => cell.textContent.trim())
    return cells.some(Boolean) ? cells.join(' | ') : ''
  }
  if (block.closest('tr') || block.querySelector(blockSelector))
    return ''
  return block.textContent
}

function chapterParagraphs(markup, standard) {
  const template = document.createElement('template')
  template.innerHTML = markup
  const content = template.content
  content.querySelectorAll('script, style, link, title, nav, svg, figure, iframe, .mw-editsection, .ws-noexport, .variant-tooltip, .licenseContainer, .licensetpl, .toc, .reference, .references, .reflist, .noprint, .ws-summary, #headerContainer, .ws-header, .ws-footer, [role="navigation"], [role="doc-noteref"]').forEach(node => node.remove())
  if (standard)
    content.querySelectorAll('a[epub\\:type~="noteref"]').forEach(node => node.remove())
  else
    prepareWikisource(content)
  for (const breakNode of content.querySelectorAll('br'))
    breakNode.replaceWith('\n')
  const paragraphs = []
  for (const block of content.querySelectorAll(blockSelector)) {
    const text = blockText(block).replaceAll('\u200B', '').trim()
    if (!text)
      continue
    if (!standard && (wikiNavigation.test(text) || /^(?:注释|注疏|校勘记|目录)$/.test(text)))
      continue
    paragraphs.push(standard ? text.replace(/[ \t]*\n[ \t\n]*/g, '\n') : text)
  }
  if (!paragraphs.length)
    throw new Error('章节中未找到正文')
  return paragraphs
}

export async function loadChapter(work, index, signal) {
  const url = chapterUrl(work, index)
  if (!url)
    throw new Error('章节信息不完整')
  const response = await fetch(url, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!response.ok)
    throw new Error('章节来源暂时不可用')
  const standard = work.edition.type === 'standard'
  const markup = standard ? await response.text() : (await response.json()).parse?.text
  if (!markup || (standard && !markup.includes('http://www.w3.org/1999/xhtml')))
    throw new Error('无法识别章节内容')
  return chapterParagraphs(markup, standard)
}
