import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'

export function readContent(root = process.cwd()) {
  const contentDir = resolve(root, 'src/content')
  const files = readdirSync(resolve(contentDir, 'works')).filter(file => file.endsWith('.json')).sort()
  const works = files.flatMap(file => JSON.parse(readFileSync(resolve(contentDir, 'works', file), 'utf8')))
  const authorsData = JSON.parse(readFileSync(resolve(contentDir, 'authors.json'), 'utf8'))
  const authors = Array.isArray(authorsData) ? authorsData : authorsData.authors
  return { works, authors }
}

export function escapeHtml(text = '') {
  return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]))
}
