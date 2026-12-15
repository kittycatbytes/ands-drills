import type { FirstMark, Rank } from './ranks.ts'

const INK = '#1a1020'

const PALETTES: Record<FirstMark | Rank['family'], { rows: string[]; colors: Record<string, string> }> = {
  novice: {
    colors: { o: INK, g: '#7dff6b', d: '#2f8f45', e: '#fff6d8' },
    rows: [
      '......oooo......',
      '....ooggggoo....',
      '...oggggggggo...',
      '..oggggggggggo..',
      '..oggeeggeeggo..',
      '..oggggggggggo..',
      '..oggggggggggo..',
      '...ogggddgggo...',
      '....ooggggoo....',
      '......oooo......',
      '......o..o......',
      '.....oo..oo.....',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  gifted: {
    colors: { o: INK, y: '#ffe14a', w: '#fff6d8' },
    rows: [
      '.......oo.......',
      '......oyyo......',
      '......oyyo......',
      '....ooyyyyo.....',
      '...oyyyyyyyo....',
      '..oyyywwyyyoo...',
      '.oyyyyyyyyyyyo..',
      'ooyyyyyyyyyyyoo.',
      '.oyyyyyyyyyyyo..',
      '..ooyyyyyyyoo...',
      '....oyyyyyo.....',
      '.....oyyyo......',
      '......oyo.......',
      '.......o........',
      '................',
      '................',
    ],
  },
  apprentice: {
    colors: { o: INK, b: '#7a5cff', h: '#c9b6ff', s: '#f3c7a1' },
    rows: [
      '.....oooooo.....',
      '....obbbbbbo....',
      '...obhhhhhhbo...',
      '...obhhhhhhbo...',
      '....obbbbbbo....',
      '......osso......',
      '.....osssso.....',
      '....obbbbbbo....',
      '...obbbbbbbbo...',
      '..obbbbbbbbbbo..',
      '..obbbo..obbbo..',
      '..obbo....obbo..',
      '..obo......obo..',
      '................',
      '................',
      '................',
    ],
  },
  journeyman: {
    colors: { o: INK, r: '#ff5d4a', s: '#f3c7a1', b: '#3d7dff' },
    rows: [
      '....oooo........',
      '...orrro........',
      '..orssro........',
      '..orssro..oooo..',
      '...orro..obbo...',
      '....oo...obbo...',
      '........obssbo..',
      '.......obssssbo.',
      '.......obssssbo.',
      '........obbbbo..',
      '......oooooooo..',
      '.....obbbbbbbo..',
      '.....obo....bo..',
      '................',
      '................',
      '................',
    ],
  },
  artisan: {
    colors: { o: INK, r: '#c4493a', d: '#7a2e28', y: '#ffe14a', s: '#f3c7a1' },
    rows: [
      'oooooooooooooooo',
      'ordrordrordrordo',
      'odrordrordrordro',
      'oooooooooooooooo',
      'ordrordrordrordo',
      'odrordrordrordro',
      'oooooooooooooooo',
      '......oyyo......',
      '.....oyyyyo.....',
      '.....oyyyyo.....',
      '......oyyo......',
      '......oooo......',
      '.....oooooo.....',
      '....oooooooo....',
      '................',
      '................',
    ],
  },
  master: {
    colors: { o: INK, g: '#9aa7b8', w: '#fff6d8', b: '#5b6cff' },
    rows: [
      '................',
      '......oooo......',
      '.....oggggo.....',
      '....ogwwwwgo....',
      '....ogwwwwgo....',
      '.....oggggo.....',
      '......oooo......',
      '................',
      '................',
      '...obbbbbbbbo...',
      '..obwwwwwwwwbo..',
      '..obwwwwwwwwbo..',
      '...obbbbbbbbo...',
      '.....oooooo.....',
      '................',
      '................',
    ],
  },
  grandmaster: {
    colors: { o: INK, a: '#7dff6b', s: '#f3c7a1', d: '#f4e2b0', r: '#ff5d8f' },
    rows: [
      '.....oooooo.....',
      '....oaaaaaao....',
      '...oasaaaaasao..',
      '...oasaaaaasao..',
      '....oaaaaaao....',
      '.....oassao.....',
      '......oooo......',
      '....ooddddoo....',
      '...oddddddddo...',
      '...oddrdddddo...',
      '....oddddddo....',
      '.....oooooo.....',
      '......o..o......',
      '.....oo..oo.....',
      '................',
      '................',
    ],
  },
}

export function PixelBadge({ kind, size = 32 }: { kind: FirstMark | Rank['family']; size?: number }) {
  const art = PALETTES[kind]
  const cells: { x: number; y: number; fill: string }[] = []
  art.rows.forEach((row, y) => {
    ;[...row].forEach((cell, x) => {
      const fill = art.colors[cell]
      if (fill) cells.push({ x, y, fill })
    })
  })
  return (
    <svg className="pixel-badge" width={size} height={size} viewBox="0 0 16 16" role="img" aria-hidden="true">
      {cells.map((cell) => (
        <rect key={`${cell.x}-${cell.y}`} x={cell.x} y={cell.y} width="1" height="1" fill={cell.fill} />
      ))}
    </svg>
  )
}
