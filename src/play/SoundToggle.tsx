import { useState } from 'react'
import { readSound, setSoundEnabled } from './sound.ts'

function Speaker({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path fill="currentColor" d="M2 7h3l4-3v10L5 11H2V7z" />
      {on ? (
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          d="M12 6.5c1.2.8 1.2 4.2 0 5M14 4.5c2 1.6 2 7.4 0 9"
        />
      ) : (
        <path fill="none" stroke="currentColor" strokeWidth="1.6" d="M12 6.5 16.5 11.5M16.5 6.5 12 11.5" />
      )}
    </svg>
  )
}

export function SoundToggle() {
  const [on, setOn] = useState(readSound)

  function toggle() {
    const next = !on
    setOn(next)
    setSoundEnabled(next)
  }

  return (
    <button
      type="button"
      className="sound-toggle"
      aria-pressed={on}
      aria-label={on ? 'Mute sound' : 'Unmute sound'}
      onClick={toggle}
    >
      <Speaker on={on} />
      <span className="sound-label">Sound {on ? 'on' : 'off'}</span>
    </button>
  )
}
