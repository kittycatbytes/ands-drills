/** Grandmaster III is 300,000. Apprentice II is 3,000, and each band after that is wider. */
export const GRANDMASTER_III = 300_000

/** A named beat every 1,500 points, about one perfect 10. */
export const CHECKPOINT = 1_500

/** Added once, when a round ends with no misses. */
export const PERFECT_BONUS = 500

/** Array, Matrix, Set, and Map. Under 4s is 500. Under 6s is 250. */
export function speedBonus(topic: string, elapsedMs: number): { label: string; points: number } | null {
  if (topic !== 'array' && topic !== 'matrix' && topic !== 'set' && topic !== 'map') return null
  if (elapsedMs < 4_000) return { label: 'SUPER SPEEDY!', points: 500 }
  if (elapsedMs < 6_000) return { label: 'SPEEDY!', points: 250 }
  return null
}

const CHECKPOINT_TITLES = [
  'Spark',
  'Pulse',
  'Charge',
  'Blaze',
  'Volt',
  'Nova',
  'Riot',
  'Peak',
  'Flare',
  'Surge',
  'Glow',
  'Dash',
] as const

/** Correct answers in one section. Each step is reachable inside a few rounds. */
export const SECTION_BELTS = [
  { corrects: 0, label: 'Starter' },
  { corrects: 8, label: 'Solid' },
  { corrects: 20, label: 'Steady' },
  { corrects: 40, label: 'Strong' },
  { corrects: 80, label: 'Ace' },
  { corrects: 140, label: 'Legend' },
] as const
const BANDS = 14
const FIRST_BAND = 3_000

const THRESHOLDS = (() => {
  const step = (2 * (GRANDMASTER_III - BANDS * FIRST_BAND)) / (BANDS * (BANDS - 1))
  const points = [0]
  let used = 0
  for (let band = 0; band < BANDS - 1; band += 1) {
    used += Math.round(FIRST_BAND + band * step)
    points.push(used)
  }
  points.push(GRANDMASTER_III)
  return points
})()

export const TITLES = ['Apprentice', 'Journeyman', 'Artisan', 'Master', 'Grandmaster'] as const

export type Title = (typeof TITLES)[number]

const ROMAN = ['I', 'II', 'III'] as const

export type Rank = {
  index: number
  title: Title
  label: string
  family: 'apprentice' | 'journeyman' | 'artisan' | 'master' | 'grandmaster'
}

export type FirstMark = 'novice' | 'gifted'

export type Celebration = 'cheer' | 'kick' | 'punches' | 'sword' | 'wall' | 'levitate' | 'dumpling'

export function threshold(index: number): number {
  return THRESHOLDS[index] ?? GRANDMASTER_III
}

export function checkpointIndex(score: number): number {
  if (score <= 0) return 0
  return Math.floor(score / CHECKPOINT)
}

/** 1-based. Spark is the first beat, at 1,500. */
export function checkpointTitle(index: number): string {
  if (index <= 0) return CHECKPOINT_TITLES[0]
  return CHECKPOINT_TITLES[(index - 1) % CHECKPOINT_TITLES.length] ?? CHECKPOINT_TITLES[0]
}

/** The beat just crossed, or null when this gain stayed inside the same 1,500. */
export function crossedCheckpoint(before: number, after: number): number | null {
  const from = checkpointIndex(before)
  const to = checkpointIndex(after)
  return to > from ? to : null
}

export function pointsUntilCheckpoint(score: number): number {
  return (checkpointIndex(score) + 1) * CHECKPOINT - Math.max(0, score)
}

export function beltFor(corrects: number): { label: string; next: string | null; remaining: number } {
  let current: (typeof SECTION_BELTS)[number] = SECTION_BELTS[0]
  for (const belt of SECTION_BELTS) {
    if (corrects >= belt.corrects) current = belt
  }
  const index = SECTION_BELTS.indexOf(current)
  const next = SECTION_BELTS[index + 1]
  return {
    label: current.label,
    next: next?.label ?? null,
    remaining: next ? next.corrects - corrects : 0,
  }
}

/** 70% on the nose counts as Gifted & Talented. Under 70% is Novice. */
export function firstMark(correct: number, total: number): FirstMark {
  if (total <= 0) return 'novice'
  return correct / total >= 0.7 ? 'gifted' : 'novice'
}

export function rankFor(score: number, roundsPlayed: number): Rank | null {
  if (roundsPlayed < 1) return null
  let index = 0
  for (let i = 14; i >= 0; i -= 1) {
    if (score >= threshold(i)) {
      index = i
      break
    }
  }
  const title = TITLES[Math.floor(index / 3)] ?? 'Apprentice'
  const roman = ROMAN[index % 3] ?? 'I'
  return {
    index,
    title,
    label: `${title} ${roman}`,
    family: title.toLowerCase() as Rank['family'],
  }
}

/** Apprentice I–III share the starter bank. Each later rank has its own. */
export function bankLevel(rank: Rank | null): number {
  if (!rank || rank.index < 3) return 0
  return rank.index
}

/** Progress through the current band, and the rank that band leads to. */
export function rankProgress(score: number, roundsPlayed: number): { percent: number; label: string } {
  const rank = rankFor(score, roundsPlayed)
  if (!rank) return { percent: 0, label: 'next Apprentice I' }
  if (rank.index >= 14) return { percent: 100, label: 'Grandmaster III' }
  const start = threshold(rank.index)
  const end = threshold(rank.index + 1)
  const span = end - start
  const percent = span <= 0 ? 100 : Math.min(99, Math.max(0, Math.round(((score - start) / span) * 100)))
  const next = rankFor(end, 1)
  return { percent, label: `next ${next?.label ?? 'rank'}` }
}

export function bandLabel(rank: Rank | null): string {
  if (!rank || rank.index < 3) return 'Apprentice'
  return rank.label
}

/** Crowd until the first round is finished. After that, the move matches the rank family. */
export function celebrationFor(score: number, roundsPlayed: number): Celebration {
  const rank = rankFor(score, roundsPlayed)
  if (!rank || rank.family === 'apprentice') return rank ? 'kick' : 'cheer'
  if (rank.family === 'journeyman') return 'punches'
  if (rank.family === 'artisan') return 'sword'
  if (rank.family === 'master') return 'levitate'
  return 'dumpling'
}

export function badgeKind(mark: FirstMark | null, rank: Rank | null): FirstMark | Rank['family'] {
  return rank?.family ?? mark ?? 'novice'
}

/** Top 10 only. Paging starts once more than 20 people have a name on the board. */
export function boardWindow(total: number, page: number): { pageSize: number; page: number; offset: number; canPage: boolean; pages: number } {
  const pageSize = 10
  const canPage = total > 20
  const pages = canPage ? Math.max(1, Math.ceil(total / pageSize)) : 1
  const clamped = canPage ? Math.min(Math.max(0, page), pages - 1) : 0
  return { pageSize, page: clamped, offset: clamped * pageSize, canPage, pages }
}
