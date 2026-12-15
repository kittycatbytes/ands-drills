import type { PlayerIconId } from './player-icons.ts'

const INK = '#1a1020'

export function PlayerIcon({ id, size = 32 }: { id: PlayerIconId; size?: number }) {
  return (
    <svg className="pixel-badge" width={size} height={size} viewBox="0 0 16 16" role="img" aria-hidden="true">
      {id.startsWith('smile') || id.startsWith('grump') ? <Face id={id} /> : null}
      {id === 'taekwondo' ? <Kick /> : null}
      {id === 'rockii' ? <Boxer /> : null}
      {id === 'beatrixy' ? <Brick /> : null}
      {id === 'skywalky' ? <Lift /> : null}
      {id === 'panda' ? <Panda /> : null}
    </svg>
  )
}

function Face({ id }: { id: PlayerIconId }) {
  const fill = id.endsWith('green') ? '#7dff6b' : id.endsWith('purple') ? '#c9b6ff' : '#ffe14a'
  return (
    <>
      <rect x="2" y="2" width="12" height="12" fill={fill} />
      <rect x="1" y="4" width="1" height="8" fill={INK} />
      <rect x="14" y="4" width="1" height="8" fill={INK} />
      <rect x="4" y="1" width="8" height="1" fill={INK} />
      <rect x="4" y="14" width="8" height="1" fill={INK} />
      <rect x="2" y="2" width="2" height="2" fill={INK} />
      <rect x="12" y="2" width="2" height="2" fill={INK} />
      <rect x="2" y="12" width="2" height="2" fill={INK} />
      <rect x="12" y="12" width="2" height="2" fill={INK} />
      <rect x="4" y="6" width="2" height="2" fill={INK} />
      <rect x="10" y="6" width="2" height="2" fill={INK} />
      {id.startsWith('grump') ? (
        <>
          <rect x="5" y="11" width="6" height="1" fill={INK} />
          <rect x="4" y="10" width="1" height="1" fill={INK} />
          <rect x="11" y="10" width="1" height="1" fill={INK} />
        </>
      ) : (
        <>
          <rect x="5" y="10" width="6" height="1" fill={INK} />
          <rect x="4" y="11" width="1" height="1" fill={INK} />
          <rect x="11" y="11" width="1" height="1" fill={INK} />
        </>
      )}
    </>
  )
}

const SKIN = '#f3c7a1'
const YELLOW = '#ffe14a'

function Kick() {
  return (
    <>
      <rect x="2" y="1" width="5" height="1" fill={INK} />
      <rect x="2" y="2" width="4" height="3" fill={SKIN} />
      <rect x="5" y="3" width="1" height="1" fill={INK} />
      <rect x="1" y="5" width="5" height="4" fill="#f4f0e6" />
      <rect x="1" y="7" width="5" height="1" fill={INK} />
      <rect x="6" y="5" width="2" height="2" fill={SKIN} />
      <rect x="2" y="9" width="2" height="5" fill="#f4f0e6" />
      <rect x="1" y="14" width="3" height="1" fill={SKIN} />
      <rect x="4" y="8" width="3" height="2" fill="#f4f0e6" />
      <rect x="6" y="6" width="3" height="2" fill="#f4f0e6" />
      <rect x="8" y="4" width="3" height="2" fill="#f4f0e6" />
      <rect x="10" y="3" width="3" height="2" fill={SKIN} />
    </>
  )
}

function Boxer() {
  return (
    <>
      <rect x="6" y="0" width="4" height="2" fill="#3a2418" />
      <rect x="6" y="2" width="4" height="3" fill={SKIN} />
      <rect x="7" y="3" width="1" height="1" fill={INK} />
      <rect x="9" y="3" width="1" height="1" fill={INK} />
      <rect x="1" y="3" width="3" height="3" fill="#ff5d4a" />
      <rect x="12" y="4" width="3" height="3" fill="#ff5d4a" />
      <rect x="4" y="4" width="2" height="2" fill={SKIN} />
      <rect x="10" y="5" width="2" height="2" fill={SKIN} />
      <rect x="6" y="5" width="4" height="4" fill={SKIN} />
      <rect x="5" y="9" width="6" height="3" fill="#3d7dff" />
      <rect x="6" y="12" width="2" height="3" fill={SKIN} />
      <rect x="9" y="12" width="2" height="3" fill={SKIN} />
    </>
  )
}

function Brick() {
  return (
    <>
      <rect x="4" y="0" width="7" height="2" fill={YELLOW} />
      <rect x="3" y="2" width="1" height="3" fill={YELLOW} />
      <rect x="11" y="2" width="1" height="3" fill={YELLOW} />
      <rect x="5" y="2" width="5" height="3" fill={SKIN} />
      <rect x="6" y="3" width="1" height="1" fill={INK} />
      <rect x="9" y="3" width="1" height="1" fill={INK} />
      <rect x="4" y="5" width="8" height="6" fill={YELLOW} />
      <rect x="4" y="11" width="3" height="4" fill={YELLOW} />
      <rect x="9" y="11" width="3" height="4" fill={YELLOW} />
      <rect x="10" y="5" width="2" height="10" fill={INK} />
      <rect x="12" y="6" width="3" height="1" fill="#d9dde6" />
      <rect x="14" y="4" width="1" height="5" fill="#d9dde6" />
    </>
  )
}

function Lift() {
  return (
    <>
      <rect x="5" y="0" width="5" height="2" fill={YELLOW} />
      <rect x="6" y="2" width="4" height="3" fill={SKIN} />
      <rect x="7" y="3" width="1" height="1" fill={INK} />
      <rect x="9" y="3" width="1" height="1" fill={INK} />
      <rect x="4" y="5" width="7" height="6" fill="#efe6cf" />
      <rect x="4" y="8" width="7" height="1" fill="#a56b32" />
      <rect x="13" y="0" width="2" height="5" fill="#7dff6b" />
      <rect x="12" y="4" width="3" height="2" fill="#9aa3ad" />
      <rect x="11" y="4" width="2" height="2" fill={SKIN} />
      <rect x="5" y="11" width="2" height="4" fill="#6b4a2e" />
      <rect x="8" y="11" width="2" height="4" fill="#6b4a2e" />
    </>
  )
}

function Panda() {
  return (
    <>
      <rect x="2" y="1" width="3" height="3" fill={INK} />
      <rect x="11" y="1" width="3" height="3" fill={INK} />
      <rect x="4" y="2" width="8" height="6" fill="#fff6d8" />
      <rect x="4" y="4" width="3" height="3" fill={INK} />
      <rect x="9" y="4" width="3" height="3" fill={INK} />
      <rect x="5" y="5" width="1" height="1" fill="#fff6d8" />
      <rect x="10" y="5" width="1" height="1" fill="#fff6d8" />
      <rect x="3" y="8" width="10" height="4" fill="#fff6d8" />
      <rect x="1" y="8" width="2" height="4" fill={INK} />
      <rect x="13" y="8" width="2" height="4" fill={INK} />
      <rect x="3" y="11" width="10" height="1" fill="#3d8f4a" />
      <rect x="4" y="12" width="3" height="3" fill={INK} />
      <rect x="9" y="12" width="3" height="3" fill={INK} />
      <rect x="6" y="7" width="4" height="1" fill={INK} />
      <rect x="7" y="8" width="2" height="1" fill={INK} />
      <rect x="13" y="6" width="2" height="2" fill="#f4e2b0" />
    </>
  )
}
