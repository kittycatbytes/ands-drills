import type { ServerResponse } from 'node:http'

export default function handler(_req: unknown, res: ServerResponse) {
  res.statusCode = 200
  res.setHeader('content-type', 'application/json')
  res.end(JSON.stringify({ ok: true }))
}
