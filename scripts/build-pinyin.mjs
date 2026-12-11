import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pinyin } from 'pinyin-pro'

const root = fileURLToPath(new URL('../', import.meta.url))
const worksPath = resolve(root, 'src/content/works')
const outputPath = resolve(root, 'src/content/pinyin.generated.json')
const names = (await readdir(worksPath)).filter(name => name.endsWith('.json')).sort()
const output = {}

for (const name of names) {
  const work = JSON.parse(await readFile(resolve(worksPath, name), 'utf8'))
  if (work.language !== 'zh')
    continue
  output[work.id] = (work.lines || []).map((line, lineIndex) => {
    const text = typeof line === 'string' ? line : line.text
    const initial = pinyin(text, { type: 'array', toneType: 'symbol', nonZh: 'consecutive' })
    for (const note of work.notes || []) {
      if (note.line < 0 || note.line >= (work.lines || []).length || !note.reading || note.line !== lineIndex)
        continue
      let start = -1
      for (let index = 0; index <= (note.occurrence || 0); index++) start = text.indexOf(note.quote, start + 1)
      if (start < 0)
        continue
      const startIndex = Array.from(text.slice(0, start)).length
      const syllables = /\p{Script=Han}/u.test(note.reading)
        ? pinyin(note.reading, { type: 'array', toneType: 'symbol', nonZh: 'consecutive' }).filter(item => /\p{Script=Han}/u.test(item[0] || ''))
        : note.reading.trim().split(/\s+/)
      syllables.forEach((syllable, offset) => {
        if (startIndex + offset < initial.length)
          initial[startIndex + offset] = syllable
      })
    }
    return initial
  })
}

await mkdir(resolve(root, 'src/content'), { recursive: true })
await writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`)
console.log(`Generated pinyin for ${Object.keys(output).length} Chinese works.`)
