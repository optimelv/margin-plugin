import assert from 'node:assert/strict'
import { test } from 'node:test'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { createMarginMcp, asText } from '../src/mcp.ts'

async function connect(principal, run, body) {
  const [left, right] = InMemoryTransport.createLinkedPair()
  const server = createMarginMcp('https://getmargin.si',principal,run)
  const client = new Client({name:'margin-test',version:'1'})
  try { await server.connect(right); await client.connect(left); await body(client) }
  finally { await client.close(); await server.close() }
}
test('the offline edition reads the actual rubric and never requests a login', async () => {
  await connect(null,undefined,async client => {
    const {tools} = await client.listTools()
    assert.deepEqual(tools.map(t=>t.name).sort(), ['get_document_schema','read_writing_rules'])
    for (const topic of [undefined, 'cv', 'letter', 'layout', 'evidence', 'language', 'review']) {
      const review = await client.callTool({name:'read_writing_rules',arguments:topic ? {topic} : {}})
      const serialized = review.content[0].text
      assert.match(serialized,/^\{"policy":/)
      const result = JSON.parse(serialized)
      assert.match(result.policy,/never fabricate numbers, metrics, outcomes, ownership, dates/i)
      assert.match(result.policy,/originalOnly.*only be opened or downloaded unchanged/i)
      assert.match(result.policy,/never extract.*merge.*OCR.*hand it to another tool/i)
      assert.match(result.policy,/Exporting prepares a file but does not submit/i)
      assert.match(result.policy,/user confirms sending.*employer receipt is not required/i)
      if (topic === 'review') {
        assert.ok(Object.keys(result.rubric).length)
        assert.match(result.guidance['evidence-and-preservation.md'],/evidence/i)
      }
    }
    assert.equal((await client.callTool({name:'list_workspace',arguments:{}})).isError,true)
    assert.equal((await client.callTool({name:'read_writing_rules',arguments:{topic:'wrong'}})).isError,true)
  })
})
test('the remote edition requests account access only for workspace operations', async () => {
  const run = async (name, _args, actor) => asText({name,owner: actor.uid})
  await connect(null,run,async client => {
    assert.equal((await client.listTools()).tools.length,14)
    const privateResult = await client.callTool({name:'list_workspace',arguments:{}})
    assert.match(privateResult._meta['mcp/www_authenticate'][0], /workspace.read/)
    assert.equal((await client.callTool({name:'get_document_schema',arguments:{}})).isError,undefined)
  })
  await connect({uid:'fictional',scopes:['workspace.read']},run,async client => {
    assert.equal(JSON.parse((await client.callTool({name:'list_workspace',arguments:{}})).content[0].text).owner,'fictional')
    const result = await client.callTool({name:'propose_changes',arguments:{versionId:'v',baseRevision:0,author:'Example',changes:[{path:'profile.city',before:'A',after:'B',reason:'User correction'}]}})
    assert.equal(result.isError,true)
    assert.match(result._meta['mcp/www_authenticate'][0],/insufficient_scope/)
  })
})
