/** Grandmaster III is 300,000. Apprentice II is 3,000, and each band after that is wider. */
export const GRANDMASTER_III = 300_000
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

export type Celebration = 'cheer' | 'kick' | 'punches' | 'wall' | 'levitate' | 'dumpling'

export function threshold(index: number): number {
  return THRESHOLDS[index] ?? GRANDMASTER_III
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

export function bandLabel(rank: Rank | null): string {
  if (!rank || rank.index < 3) return 'Apprentice'
  return rank.label
}

/** Crowd until the first round is finished. After that, the move matches the rank family. */
export function celebrationFor(score: number, roundsPlayed: number): Celebration {
  const rank = rankFor(score, roundsPlayed)
  if (!rank || rank.family === 'apprentice') return rank ? 'kick' : 'cheer'
  if (rank.family === 'journeyman') return 'punches'
  if (rank.family === 'artisan') return 'wall'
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
