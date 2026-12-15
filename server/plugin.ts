import { loadEnv, type Plugin } from 'vite'
import { attachScoreboard, openDatabase } from './scoreboard.ts'

export function scoreboardPlugin(): Plugin {
  let opening: Promise<ReturnType<typeof attachScoreboard>> | null = null
  function handle(mode: string) {
    opening ??= (async () => {
      const env = loadEnv(mode, process.cwd(), '')
      const db = await openDatabase(env.DATABASE_URL || process.env.DATABASE_URL, 'data/pglite')
      return attachScoreboard(db, {
        clientId: env.GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET,
      })
    })().catch((error: unknown) => {
      opening = null
      throw error
    })
    return opening
  }
  const apiMiddleware =
    (mode: string) =>
    async (
      req: import('node:http').IncomingMessage,
      res: import('node:http').ServerResponse,
      next: (err?: unknown) => void,
    ) => {
      if (!req.url?.startsWith('/api/')) return next()
      try {
        const scoreboard = await handle(mode)
        const handled = await scoreboard(req, res)
        if (!handled) next()
      } catch (error) {
        next(error)
      }
    }
  return {
    name: 'scoreboard',
    configureServer(server) {
      server.middlewares.use(apiMiddleware(server.config.mode))
    },
    configurePreviewServer(server) {
      server.middlewares.use(apiMiddleware(server.config.mode))
    },
  }
}
