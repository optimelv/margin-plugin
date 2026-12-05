import assert from 'node:assert/strict'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { zipSync } from 'fflate'

const root = fileURLToPath(new URL('./', import.meta.url))
const manifest = JSON.parse(await readFile(resolve(root, 'plugin.json'), 'utf8'))
const output = resolve(root, `margin-${manifest.version}.zip`)
const files = {}
const documents = ['plugin.json','README.md','LICENSE','NOTICE','CONTEXTUAL-WRITING-LICENSE.txt','assets/margin.png']
for (const name of documents) files[name] = await readFile(resolve(root,name))
// Codex CLI 0.169 only accepts url/headers in its native root mcp.json parser.
// The OpenAI submission ZIP retains the official mixed-auth declaration below.
const codexMcp = JSON.parse(await readFile(resolve(root, 'mcp.json'), 'utf8'))
const portalMcp = structuredClone(codexMcp)
const portalServer = portalMcp.mcpServers?.margin
assert(portalServer?.type === 'streamable-http' && typeof portalServer.url === 'string', 'root mcp.json must define the Margin streamable HTTP server')
assert.equal(portalServer.extensions, undefined, 'root mcp.json must remain Codex CLI-compatible')
portalServer.extensions = {
  'com.openai': {
    auth: {
      type: 'mixed',
      client: { mode: 'provided', clientId: 'openai-margin', tokenEndpointAuthMethod: 'none' },
      authorizationUrl: 'https://getmargin.si/api/plugin/authorize',
      tokenUrl: 'https://getmargin.si/api/plugin/token',
      resource: portalServer.url,
      baseScopes: ['workspace.read', 'workspace.write'],
    },
  },
}
files['mcp.json'] = Buffer.from(JSON.stringify(portalMcp, null, 2) + '\n')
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
assert.deepEqual(Object.keys(portalMcp).sort(), ['$schema', 'mcpServers'])
assert(files['assets/margin.png'])
assert(Object.keys(files).some(name => /^skills\/[^/]+\/SKILL\.md$/.test(name)))
assert(!Object.keys(files).some(name => /(^|\/)(\.env|workspace\.json)|\.pdf$/i.test(name)))
for (const [name, content] of Object.entries(files)) {
  if (/\.(?:md|json|txt)$/i.test(name)) assert(!/(?:\/Users\/[^/\s]+\/|margin_(?:plugin(?:_refresh)?|setup_)?[A-Za-z0-9_-]{43}\b|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----)/.test(Buffer.from(content).toString()), `credential or local path in ${name}`)
}
await writeFile(output, zipSync(files, { level: 8, mtime: new Date(2000, 0, 1) }), { mode: 0o644 })
console.log(output)
