import type { CSSProperties } from 'react'

export function SpeedFlash({ label, points }: { label: string; points: number }) {
  return (
    <div className="speed-flash" role="status">
      <div className="speed-burst" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} style={{ '--i': index } as CSSProperties} />
        ))}
      </div>
      <div className="speed-copy">
        <p className="speed-word">{label}</p>
        <p className="speed-points">+{points}</p>
      </div>
    </div>
  )
}
