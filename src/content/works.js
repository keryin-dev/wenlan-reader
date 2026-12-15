import { expandCatalog } from '../lib/catalog.js'

export async function loadCatalog() {
  const response = await fetch('/data/catalog.json')
  if (!response.ok)
    throw new Error('目录加载失败')
  return expandCatalog(await response.json())
}

export async function loadSearchIndex() {
  const response = await fetch('/data/search.json')
  if (!response.ok)
    throw new Error('正文索引加载失败')
  return response.json()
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
