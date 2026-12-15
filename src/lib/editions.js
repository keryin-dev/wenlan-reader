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

function chapterParagraphs(markup, standard) {
  const template = document.createElement('template')
  template.innerHTML = markup
  const content = template.content
  content.querySelectorAll('script, style, link, title, nav, svg, figure, iframe, .mw-editsection, .ws-noexport, .variant-tooltip, .licenseContainer, .licensetpl, .toc, .reference, .references, .reflist, .noprint, .ws-summary, #headerContainer, .ws-header, .ws-footer, [role="navigation"], [role="doc-noteref"]').forEach(node => node.remove())
  if (!standard)
    content.querySelectorAll('#navigationHeader, #navigationFooter, table, .navbox, .sistersitebox, .mw-empty-elt, .mw-collapsible').forEach(node => node.remove())
  for (const breakNode of content.querySelectorAll('br'))
    breakNode.replaceWith('\n')
  const blocks = content.querySelectorAll('h1, h2, h3, h4, h5, h6, p, dd, dt, li, td, th, pre, .center, .poem')
  const paragraphs = []
  for (const block of blocks) {
    if (block.querySelector('p, h1, h2, h3, h4, h5, h6, dd, dt, li, td, th, pre'))
      continue
    const text = block.textContent.replaceAll('\u200B', '').trim()
    if (!text || /^(?:回目录|回目錄|上一[章节回卷]|下一[章节回卷]|返回目录)(?:\s|$)/.test(text) || (!standard && /^(?:注释|校勘记|目录)$/.test(text)))
      continue
    paragraphs.push(text)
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
