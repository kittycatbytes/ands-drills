import { useEffect, useState } from 'react'
import { fetchBoard, fetchRival, type Board, type Rival } from './api.ts'
import { PlayerIcon } from './PlayerIcon.tsx'
import { isPlayerIcon } from './player-icons.ts'
import { firstMark, rankFor } from './ranks.ts'

export function Scoreboard({ revision, chase }: { revision: number; chase: number | null }) {
  const [page, setPage] = useState(0)
  const [board, setBoard] = useState<Board | null>(null)
  const [rival, setRival] = useState<Rival | null | undefined>(undefined)
  const [touchX, setTouchX] = useState<number | null>(null)

  useEffect(() => {
    let cancel = false
    void fetchBoard(page)
      .then((next) => {
        if (!cancel) setBoard(next)
      })
      .catch(() => {
        if (!cancel) setBoard(null)
      })
    return () => {
      cancel = true
    }
  }, [page, revision])

  useEffect(() => {
    if (chase == null) return
    let cancel = false
    void fetchRival(chase)
      .then((next) => {
        if (!cancel) setRival(next.rival)
      })
      .catch(() => {
        if (!cancel) setRival(undefined)
      })
    return () => {
      cancel = true
    }
  }, [chase, revision])

  function go(next: number) {
    if (!board?.canPage) return
    setPage(Math.min(Math.max(0, next), board.pages - 1))
  }

  return (
    <section className="scoreboard" aria-label="Scoreboard">
      <div className="scoreboard-head">
        <h2>Scoreboard</h2>
        {board?.canPage ? (
          <div className="board-pager">
            <button type="button" onClick={() => go(page - 1)} disabled={page <= 0}>
              ←
            </button>
            <button type="button" className="board-next" onClick={() => go(page + 1)} disabled={board.page >= board.pages - 1}>
              →
            </button>
          </div>
        ) : null}
      </div>
      {chase != null && rival !== undefined ? (
        <p className="rival">
          {rival ? `${rival.gap.toLocaleString()} behind ${rival.name}` : 'You lead the board'}
        </p>
      ) : null}
      {board && board.rows.length > 0 ? (
        <ol
          className="board-list"
          start={board.page * 10 + 1}
          onPointerDown={(event) => setTouchX(event.clientX)}
          onPointerUp={(event) => {
            if (touchX == null || !board.canPage) return
            const delta = event.clientX - touchX
            if (delta < -48) go(board.page + 1)
            if (delta > 48) go(board.page - 1)
            setTouchX(null)
          }}
        >
          {board.rows.map((row) => {
            const rank = rankFor(row.score, row.roundsPlayed)
            const mark = row.firstTotal ? firstMark(row.firstCorrect ?? 0, row.firstTotal) : null
            const label = rank?.label ?? (mark === 'gifted' ? 'Gifted & Talented' : 'Novice')
            return (
              <li key={row.name}>
                <PlayerIcon id={isPlayerIcon(row.icon) ? row.icon : 'smile-yellow'} size={28} />
                <span className="board-name">{row.name}</span>
                <span className="board-rank">{label}</span>
                <span className="board-score">{row.score.toLocaleString()}</span>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="prompt">No names on the board yet.</p>
      )}
    </section>
  )
}
