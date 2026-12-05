import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { createMarginMcp } from './mcp.ts'

await createMarginMcp('https://getmargin.si', null).connect(new StdioServerTransport())
