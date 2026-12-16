import { randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { Pool } from 'pg'
import { benchPlayers, isPlayerIcon } from '../src/play/player-icons.ts'
import { boardWindow } from '../src/play/ranks.ts'

export type CareerRow = {
  id: string
  account_id: string | null
  email: string
  display_name: string | null
  icon: string | null
  score: number
  rounds_played: number
  first_correct: number | null
  first_total: number | null
}

type Db = {
  query<T>(sql: string, params?: unknown[]): Promise<T[]>
}

async function seedBench(db: Db) {
  for (const bench of benchPlayers) {
    await db.query(
      `insert into players (id, email, display_name, icon, score, rounds_played, first_correct, first_total)
       values ($1, $2, $3, $4, $5, $6, $7, $8)
       on conflict (id) do update set
         rounds_played = excluded.rounds_played,
         first_correct = excluded.first_correct,
         first_total = excluded.first_total`,
      [
        `bench-${bench.icon}-${bench.score}`,
        `${bench.score}@bench.invalid`,
        bench.name,
        bench.icon,
        bench.score,
        bench.roundsPlayed,
        bench.firstCorrect,
        bench.firstTotal,
      ],
    )
  }
}

const SCHEMA = `
create table if not exists players (
  id text primary key,
  email text not null,
  display_name text,
  score integer not null default 0,
  rounds_played integer not null default 0,
  first_correct integer,
  first_total integer,
  created_at timestamptz not null default now()
);
create unique index if not exists players_name_lower on players (lower(display_name));
alter table players add column if not exists icon text;
alter table players add column if not exists account_id text;
create table if not exists accounts (
  id text primary key,
  email text not null,
  active_player_id text
);
create table if not exists sessions (
  token text primary key,
  player_id text not null references players(id),
  expires_at timestamptz not null
);
`

export async function openDatabase(url?: string, dir?: string): Promise<Db> {
  if (url) {
    const pool = new Pool({ connectionString: url })
    await pool.query(SCHEMA)
    return {
      async query<T>(sql: string, params: unknown[] = []) {
        const result = await pool.query(sql, params)
        return result.rows as T[]
      },
    }
  }
  if (dir && dir !== 'memory://') mkdirSync(dir, { recursive: true })
  const { PGlite } = await import('@electric-sql/pglite')
  const db = new PGlite(dir ?? 'memory://')
  await db.waitReady
  await db.exec(SCHEMA)
  return {
    async query<T>(sql: string, params: unknown[] = []) {
      const result = await db.query<T>(sql, params)
      return result.rows
    },
  }
}

function cleanName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const name = raw.trim().replace(/\s+/g, ' ')
  if (name.length < 2 || name.length > 16) return null
  if (!/^[\p{L}\p{N} ._-]+$/u.test(name)) return null
  return name
}

function careerFrom(row: CareerRow) {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    icon: isPlayerIcon(row.icon) ? row.icon : null,
    score: Number(row.score) || 0,
    roundsPlayed: Number(row.rounds_played) || 0,
    firstCorrect: row.first_correct == null ? null : Number(row.first_correct),
    firstTotal: row.first_total == null ? null : Number(row.first_total),
  }
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function cookieValue(req: IncomingMessage, name: string): string | null {
  const header = req.headers.cookie ?? ''
  const match = header.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

function hostOf(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-host']
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded
  return (value || req.headers.host || '127.0.0.1:5173').split(',')[0].trim()
}

function cookie(req: IncomingMessage, name: string, value: string, maxAge: number): string {
  const host = hostOf(req)
  const secure = !(host.startsWith('127.0.0.1') || host.startsWith('localhost'))
  return `${name}=${encodeURIComponent(value)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json')
  res.end(JSON.stringify(body))
}

export function attachScoreboard(db: Db, env: { clientId?: string; clientSecret?: string }) {
  async function playerFor(req: IncomingMessage): Promise<CareerRow | null> {
    const token = cookieValue(req, 'ands')
    if (!token) return null
    const rows = await db.query<CareerRow>(
      `select p.id, p.account_id, p.email, p.display_name, p.icon, p.score, p.rounds_played, p.first_correct, p.first_total
       from sessions s join players p on p.id = s.player_id
       where s.token = $1 and s.expires_at > now()`,
      [token],
    )
    const row = rows[0]
    if (!row) return null
    const accountId = row.account_id || row.id
    if (!row.account_id) {
      await db.query(`update players set account_id = $2 where id = $1`, [row.id, accountId])
      row.account_id = accountId
    }
    await db.query(
      `insert into accounts (id, email, active_player_id) values ($1, $2, $3)
       on conflict (id) do update set email = excluded.email, active_player_id = excluded.active_player_id`,
      [accountId, row.email, row.id],
    )
    return row
  }

  async function namedPlayers(accountId: string): Promise<CareerRow[]> {
    return db.query<CareerRow>(
      `select id, account_id, email, display_name, icon, score, rounds_played, first_correct, first_total
       from players
       where account_id = $1 and display_name is not null
       order by created_at asc, display_name asc`,
      [accountId],
    )
  }

  function rosterFrom(rows: CareerRow[]) {
    return rows.map((row) => ({
      id: row.id,
      displayName: row.display_name,
      icon: isPlayerIcon(row.icon) ? row.icon : 'smile-yellow',
      score: Number(row.score) || 0,
      roundsPlayed: Number(row.rounds_played) || 0,
      firstCorrect: row.first_correct == null ? null : Number(row.first_correct),
      firstTotal: row.first_total == null ? null : Number(row.first_total),
    }))
  }

  async function readPlayer(id: string): Promise<CareerRow | null> {
    const rows = await db.query<CareerRow>(
      `select id, account_id, email, display_name, icon, score, rounds_played, first_correct, first_total
       from players where id = $1`,
      [id],
    )
    return rows[0] ?? null
  }

  async function adoptPlayer(req: IncomingMessage, accountId: string, playerId: string) {
    const token = cookieValue(req, 'ands')
    await db.query(`update accounts set active_player_id = $2 where id = $1`, [accountId, playerId])
    if (token) await db.query(`update sessions set player_id = $2 where token = $1`, [token, playerId])
  }

  return async function handle(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (!url.pathname.startsWith('/api/')) return false

    try {
      if (url.pathname === '/api/auth/status' && req.method === 'GET') {
        send(res, 200, { google: Boolean(env.clientId && env.clientSecret) })
        return true
      }

      if (url.pathname === '/api/auth/google' && req.method === 'GET') {
        if (!env.clientId || !env.clientSecret) {
          send(res, 503, { error: 'Google sign-in is not configured.' })
          return true
        }
        const state = randomBytes(16).toString('hex')
        const redirect = new URL('/api/auth/google/callback', originOf(req))
        const auth = new URL('https://accounts.google.com/o/oauth2/v2/auth')
        auth.searchParams.set('client_id', env.clientId)
        auth.searchParams.set('redirect_uri', redirect.toString())
        auth.searchParams.set('response_type', 'code')
        auth.searchParams.set('scope', 'openid email profile')
        auth.searchParams.set('state', state)
        auth.searchParams.set('prompt', 'select_account')
        res.statusCode = 302
        res.setHeader('set-cookie', cookie(req, 'ands_state', state, 600))
        res.setHeader('location', auth.toString())
        res.end()
        return true
      }

      if (url.pathname === '/api/auth/google/callback' && req.method === 'GET') {
        const state = url.searchParams.get('state') ?? ''
        const savedState = cookieValue(req, 'ands_state')
        const code = url.searchParams.get('code')
        if (!env.clientId || !env.clientSecret || !code || !savedState || savedState !== state) {
          res.statusCode = 302
          res.setHeader('location', '/?auth=failed')
          res.end()
          return true
        }
        const redirect = new URL('/api/auth/google/callback', originOf(req))
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'content-type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code,
            client_id: env.clientId,
            client_secret: env.clientSecret,
            redirect_uri: redirect.toString(),
            grant_type: 'authorization_code',
          }),
        })
        const token = (await tokenRes.json()) as { access_token?: string }
        const infoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { authorization: `Bearer ${token.access_token ?? ''}` },
        })
        const info = (await infoRes.json()) as { sub?: string; email?: string }
        if (!info.sub || !info.email) {
          res.statusCode = 302
          res.setHeader('location', '/?auth=failed')
          res.end()
          return true
        }
        await db.query(
          `insert into players (id, email, account_id) values ($1, $2, $1)
           on conflict (id) do update set email = excluded.email, account_id = coalesce(players.account_id, excluded.account_id)`,
          [info.sub, info.email],
        )
        await db.query(
          `insert into accounts (id, email) values ($1, $2)
           on conflict (id) do update set email = excluded.email`,
          [info.sub, info.email],
        )
        const named = await db.query<{ id: string }>(
          `select id from players where account_id = $1 and display_name is not null order by created_at asc`,
          [info.sub],
        )
        const accounts = await db.query<{ active_player_id: string | null }>(
          `select active_player_id from accounts where id = $1`,
          [info.sub],
        )
        const preferred = accounts[0]?.active_player_id
        const active = named.some((row) => row.id === preferred) ? preferred! : (named[0]?.id ?? info.sub)
        await db.query(`update accounts set active_player_id = $2 where id = $1`, [info.sub, active])
        const session = randomBytes(32).toString('hex')
        await db.query(
          `insert into sessions (token, player_id, expires_at) values ($1, $2, now() + interval '30 days')`,
          [session, active],
        )
        res.statusCode = 302
        res.setHeader('set-cookie', [cookie(req, 'ands', session, 60 * 60 * 24 * 30), cookie(req, 'ands_state', '', 0)])
        res.setHeader('location', '/')
        res.end()
        return true
      }

      if (url.pathname === '/api/auth/logout' && req.method === 'POST') {
        const token = cookieValue(req, 'ands')
        if (token) await db.query(`delete from sessions where token = $1`, [token])
        res.setHeader('set-cookie', cookie(req, 'ands', '', 0))
        send(res, 200, { ok: true })
        return true
      }

      if (url.pathname === '/api/me' && req.method === 'GET') {
        const player = await playerFor(req)
        const roster = player ? rosterFrom(await namedPlayers(player.account_id || player.id)) : []
        send(res, 200, { player: player ? careerFrom(player) : null, roster })
        return true
      }

      if (url.pathname === '/api/me/name' && req.method === 'POST') {
        const player = await playerFor(req)
        if (!player) {
          send(res, 401, { error: 'Sign in with Google first.' })
          return true
        }
        const body = JSON.parse(await readBody(req)) as { name?: unknown; icon?: unknown }
        const name = cleanName(body.name)
        const icon = isPlayerIcon(body.icon) ? body.icon : 'smile-yellow'
        if (!name) {
          send(res, 400, { error: 'Use 2 to 16 letters, numbers, spaces, or . _ -' })
          return true
        }
        if (!player.display_name || player.display_name !== name) {
          send(res, 400, { error: 'Player names cannot be changed.' })
          return true
        }
        const rows = await db.query<CareerRow>(
          `update players set icon = $2 where id = $1
           returning id, account_id, email, display_name, icon, score, rounds_played, first_correct, first_total`,
          [player.id, icon],
        )
        send(res, 200, { player: careerFrom(rows[0]!) })
        return true
      }

      if (url.pathname === '/api/me/players' && req.method === 'POST') {
        const player = await playerFor(req)
        if (!player) {
          send(res, 401, { error: 'Sign in with Google first.' })
          return true
        }
        const accountId = player.account_id || player.id
        const body = JSON.parse(await readBody(req)) as { name?: unknown; icon?: unknown }
        const name = cleanName(body.name)
        const icon = isPlayerIcon(body.icon) ? body.icon : 'smile-yellow'
        if (!name) {
          send(res, 400, { error: 'Use 2 to 16 letters, numbers, spaces, or . _ -' })
          return true
        }
        const existing = await namedPlayers(accountId)
        if (existing.length >= 4) {
          send(res, 400, { error: 'You can have up to 4 players.' })
          return true
        }
        try {
          let id = player.id
          if (player.display_name) {
            id = randomBytes(16).toString('hex')
            await db.query(
              `insert into players (id, email, account_id, display_name, icon) values ($1, $2, $3, $4, $5)`,
              [id, player.email, accountId, name, icon],
            )
          } else {
            await db.query(
              `update players set display_name = $2, icon = $3, account_id = $4 where id = $1`,
              [player.id, name, icon, accountId],
            )
          }
          await adoptPlayer(req, accountId, id)
          const current = await readPlayer(id)
          send(res, 200, { player: careerFrom(current!), roster: rosterFrom(await namedPlayers(accountId)) })
        } catch {
          send(res, 409, { error: 'That name is already on the board.' })
        }
        return true
      }

      if (url.pathname === '/api/me/players' && req.method === 'DELETE') {
        const player = await playerFor(req)
        if (!player) {
          send(res, 401, { error: 'Sign in with Google first.' })
          return true
        }
        const accountId = player.account_id || player.id
        const body = JSON.parse(await readBody(req)) as { id?: unknown }
        const target = typeof body.id === 'string' ? body.id : ''
        const existing = await namedPlayers(accountId)
        if (existing.length < 2) {
          send(res, 400, { error: 'Keep at least one player.' })
          return true
        }
        if (!existing.some((row) => row.id === target)) {
          send(res, 404, { error: 'That player is not on this account.' })
          return true
        }
        const next = existing.find((row) => row.id !== target)!
        await db.query(`update sessions set player_id = $2 where player_id = $1`, [target, next.id])
        if (target === accountId) {
          await db.query(
            `update players set display_name = null, icon = null, score = 0, rounds_played = 0, first_correct = null, first_total = null
             where id = $1`,
            [target],
          )
        } else {
          await db.query(`delete from players where id = $1`, [target])
        }
        await adoptPlayer(req, accountId, player.id === target ? next.id : player.id)
        const currentId = player.id === target ? next.id : player.id
        const current = await readPlayer(currentId)
        send(res, 200, { player: careerFrom(current!), roster: rosterFrom(await namedPlayers(accountId)) })
        return true
      }

      if (url.pathname === '/api/me/active' && req.method === 'POST') {
        const player = await playerFor(req)
        if (!player) {
          send(res, 401, { error: 'Sign in with Google first.' })
          return true
        }
        const accountId = player.account_id || player.id
        const body = JSON.parse(await readBody(req)) as { id?: unknown }
        const target = typeof body.id === 'string' ? body.id : ''
        const existing = await namedPlayers(accountId)
        if (!existing.some((row) => row.id === target)) {
          send(res, 404, { error: 'That player is not on this account.' })
          return true
        }
        await adoptPlayer(req, accountId, target)
        const current = await readPlayer(target)
        send(res, 200, { player: careerFrom(current!), roster: rosterFrom(existing) })
        return true
      }

      if (url.pathname === '/api/me/score' && req.method === 'POST') {
        const player = await playerFor(req)
        if (!player?.display_name) {
          send(res, 401, { error: 'Pick a name after signing in before a score is saved.' })
          return true
        }
        const body = JSON.parse(await readBody(req)) as {
          score?: unknown
          roundsPlayed?: unknown
          firstCorrect?: unknown
          firstTotal?: unknown
        }
        const score = Math.max(0, Math.floor(Number(body.score) || 0))
        const rounds = Math.max(0, Math.floor(Number(body.roundsPlayed) || 0))
        const roundDelta = Math.max(0, rounds - player.rounds_played)
        const cap = player.score + Math.max(roundDelta, 1) * 3000
        const stored = Math.min(Math.max(player.score, score), cap)
        const firstCorrect = body.firstCorrect == null ? null : Math.max(0, Math.floor(Number(body.firstCorrect)))
        const firstTotal = body.firstTotal == null ? null : Math.max(0, Math.floor(Number(body.firstTotal)))
        const rows = await db.query<CareerRow>(
          `update players set
             score = greatest(score, $2),
             rounds_played = greatest(rounds_played, $3),
             first_correct = coalesce(first_correct, $4),
             first_total = coalesce(first_total, $5)
           where id = $1
           returning id, account_id, email, display_name, icon, score, rounds_played, first_correct, first_total`,
          [player.id, stored, rounds, firstCorrect, firstTotal],
        )
        send(res, 200, { player: careerFrom(rows[0]!) })
        return true
      }

      if (url.pathname === '/api/rival' && req.method === 'GET') {
        await seedBench(db)
        const score = Math.max(0, Math.floor(Number(url.searchParams.get('score') ?? 0)))
        const rows = await db.query<{ display_name: string; icon: string | null; score: number }>(
          `select display_name, icon, score
           from players
           where display_name is not null and score > $1
           order by score asc, display_name asc
           limit 1`,
          [score],
        )
        const row = rows[0]
        if (!row) {
          send(res, 200, { rival: null })
          return true
        }
        const rivalScore = Number(row.score) || 0
        send(res, 200, {
          rival: {
            name: row.display_name,
            icon: isPlayerIcon(row.icon) ? row.icon : 'smile-yellow',
            score: rivalScore,
            gap: rivalScore - score,
          },
        })
        return true
      }

      if (url.pathname === '/api/leaderboard' && req.method === 'GET') {
        await seedBench(db)
        const counts = await db.query<{ total: number }>(
          `select count(*)::int as total from players where display_name is not null`,
        )
        const total = Number(counts[0]?.total ?? 0)
        const window = boardWindow(total, Number(url.searchParams.get('page') ?? 0))
        const rows = await db.query<{
          display_name: string
          icon: string | null
          score: number
          rounds_played: number
          first_correct: number | null
          first_total: number | null
        }>(
          `select display_name, icon, score, rounds_played, first_correct, first_total
           from players where display_name is not null
           order by score desc, display_name asc
           limit $1 offset $2`,
          [window.pageSize, window.offset],
        )
        send(res, 200, {
          total,
          page: window.page,
          pages: window.pages,
          canPage: window.canPage,
          rows: rows.map((row) => ({
            name: row.display_name,
            icon: isPlayerIcon(row.icon) ? row.icon : 'smile-yellow',
            score: Number(row.score) || 0,
            roundsPlayed: Number(row.rounds_played) || 0,
            firstCorrect: row.first_correct == null ? null : Number(row.first_correct),
            firstTotal: row.first_total == null ? null : Number(row.first_total),
          })),
        })
        return true
      }

      send(res, 404, { error: 'Not found' })
      return true
    } catch (error) {
      send(res, 500, { error: error instanceof Error ? error.message : 'Scoreboard failed' })
      return true
    }
  }
}

function originOf(req: IncomingMessage): string {
  const host = hostOf(req)
  const forwarded = req.headers['x-forwarded-proto']
  const proto = Array.isArray(forwarded) ? forwarded[0] : forwarded
  const scheme = proto?.split(',')[0] || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https')
  return `${scheme}://${host}`
}
