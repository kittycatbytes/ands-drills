import { useState } from 'react'
import { signOut, type Player } from './api.ts'

export function AccountBar({
  google,
  me,
  onCreate,
  onSignedOut,
}: {
  google: boolean
  me: Player | null
  onCreate: () => void
  onSignedOut: () => void
}) {
  const [error, setError] = useState('')

  if (me?.displayName) return null

  if (!me) {
    return (
      <div className="account-line">
        <button type="button" className="primary google-sign" disabled={!google} onClick={() => { window.location.href = '/api/auth/google' }}>
          Sign in with Google
        </button>
        <p className="prompt">Sign in before you pick the name that goes on the scoreboard.</p>
        {google ? null : <p className="prompt">Google sign-in still needs a client id and secret in the env file.</p>}
      </div>
    )
  }

  return (
    <div className="account-line">
      <button type="button" className="primary" onClick={onCreate}>
        Create Player
      </button>
      <button
        type="button"
        className="sign-out"
        onClick={() => {
          void signOut().then(onSignedOut).catch((caught: unknown) => {
            setError(caught instanceof Error ? caught.message : 'Could not sign out.')
          })
        }}
      >
        Sign Out
      </button>
      {error ? <p className="prompt">{error}</p> : null}
    </div>
  )
}
