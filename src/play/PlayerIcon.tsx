import type { PlayerIconId } from './player-icons.ts'

const INK = '#1a1020'

const spriteFrame: Partial<Record<PlayerIconId, number>> = {
  taekwondo: 0,
  rockii: 1,
  beatrixy: 2,
  skywalky: 3,
  panda: 4,
}

export function PlayerIcon({ id, size = 32 }: { id: PlayerIconId; size?: number }) {
  const frame = spriteFrame[id]
  if (frame != null) {
    return <span className={`avatar-sprite avatar-sprite-${frame}`} style={{ width: size, height: size }} aria-hidden="true" />
  }
  return (
    <svg className="pixel-badge" width={size} height={size} viewBox="0 0 16 16" role="img" aria-hidden="true">
      <Face id={id} />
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

