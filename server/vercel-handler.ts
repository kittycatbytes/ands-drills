import type { IncomingMessage, ServerResponse } from 'node:http'
import { attachScoreboard, openDatabase } from './scoreboard.ts'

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

export async function handle(req: IncomingMessage, res: ServerResponse) {
  try {
    const scoreboardHandle = await scoreboard()
    const handled = await scoreboardHandle(req, res)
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
