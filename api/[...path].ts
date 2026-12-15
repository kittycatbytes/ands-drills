import type { IncomingMessage, ServerResponse } from 'node:http'
import { attachScoreboard, openDatabase } from '../server/scoreboard.ts'

type RequestWithQuery = IncomingMessage & { query?: { path?: string | string[] } }

let opening: Promise<ReturnType<typeof attachScoreboard>> | null = null

function scoreboard() {
  opening ??= (async () => {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('DATABASE_URL is not set')
    const db = await openDatabase(url)
    return attachScoreboard(db, {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  })().catch((error: unknown) => {
    opening = null
    throw error
  })
  return opening
}

function apiUrl(req: RequestWithQuery): string {
  const raw = req.url ?? '/'
  if (raw.startsWith('/api/')) return raw
  const query = raw.includes('?') ? raw.slice(raw.indexOf('?')) : ''
  const path = req.query?.path
  const suffix = Array.isArray(path) ? path.join('/') : (path ?? '')
  return `/api/${suffix}${query}`
}

export default async function handler(req: RequestWithQuery, res: ServerResponse) {
  req.url = apiUrl(req)
  try {
    const handle = await scoreboard()
    const handled = await handle(req, res)
    if (!handled) {
      res.statusCode = 404
      res.end('Not found')
    }
  } catch (error) {
    res.statusCode = 500
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Scoreboard failed' }))
  }
}
