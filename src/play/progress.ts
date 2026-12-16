const SECTIONS = 'ands-sections-v1'
const BEST = 'ands-best-round'

type SectionBag = Record<string, Record<string, number>>
type BestBag = Record<string, number>

function playerKey(playerId: string | null): string {
  return playerId ?? 'guest'
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function readSectionCounts(playerId: string | null): Record<string, number> {
  const all = readJson<SectionBag>(SECTIONS, {})
  return { ...(all[playerKey(playerId)] ?? {}) }
}

export function recordSection(playerId: string | null, topic: string): Record<string, number> {
  const all = readJson<SectionBag>(SECTIONS, {})
  const key = playerKey(playerId)
  const counts = { ...(all[key] ?? {}) }
  counts[topic] = (counts[topic] ?? 0) + 1
  all[key] = counts
  writeJson(SECTIONS, all)
  return counts
}

/** Guest drills move onto the first named player on this browser. A later player starts clean. */
export function claimGuestSections(playerId: string) {
  const all = readJson<SectionBag>(SECTIONS, {})
  if (all[playerId] || !all.guest) return
  all[playerId] = all.guest
  delete all.guest
  writeJson(SECTIONS, all)
}

export function readBest(playerId: string | null): number {
  const all = readJson<BestBag>(BEST, {})
  return Number(all[playerKey(playerId)]) || 0
}

export function writeBest(playerId: string | null, score: number) {
  const all = readJson<BestBag>(BEST, {})
  all[playerKey(playerId)] = score
  writeJson(BEST, all)
}

export function claimGuestBest(playerId: string) {
  const all = readJson<BestBag>(BEST, {})
  if (all[playerId] || !all.guest) return
  all[playerId] = all.guest
  delete all.guest
  writeJson(BEST, all)
}
