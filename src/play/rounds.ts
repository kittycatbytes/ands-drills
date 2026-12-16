import { extraRounds } from './bank.ts'
import { coreRounds } from './core-rounds.ts'
import type { Board } from './board.ts'
import { patternRounds as loadedPatterns } from './pattern-bank.ts'
import { locateQuestion } from './question-numbers.ts'

export const sections = [
  { id: 'array', label: 'Array' },
  { id: 'matrix', label: 'Matrix' },
  { id: 'build', label: 'Build/Locate' },
  { id: 'set', label: 'Set' },
  { id: 'map', label: 'Map' },
  { id: 'loop', label: 'Loop' },
  { id: 'promise', label: 'Async' },
  { id: 'function', label: 'f(x)' },
  { id: 'pattern', label: 'Pattern' },
] as const

export type Topic = (typeof sections)[number]['id']
export const quizLengths = [5, 10, 15, 20] as const
export type QuizLength = (typeof quizLengths)[number]

export type Choice = {
  id: string
  /** A result the player can pick. */
  value?: Board
  /** A snippet the player can pick. */
  code?: string
}

export type Round = {
  id: string
  topic: Topic
  prompt: string
  /** The value the solution reads. */
  input: Board
  /** The solution. Running it with `input` in scope returns `answer`. */
  code: string
  /** The value the solution returns. */
  answer: Board
  choices: Choice[]
  answerId: string
  why: string
  /** 0 is the Apprentice bank. 3–14 are Journeyman I through Grandmaster III. */
  level?: number
  trick?: boolean
}

/** Snippet choices ask which code produces `answer`. Value choices ask what `code` returns. */
export function choosesCode(round: Round): boolean {
  return round.choices.some((choice) => choice.code != null)
}

export const rounds: Round[] = [...coreRounds, ...extraRounds]

const patterns = loadedPatterns as Round[]

function levelBanks(): Record<string, () => Promise<Round[]>> {
  return import.meta.glob('./levels/*.json', { import: 'default' }) as Record<string, () => Promise<Round[]>>
}

export async function roundByNumber(n: number): Promise<Round | null> {
  const spot = locateQuestion(n)
  if (!spot) return null
  if ('id' in spot) return rounds.find((round) => round.id === spot.id) ?? patterns.find((round) => round.id === spot.id) ?? null
  const load = levelBanks()[`./levels/${spot.level}.json`]
  if (!load) return null
  const bank = await load()
  return bank[spot.index] ?? null
}

export async function roundsFor(topics: readonly Topic[], level = 0, pastNovice = false): Promise<Round[]> {
  const chosen = new Set(topics)
  const load = level > 0 ? levelBanks()[`./levels/${level}.json`] : undefined
  const source = load ? await load() : rounds
  const picked = source.filter((round) => {
    if (!chosen.has(round.topic)) return false
    if (level === 0 && round.id.startsWith('promise-timer-')) return pastNovice
    return true
  })
  if (!chosen.has('pattern')) return picked
  return picked.concat(patterns.filter((round) => (round.level ?? 0) === level))
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    const current = copy[index]
    copy[index] = copy[swap]
    copy[swap] = current
  }
  return copy
}
