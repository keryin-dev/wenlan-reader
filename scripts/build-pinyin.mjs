import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pinyin } from 'pinyin-pro'
import { applyNoteReadings, hasLocalText } from '../src/lib/reading.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const worksPath = resolve(root, 'src/content/works')
const outputPath = resolve(root, 'src/content/pinyin.generated.json')
const names = (await readdir(worksPath)).filter(name => name.endsWith('.json')).sort()
const output = {}

for (const name of names) {
  const work = JSON.parse(await readFile(resolve(worksPath, name), 'utf8'))
  if (work.language !== 'zh' || !hasLocalText(work))
    continue
  output[work.id] = (work.lines || []).map((line, lineIndex) => {
    const text = typeof line === 'string' ? line : line.text
    const initial = pinyin(text, { type: 'array', toneType: 'symbol', nonZh: 'spaced' })
    return applyNoteReadings(text, work.notes || [], lineIndex, initial)
  })
}

await mkdir(resolve(root, 'src/content'), { recursive: true })
await writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`)
console.log(`Generated pinyin for ${Object.keys(output).length} Chinese works.`)
