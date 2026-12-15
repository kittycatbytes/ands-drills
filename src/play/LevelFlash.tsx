import { useEffect } from 'react'
import { PixelBadge } from './PixelBadge.tsx'
import type { Rank } from './ranks.ts'

export function LevelFlash({ rank, onDone }: { rank: Rank; onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 2200)
    return () => window.clearTimeout(timer)
  }, [rank.label, onDone])

  return (
    <div className="level-flash" role="status">
      <div>
        <PixelBadge kind={rank.family} size={180} />
        <p className="rank-label">{rank.label}</p>
      </div>
    </div>
  )
}
