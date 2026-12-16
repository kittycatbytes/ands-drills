import { useEffect, useState, type FormEvent } from 'react'
import {
  activatePlayer,
  createPlayer,
  deletePlayer,
  type Player,
  type RosterEntry,
} from './api.ts'
import { PlayerIcon } from './PlayerIcon.tsx'
import { isPlayerIcon, playerIcons, type PlayerIconId } from './player-icons.ts'

const warning =
  'Warning: you cannot change player name after creation. All character names are tied to your account. Game admins may choose to delete players for inappropriate names. Potty and anatomical humor is allowed. Creativity may be rewarded.'

export function PlayerModals({
  mode,
  me,
  roster,
  onClose,
  onReady,
}: {
  mode: 'create' | 'manage'
  me: Player
  roster: RosterEntry[]
  onClose: () => void
  onReady: (player: Player, roster: RosterEntry[], replaceCareer: boolean) => void
}) {
  const [name, setName] = useState('')
  const [icon, setIcon] = useState<PlayerIconId>('smile-yellow')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const title = me.displayName ? 'New Player' : 'Create Player'

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (confirmId) setConfirmId(null)
      else onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [confirmId, onClose])

  async function create(event: FormEvent) {
    event.preventDefault()
    if (pending || name.trim().length < 2) return
    setPending(true)
    setError('')
    try {
      const hadName = Boolean(me.displayName)
      const saved = await createPlayer(name, icon)
      onReady(saved.player, saved.roster, hadName)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not create that player.')
      setPending(false)
    }
  }

  async function choose(id: string) {
    if (pending || id === me.id) return
    setPending(true)
    setError('')
    try {
      const saved = await activatePlayer(id)
      onReady(saved.player, saved.roster, true)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not switch players.')
      setPending(false)
    }
  }

  function askDelete(id: string) {
    if (pending || roster.length < 2) return
    setError('')
    setConfirmId(id)
  }

  async function remove() {
    if (!confirmId || pending || roster.length < 2) return
    setPending(true)
    setError('')
    try {
      const saved = await deletePlayer(confirmId)
      onReady(saved.player, saved.roster, true)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete that player.')
      setPending(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="player-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        {mode === 'create' ? (
          <form onSubmit={(event) => void create(event)}>
            <h2 id="player-modal-title">{title}</h2>
            <label>
              Player name
              <input value={name} maxLength={16} autoFocus onChange={(event) => setName(event.target.value)} autoComplete="off" />
            </label>
            <div className="icon-picks" role="listbox" aria-label="Player icon">
              {playerIcons.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  className={icon === choice.id ? 'picked' : undefined}
                  aria-pressed={icon === choice.id}
                  aria-label={choice.label}
                  onClick={() => setIcon(choice.id)}
                >
                  <PlayerIcon id={choice.id} size={36} />
                </button>
              ))}
            </div>
            <p className="name-warning">{warning}</p>
            <button type="submit" className="primary" disabled={pending || roster.length >= 4 || name.trim().length < 2}>
              Create
            </button>
            {error ? <p className="prompt">{error}</p> : null}
          </form>
        ) : (
          <>
            <h2 id="player-modal-title">Manage Players</h2>
            <ul className="player-manage">
              {roster.map((entry) => {
                const iconId = isPlayerIcon(entry.icon) ? entry.icon : 'smile-yellow'
                const current = entry.id === me.id
                return (
                  <li key={entry.id} className={current ? 'is-active' : undefined}>
                    <button type="button" className="player-switch" disabled={pending} onClick={() => void choose(entry.id)}>
                      <PlayerIcon id={iconId} size={36} />
                      <span>{entry.displayName}</span>
                      <span>{entry.score.toLocaleString()}</span>
                    </button>
                    <button
                      type="button"
                      className="player-delete"
                      disabled={pending || roster.length < 2}
                      onClick={() => askDelete(entry.id)}
                    >
                      Delete
                    </button>
                  </li>
                )
              })}
            </ul>
            {error && !confirmId ? <p className="prompt">{error}</p> : null}
          </>
        )}
      </div>
      {confirmId ? (
        <div
          className="modal-backdrop confirm-backdrop"
          onClick={(event) => {
            event.stopPropagation()
            if (!pending) setConfirmId(null)
          }}
        >
          <div
            className="modal-card confirm-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="delete-confirm-title">ARE YOU SURE YOU WANT TO DELETE?</h2>
            <div className="confirm-actions">
              <button type="button" className="primary" disabled={pending} onClick={() => void remove()}>
                YES
              </button>
              <button type="button" disabled={pending} autoFocus onClick={() => setConfirmId(null)}>
                NO
              </button>
            </div>
            {error ? <p className="prompt">{error}</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
