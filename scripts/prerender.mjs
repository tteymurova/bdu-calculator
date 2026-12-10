import { readFile, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const index = new URL('../dist/index.html', import.meta.url)
const template = await readFile(index, 'utf8')
const placeholder = '<div id="root"></div>'

if (!template.includes(placeholder)) {
  throw new Error('The production HTML is missing the calculator root.')
}

const markup = render()
await writeFile(index, template.replace(placeholder, () => `<div id="root">${markup}</div>`))
console.log('Pre-rendered / into dist/index.html')
