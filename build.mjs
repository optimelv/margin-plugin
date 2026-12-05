import assert from 'node:assert/strict'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { zipSync } from 'fflate'

const root = fileURLToPath(new URL('./', import.meta.url))
const manifest = JSON.parse(await readFile(resolve(root, 'plugin.json'), 'utf8'))
const output = resolve(root, `margin-${manifest.version}.zip`)
const files = {}
const documents = ['plugin.json','mcp.json','README.md','LICENSE','NOTICE','CONTEXTUAL-WRITING-LICENSE.txt','assets/margin.png']
for (const name of documents) files[name] = await readFile(resolve(root,name))
async function collect(directory) {
  const entries = (await readdir(directory, { withFileTypes: true })).sort((a,b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)
  for (const entry of entries) {
    const full = resolve(directory, entry.name)
    if (entry.isDirectory()) await collect(full)
    else if (entry.isFile()) files[relative(root, full).split(sep).join('/')] = await readFile(full)
    else throw Error('Unsupported file in plugin skills: ' + entry.name)
  }
}
await collect(resolve(root,'skills'))
for (const name of Object.keys(files)) assert(/^(?:plugin\.json|mcp\.json|README\.md|LICENSE|NOTICE|CONTEXTUAL-WRITING-LICENSE\.txt|assets\/margin\.png|skills\/[^/]+\/(?:SKILL\.md|references\/[a-z-]+\.md))$/.test(name), `unexpected package file: ${name}`)
assert.deepEqual(Object.keys(JSON.parse(files['mcp.json'])).sort(), ['$schema', 'mcpServers'])
assert(files['assets/margin.png'])
assert(Object.keys(files).some(name => /^skills\/[^/]+\/SKILL\.md$/.test(name)))
assert(!Object.keys(files).some(name => /(^|\/)(\.env|workspace\.json)|\.pdf$/i.test(name)))
for (const [name, content] of Object.entries(files)) {
  if (/\.(?:md|json|txt)$/i.test(name)) assert(!/(?:\/Users\/[^/\s]+\/|margin_(?:plugin(?:_refresh)?|setup_)?[A-Za-z0-9_-]{43}\b|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----)/.test(Buffer.from(content).toString()), `credential or local path in ${name}`)
}
await writeFile(output, zipSync(files, { level: 8, mtime: new Date(2000, 0, 1) }), { mode: 0o644 })
console.log(output)
