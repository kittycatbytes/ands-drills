export const playerIcons = [
  { id: 'taekwondo', label: 'Taekwondo Child' },
  { id: 'rockii', label: 'Rockii' },
  { id: 'beatrixy', label: 'Beatrixy' },
  { id: 'skywalky', label: 'Skywalky' },
  { id: 'panda', label: 'Ninja Panda Boi' },
  { id: 'smile-yellow', label: 'Yellow smile' },
  { id: 'smile-green', label: 'Green smile' },
  { id: 'smile-purple', label: 'Purple smile' },
  { id: 'grump-yellow', label: 'Yellow grump' },
  { id: 'grump-green', label: 'Green grump' },
  { id: 'grump-purple', label: 'Purple grump' },
] as const

export type PlayerIconId = (typeof playerIcons)[number]['id']

const ids = new Set<string>(playerIcons.map((icon) => icon.id))

export function isPlayerIcon(value: unknown): value is PlayerIconId {
  return typeof value === 'string' && ids.has(value)
}

export const benchPlayers: {
  name: string
  icon: PlayerIconId
  score: number
  roundsPlayed: number
  firstCorrect: number
  firstTotal: number
}[] = [
  { name: 'Taekwondo Child', icon: 'taekwondo', score: 1500, roundsPlayed: 2, firstCorrect: 8, firstTotal: 10 },
  { name: 'Rockii', icon: 'rockii', score: 1400, roundsPlayed: 2, firstCorrect: 8, firstTotal: 10 },
  { name: 'Beatrixy', icon: 'beatrixy', score: 1300, roundsPlayed: 2, firstCorrect: 8, firstTotal: 10 },
  { name: 'Ninja Panda Boi', icon: 'panda', score: 1200, roundsPlayed: 2, firstCorrect: 8, firstTotal: 10 },
  { name: 'Skywalky', icon: 'skywalky', score: 1100, roundsPlayed: 2, firstCorrect: 8, firstTotal: 10 },
  { name: 'Dojo Kid', icon: 'taekwondo', score: 1000, roundsPlayed: 2, firstCorrect: 8, firstTotal: 10 },
  { name: 'Punchy Rock', icon: 'rockii', score: 900, roundsPlayed: 0, firstCorrect: 5, firstTotal: 10 },
  { name: 'Brick Bea', icon: 'beatrixy', score: 800, roundsPlayed: 0, firstCorrect: 5, firstTotal: 10 },
  { name: 'Dumpling Boi', icon: 'panda', score: 700, roundsPlayed: 0, firstCorrect: 5, firstTotal: 10 },
  { name: 'Farmboyy', icon: 'skywalky', score: 600, roundsPlayed: 2, firstCorrect: 8, firstTotal: 10 },
]
