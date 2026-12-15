import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { attachScoreboard, openDatabase } from '../server/scoreboard.ts'

const db = await openDatabase()
const handle = attachScoreboard(db, {})
await db.query(
  `insert into players (id, email) values ('sub', 'player@example.com')`,
)
await db.query(
  `insert into sessions (token, player_id, expires_at) values ('tok', 'sub', now() + interval '1 day')`,
)

const server = createServer((req, res) => {
  void handle(req, res)
})
await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
const address = server.address()
if (!address || typeof address === 'string') throw new Error('no port')
const base = `http://127.0.0.1:${address.port}`

async function call(path: string, method: string, body?: unknown) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { cookie: 'ands=tok', ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await response.text()
  return { status: response.status, body: text ? (JSON.parse(text) as Record<string, unknown>) : {} }
}

const first = await call('/api/me/players', 'POST', { name: 'Ada', icon: 'smile-yellow' })
assert.equal(first.status, 200)
const firstPlayer = first.body.player as { id: string; displayName: string }
assert.equal(firstPlayer.displayName, 'Ada')
assert.equal((first.body.roster as unknown[]).length, 1)

const renamed = await call('/api/me/name', 'POST', { name: 'Ada Two', icon: 'smile-green' })
assert.equal(renamed.status, 400)

const icon = await call('/api/me/name', 'POST', { name: 'Ada', icon: 'smile-green' })
assert.equal(icon.status, 200)
assert.equal((icon.body.player as { icon: string }).icon, 'smile-green')

for (const name of ['Bea', 'Cy', 'Dee']) {
  const created = await call('/api/me/players', 'POST', { name, icon: 'panda' })
  assert.equal(created.status, 200, name)
}
const fifth = await call('/api/me/players', 'POST', { name: 'Eve', icon: 'panda' })
assert.equal(fifth.status, 400)

const mine = await call('/api/me', 'GET')
const roster = mine.body.roster as { id: string; displayName: string }[]
assert.equal(roster.length, 4)
const active = mine.body.player as { id: string; displayName: string }
assert.equal(active.displayName, 'Dee')

const removed = await call('/api/me/players', 'DELETE', { id: active.id })
assert.equal(removed.status, 200)
assert.equal((removed.body.roster as unknown[]).length, 3)
assert.notEqual((removed.body.player as { id: string }).id, active.id)

const ada = roster.find((entry) => entry.displayName === 'Ada')
const switched = await call('/api/me/active', 'POST', { id: ada?.id })
assert.equal(switched.status, 200)
assert.equal((switched.body.player as { displayName: string }).displayName, 'Ada')

const duplicate = await call('/api/me/players', 'POST', { name: 'Bea', icon: 'rockii' })
assert.equal(duplicate.status, 409)

server.close()
console.log('player accounts pass')
