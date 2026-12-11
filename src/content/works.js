import { authors, works } from 'virtual:wenlan-index'

export { authors, works }
export { formLabels, moodLabels } from '../lib/reading.js'
export const languageLabels = { zh: '中文', en: 'English' }

export const stats = {
  total: works.length,
  full: works.filter(work => work.mode === 'full').length,
  authors: authors.length,
}

export async function loadWork(id) {
  const response = await fetch(`/data/works/${encodeURIComponent(id)}.json`)
  if (!response.ok)
    throw new Error('作品加载失败，请重试。')
  return response.json()
}

export async function loadAuthor(id) {
  const response = await fetch(`/data/authors/${encodeURIComponent(id)}.json`)
  if (!response.ok)
    throw new Error('作者资料加载失败，请重试。')
  return response.json()
}
