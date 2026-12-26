import { CATALOG, type CatalogEntry } from '../src/mcp/catalog.js'

/**
 * Asks each remote server of the catalog to start, without any account. It needs the network, so it is
 * not a test and CI does not run it: "pnpm mcp:ping". It fails only when a server says that it is not
 * there or does not ask for an account as expected. One that does not answer now is only a warning.
 */
type Result = { mark: '✓' | '?' | '✗'; text: string }

async function ping({ account, server }: CatalogEntry): Promise<Result | null> {
  if (!('url' in server)) return null
  try {
    const response = await fetch(server.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'koder-ping', version: '1' } } }),
      signal: AbortSignal.timeout(20_000),
    })
    const { status } = response
    if (status === 401) return account ? { mark: '✓', text: 'asks for an account' } : { mark: '✗', text: 'asks for an account, and the catalog says that it does not' }
    if (response.ok && (await response.text()).includes('"serverInfo"')) return { mark: '✓', text: account ? 'starts without an account, and asks for it later' : 'starts' }
    if (status === 429 || status >= 500) return { mark: '?', text: `answers ${status} now` }
    return { mark: '✗', text: `answers ${status}, and not as an MCP server` }
  } catch {
    return { mark: '?', text: 'does not answer now' }
  }
}

const results = await Promise.all(CATALOG.map(async (entry) => ({ entry, result: await ping(entry) })))
for (const { entry, result } of results) if (result) console.log(`${result.mark} ${entry.id.padEnd(27)} ${result.text}`)
if (results.some(({ result }) => result?.mark === '✗')) process.exitCode = 1
