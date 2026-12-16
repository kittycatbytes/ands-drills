export type Career = {
  score: number
  roundsPlayed: number
  firstCorrect: number | null
  firstTotal: number | null
}

export type Player = Career & {
  id: string
  email: string
  displayName: string | null
  icon: string | null
}

export type RosterEntry = {
  id: string
  displayName: string
  icon: string
  score: number
  roundsPlayed: number
  firstCorrect: number | null
  firstTotal: number | null
}

export type BoardRow = {
  name: string
  icon: string
  score: number
  roundsPlayed: number
  firstCorrect: number | null
  firstTotal: number | null
}

export type Board = {
  total: number
  page: number
  pages: number
  canPage: boolean
  rows: BoardRow[]
}

export type Rival = {
  name: string
  icon: string
  score: number
  gap: number
}

export const emptyCareer = (): Career => ({
  score: 0,
  roundsPlayed: 0,
  firstCorrect: null,
  firstTotal: null,
})

const KEY = 'ands-career-v1'
const ACTIVE = 'ands-active-id'

export function rememberPlayer(id: string) {
  localStorage.setItem(ACTIVE, id)
}

export function careerForPlayer(local: Career, player: Player, activeId: string | null): Career {
  if (activeId && activeId !== player.id) {
    return {
      score: player.score,
      roundsPlayed: player.roundsPlayed,
      firstCorrect: player.firstCorrect,
      firstTotal: player.firstTotal,
    }
  }
  return {
    score: Math.max(local.score, player.score),
    roundsPlayed: Math.max(local.roundsPlayed, player.roundsPlayed),
    firstCorrect: player.firstCorrect ?? local.firstCorrect,
    firstTotal: player.firstTotal ?? local.firstTotal,
  }
}

export function loadCareer(): Career {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyCareer()
    const parsed = JSON.parse(raw) as Partial<Career>
    return {
      score: Number(parsed.score) || 0,
      roundsPlayed: Number(parsed.roundsPlayed) || 0,
      firstCorrect: parsed.firstCorrect == null ? null : Number(parsed.firstCorrect),
      firstTotal: parsed.firstTotal == null ? null : Number(parsed.firstTotal),
    }
  } catch {
    return emptyCareer()
  }
}

export function storeCareer(career: Career) {
  localStorage.setItem(KEY, JSON.stringify(career))
}

async function send<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: 'same-origin',
    headers: init?.body ? { 'content-type': 'application/json' } : undefined,
    ...init,
  })
  if (!response.ok) {
    const text = await response.text()
    let message = text || response.statusText
    try {
      const parsed = JSON.parse(text) as { error?: string }
      if (parsed.error) message = parsed.error
    } catch {
      message = text || response.statusText
    }
    throw new Error(message)
  }
  return response.json() as Promise<T>
}

export function authStatus(): Promise<{ google: boolean }> {
  return send('/api/auth/status')
}

export function fetchMe(): Promise<{ player: Player | null; roster: RosterEntry[] }> {
  return send('/api/me')
}

export function createPlayer(name: string, icon: string): Promise<{ player: Player; roster: RosterEntry[] }> {
  return send('/api/me/players', { method: 'POST', body: JSON.stringify({ name, icon }) })
}

export function deletePlayer(id: string): Promise<{ player: Player; roster: RosterEntry[] }> {
  return send('/api/me/players', { method: 'DELETE', body: JSON.stringify({ id }) })
}

export function activatePlayer(id: string): Promise<{ player: Player; roster: RosterEntry[] }> {
  return send('/api/me/active', { method: 'POST', body: JSON.stringify({ id }) })
}

export function saveName(name: string, icon: string): Promise<{ player: Player }> {
  return send('/api/me/name', { method: 'POST', body: JSON.stringify({ name, icon }) })
}

export function saveCareer(career: Career): Promise<{ player: Player }> {
  return send('/api/me/score', { method: 'POST', body: JSON.stringify(career) })
}

/** Writes the score locally and posts it in a request that survives a closed tab. */
export function flushCareer(career: Career) {
  storeCareer(career)
  void fetch('/api/me/score', {
    method: 'POST',
    credentials: 'same-origin',
    keepalive: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(career),
  }).catch(() => undefined)
}

export function signOut(): Promise<{ ok: boolean }> {
  return send('/api/auth/logout', { method: 'POST' })
}

export function fetchBoard(page: number): Promise<Board> {
  return send(`/api/leaderboard?page=${page}`)
}

export function fetchRival(score: number): Promise<{ rival: Rival | null }> {
  return send(`/api/rival?score=${encodeURIComponent(String(score))}`)
}
