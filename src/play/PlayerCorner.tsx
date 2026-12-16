import { useEffect, useRef, useState } from 'react'
import { saveName, signOut, type Player } from './api.ts'
import { PlayerIcon } from './PlayerIcon.tsx'
import { isPlayerIcon, playerIcons, type PlayerIconId } from './player-icons.ts'
import { checkpointIndex, checkpointTitle, pointsUntilCheckpoint, rankProgress } from './ranks.ts'

function RankProgress({ score, roundsPlayed }: { score: number; roundsPlayed: number }) {
  const progress = rankProgress(score, roundsPlayed)
  return (
    <div className="rank-progress">
      <p>{progress.label}</p>
      <p className="checkpoint-note">
        {pointsUntilCheckpoint(score).toLocaleString()} to {checkpointTitle(checkpointIndex(score) + 1)}
      </p>
      <div
        className="rank-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
        aria-label={progress.label}
      >
        <span className="rank-fill" style={{ width: `${progress.percent}%` }} />
      </div>
    </div>
  )
}

export function PlayerCorner({
  me,
  playerCount,
  onSaved,
  onSignedOut,
  onNew,
  onManage,
}: {
  me: Player
  playerCount: number
  onSaved: (player: Player) => void
  onSignedOut: () => void
  onNew: () => void
  onManage: () => void
}) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const current = isPlayerIcon(me.icon) ? me.icon : 'smile-yellow'

  useEffect(() => {
    if (!open) return
    function onPointer(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  async function pick(icon: PlayerIconId) {
    if (!me.displayName || pending) return
    if (icon === current) {
      setOpen(false)
      return
    }
    setPending(true)
    setError('')
    try {
      const saved = await saveName(me.displayName, icon)
      onSaved(saved.player)
      setOpen(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save that icon.')
    } finally {
      setPending(false)
    }
  }

  async function leave() {
    if (pending) return
    setPending(true)
    setError('')
    try {
      await signOut()
      onSignedOut()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not sign out.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="player-corner" ref={root}>
      <span>{me.displayName}</span>
      <button
        type="button"
        className="corner-icon"
        aria-label="Change player icon"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <PlayerIcon id={current} size={40} />
      </button>
      {open ? (
        <div className="corner-picks">
          <div className="icon-picks" role="listbox" aria-label="Player icon">
            {playerIcons.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={current === choice.id ? 'picked' : undefined}
                aria-pressed={current === choice.id}
                aria-label={choice.label}
                disabled={pending}
                onClick={() => void pick(choice.id)}
              >
                <PlayerIcon id={choice.id} size={36} />
              </button>
            ))}
          </div>
          <RankProgress score={me.score} roundsPlayed={me.roundsPlayed} />
          {playerCount > 1 ? (
            <button type="button" className="sign-out" disabled={pending} onClick={() => { setOpen(false); onManage() }}>
              Manage Players
            </button>
          ) : null}
          <button type="button" className="sign-out" disabled={pending || playerCount >= 4} onClick={() => { setOpen(false); onNew() }}>
            New Player
          </button>
          <button type="button" className="sign-out" disabled={pending} onClick={() => void leave()}>
            Sign Out
          </button>
          {error ? <p className="prompt">{error}</p> : null}
        </div>
      ) : null}
    </div>
  )
}
