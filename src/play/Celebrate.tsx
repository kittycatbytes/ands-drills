import type { Celebration } from './ranks.ts'

export function Celebrate({ kind }: { kind: Celebration }) {
  return (
    <div className={`cheer-layer cheer-${kind}`} aria-hidden="true">
      {kind === 'cheer' ? <Crowd /> : null}
      {kind === 'kick' ? <Kick /> : null}
      {kind === 'punches' ? <Punches /> : null}
      {kind === 'wall' ? <WallPunch /> : null}
      {kind === 'levitate' ? <Levitate /> : null}
      {kind === 'dumpling' ? <Dumpling /> : null}
    </div>
  )
}

function Crowd() {
  return (
    <svg className="cheer-svg" viewBox="0 0 320 90">
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} className="cheer-person" style={{ transform: `translate(${18 + i * 38}px, 28px)` }}>
          <rect x="6" y="0" width="10" height="10" fill={i % 2 ? '#ffe14a' : '#ff7ad9'} />
          <rect className="cheer-arm left" x="0" y="12" width="6" height="4" fill="#f3c7a1" />
          <rect x="6" y="12" width="10" height="16" fill={i % 3 === 0 ? '#7dff6b' : '#7a5cff'} />
          <rect className="cheer-arm right" x="16" y="12" width="6" height="4" fill="#f3c7a1" />
          <rect x="6" y="28" width="4" height="10" fill="#1a1020" />
          <rect x="12" y="28" width="4" height="10" fill="#1a1020" />
        </g>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} className="confetti" x={12 + i * 26} y="4" width="4" height="4" fill={i % 2 ? '#ffe14a' : '#7dff6b'} />
      ))}
    </svg>
  )
}

function Kick() {
  return (
    <svg className="cheer-svg" viewBox="0 0 160 90">
      <g transform="translate(34 10)">
        <rect x="20" y="2" width="18" height="5" fill="#1a1020" />
        <rect x="20" y="6" width="16" height="10" fill="#f3c7a1" />
        <rect x="32" y="10" width="3" height="3" fill="#1a1020" />
        <rect x="34" y="12" width="4" height="3" fill="#f3c7a1" />
        <rect x="16" y="16" width="20" height="22" fill="#f4f0e6" />
        <rect x="16" y="28" width="20" height="4" fill="#1a1020" />
        <rect x="22" y="32" width="4" height="8" fill="#1a1020" />
        <rect x="8" y="20" width="10" height="5" fill="#f4f0e6" />
        <rect x="4" y="18" width="6" height="6" fill="#f3c7a1" />
        <rect x="34" y="20" width="16" height="5" fill="#f4f0e6" />
        <rect x="48" y="18" width="7" height="7" fill="#f3c7a1" />
        <rect x="14" y="38" width="8" height="16" fill="#f4f0e6" />
        <rect x="8" y="52" width="8" height="14" fill="#f4f0e6" />
        <rect x="2" y="64" width="16" height="5" fill="#f3c7a1" />
        <g transform="translate(24 38)">
          <g className="kick-leg">
            <rect width="8" height="30" fill="#f4f0e6" />
            <rect x="2" y="26" width="16" height="6" fill="#f3c7a1" />
          </g>
        </g>
      </g>
    </svg>
  )
}

function Punches() {
  return (
    <svg className="cheer-svg" viewBox="0 0 160 90">
      <g transform="translate(52 16)">
        <rect x="18" y="0" width="14" height="4" fill="#3a2418" />
        <rect x="18" y="4" width="14" height="8" fill="#f3c7a1" />
        <rect x="21" y="7" width="2" height="2" fill="#1a1020" />
        <rect x="27" y="7" width="2" height="2" fill="#1a1020" />
        <rect x="16" y="14" width="18" height="16" fill="#f3c7a1" />
        <rect x="16" y="30" width="18" height="8" fill="#3d7dff" />
        <rect x="18" y="38" width="6" height="16" fill="#f3c7a1" />
        <rect x="28" y="38" width="6" height="16" fill="#f3c7a1" />
        <g className="jab left">
          <rect x="0" y="16" width="16" height="8" fill="#f3c7a1" />
          <rect x="0" y="14" width="8" height="12" fill="#ff5d4a" />
        </g>
        <g className="jab right">
          <rect x="34" y="20" width="16" height="8" fill="#f3c7a1" />
          <rect x="42" y="18" width="8" height="12" fill="#ff5d4a" />
        </g>
      </g>
    </svg>
  )
}

function WallPunch() {
  return (
    <svg className="cheer-svg" viewBox="0 0 180 90">
      <g className="brick-wall" transform="translate(96 10)">
        <rect width="64" height="70" fill="#c4493a" />
        <rect y="16" width="64" height="3" fill="#7a2e28" />
        <rect y="35" width="64" height="3" fill="#7a2e28" />
        <rect y="54" width="64" height="3" fill="#7a2e28" />
        <rect x="30" width="3" height="16" fill="#7a2e28" />
        <rect x="14" y="19" width="3" height="16" fill="#7a2e28" />
        <rect x="44" y="19" width="3" height="16" fill="#7a2e28" />
        <rect className="brick-chip" x="8" y="36" width="10" height="6" fill="#e7b2a4" />
      </g>
      <g transform="translate(28 22)">
        <rect x="18" y="0" width="16" height="4" fill="#ffe14a" />
        <rect x="17" y="3" width="3" height="6" fill="#ffe14a" />
        <rect x="32" y="3" width="3" height="6" fill="#ffe14a" />
        <rect x="20" y="3" width="12" height="8" fill="#f3c7a1" />
        <rect x="23" y="6" width="2" height="2" fill="#1a1020" />
        <rect x="28" y="6" width="2" height="2" fill="#1a1020" />
        <rect x="18" y="12" width="16" height="20" fill="#ffe14a" />
        <rect x="20" y="32" width="5" height="14" fill="#ffe14a" />
        <rect x="28" y="32" width="5" height="14" fill="#ffe14a" />
        <rect x="30" y="12" width="4" height="34" fill="#1a1020" />
        <g className="wall-fist">
          <rect x="34" y="16" width="22" height="8" fill="#f3c7a1" />
        </g>
      </g>
    </svg>
  )
}

function Levitate() {
  return (
    <svg className="cheer-svg" viewBox="0 0 160 90">
      <g className="crate" transform="translate(78 8)">
        <rect width="22" height="18" fill="#d7a15a" />
        <rect x="2" y="2" width="18" height="14" fill="#f0c27a" />
        <rect x="10" y="2" width="2" height="14" fill="#a56b32" />
      </g>
      <g transform="translate(36 28)">
        <rect x="14" y="0" width="12" height="4" fill="#ffe14a" />
        <rect x="14" y="4" width="12" height="8" fill="#f3c7a1" />
        <rect x="17" y="7" width="2" height="2" fill="#1a1020" />
        <rect x="22" y="7" width="2" height="2" fill="#1a1020" />
        <rect x="12" y="12" width="16" height="22" fill="#efe6cf" />
        <rect x="12" y="20" width="16" height="3" fill="#a56b32" />
        <rect x="8" y="14" width="6" height="12" fill="#efe6cf" />
        <rect x="6" y="0" width="4" height="16" fill="#7dff6b" />
        <rect x="7" y="4" width="2" height="12" fill="#e8ffc4" />
        <rect x="5" y="14" width="6" height="4" fill="#9aa3ad" />
        <g className="lift-hand">
          <rect x="28" y="8" width="14" height="6" fill="#f3c7a1" />
        </g>
        <rect x="14" y="34" width="5" height="14" fill="#1a1020" />
        <rect x="22" y="34" width="5" height="14" fill="#1a1020" />
      </g>
    </svg>
  )
}

function Dumpling() {
  return (
    <svg className="cheer-svg" viewBox="0 0 160 90">
      <g className="dumpling" transform="translate(78 6)">
        <rect width="16" height="12" fill="#f4e2b0" />
        <rect x="2" y="2" width="12" height="8" fill="#fff6d8" />
        <rect x="6" y="4" width="4" height="2" fill="#ff5d8f" />
      </g>
      <g transform="translate(40 24)">
        <rect x="12" y="0" width="6" height="6" fill="#1a1020" />
        <rect x="30" y="0" width="6" height="6" fill="#1a1020" />
        <rect x="16" y="2" width="16" height="12" fill="#fff6d8" />
        <rect x="16" y="6" width="6" height="6" fill="#1a1020" />
        <rect x="26" y="6" width="6" height="6" fill="#1a1020" />
        <rect x="18" y="8" width="2" height="2" fill="#fff6d8" />
        <rect x="28" y="8" width="2" height="2" fill="#fff6d8" />
        <rect x="12" y="14" width="24" height="14" fill="#fff6d8" />
        <rect x="20" y="11" width="8" height="2" fill="#1a1020" />
        <rect x="22" y="13" width="4" height="2" fill="#1a1020" />
        <rect x="23" y="15" width="2" height="2" fill="#1a1020" />
        <rect x="12" y="24" width="24" height="4" fill="#3d8f4a" />
        <rect x="8" y="16" width="6" height="12" fill="#1a1020" />
        <rect x="14" y="32" width="6" height="14" fill="#1a1020" />
        <rect x="26" y="32" width="6" height="14" fill="#1a1020" />
        <g className="toss-hand">
          <rect x="34" y="16" width="10" height="6" fill="#1a1020" />
          <rect x="42" y="16" width="6" height="6" fill="#fff6d8" />
        </g>
      </g>
    </svg>
  )
}
