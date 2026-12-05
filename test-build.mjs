import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { unzipSync } from 'fflate'

const root = fileURLToPath(new URL('./', import.meta.url))
const manifest = JSON.parse(await readFile(resolve(root, 'plugin.json'), 'utf8'))
const codexMcp = JSON.parse(await readFile(resolve(root, 'mcp.json'), 'utf8'))
const codexServer = codexMcp.mcpServers.margin
assert.equal(codexServer.type, 'streamable-http')
assert.equal(codexServer.url, 'https://getmargin.si/api/mcp')
assert.equal(codexServer.extensions, undefined, 'root mcp.json must stay compatible with Codex CLI')
const files = unzipSync(await readFile(resolve(root, `margin-${manifest.version}.zip`)))
assert(files['plugin.json'] && files['mcp.json'] && files['assets/margin.png'] && files.LICENSE && files.NOTICE)
assert(!Object.keys(files).some(name => name === 'build.mjs' || name === 'test-build.mjs' || name.endsWith('.zip')))
assert(!Object.keys(files).some(name => name.startsWith('src/')))
assert(Object.keys(files).every(name => /^(?:plugin\.json|mcp\.json|README\.md|LICENSE|NOTICE|CONTEXTUAL-WRITING-LICENSE\.txt|assets\/margin\.png|skills\/[^/]+\/(?:SKILL\.md|references\/[a-z-]+\.md))$/.test(name)), 'archive contains an unexpected file')
const packaged = JSON.parse(Buffer.from(files['plugin.json']).toString())
const server = JSON.parse(Buffer.from(files['mcp.json']).toString()).mcpServers.margin
assert.equal(packaged.name, 'margin')
assert.equal(server.type, 'streamable-http')
assert.equal(server.url, 'https://getmargin.si/api/mcp')
const auth = server.extensions['com.openai'].auth
assert.equal(auth.type, 'mixed')
assert.deepEqual(auth.client, { mode: 'provided', clientId: 'openai-margin', tokenEndpointAuthMethod: 'none' })
assert.equal(auth.resource, server.url)
assert.deepEqual(auth.baseScopes, ['workspace.read', 'workspace.write'])
for (const name of ['get-started', 'application-writing', 'cv-review', 'workspace']) assert(files[`skills/${name}/SKILL.md`])
const runtimeTools = JSON.parse(await readFile(resolve(root, 'src/catalog.json'), 'utf8'))
const anonymous = runtimeTools.filter(tool => tool._meta.securitySchemes.some(scheme => scheme.type === 'noauth')).map(tool => tool.name).sort()
assert.deepEqual(anonymous, ['get_document_schema', 'read_writing_rules'])
for (const tool of runtimeTools.filter(tool => !anonymous.includes(tool.name))) assert(tool._meta.securitySchemes.some(scheme => scheme.type === 'oauth2'), `${tool.name} must require OAuth`)
console.log(`OK: portable remote Margin plugin ${manifest.version} contains ${Object.keys(files).length} files.`)
