export const sectionTitles = [
  'Restate and Clarify',
  'Trace Small & Tricky Examples',
  'Pick Pattern & Complexity Target',
  'Pseudo Code',
] as const

export type SectionTitle = (typeof sectionTitles)[number]

export const sectionMinutes: Record<SectionTitle, string> = {
  'Restate and Clarify': '1–2 min',
  'Trace Small & Tricky Examples': '2 min',
  'Pick Pattern & Complexity Target': '2 min',
  'Pseudo Code': '15–20 min',
}

export type Phrase = string | { text: string; mark: 'strong' | 'em' }

export type StrategyId =
  | 'hash-map'
  | 'two-pointers'
  | 'sliding-window'
  | 'monotonic-stack'
  | 'bfs'
  | 'dfs'
  | 'heap'
  | 'dp'
  | 'union-find'
  | 'binary-search'
  | 'intervals'
  | 'topological-sort'
  | 'linked-hash'

export type Beat = {
  title: string
  say: Phrase[][]
  write?: string
  minutes?: string
}

export type DrillSection = {
  title: SectionTitle
  beats: Beat[]
}

export type Drill = {
  id: string
  title: string
  number: number
  slug: string
  difficulty: 'Medium' | 'Hard'
  prompt: string
  strategyId: StrategyId
  choices: StrategyId[]
  why: Phrase[][]
  sections: DrillSection[]
  solution: string
  test: string
}

export type Strategy = {
  id: StrategyId
  label: string
  added: boolean
  cue: string
  why: string
  tradeoff: string
  sample: string
  sampleNote: string
  sampleTest: string
}
