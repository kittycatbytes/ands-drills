import { apprenticeClips } from './apprentice-clips.ts'
import type { Celebration } from './ranks.ts'

const BOXING = ['jab', 'hook', 'uppercut'] as const
const SWORDS = ['stance', 'slash', 'parry'] as const

export function Celebrate({ kind, beat = 0 }: { kind: Celebration; beat?: number }) {
  const slot = ((beat % 3) + 3) % 3
  return (
    <div className={`cheer-layer cheer-${kind}`} aria-hidden="true">
      {kind === 'cheer' ? <Crowd /> : null}
      {kind === 'kick' ? <ApprenticeClip beat={beat} /> : null}
      {kind === 'punches' ? <Boxing move={BOXING[slot]} /> : null}
      {kind === 'sword' ? <SwordFight move={SWORDS[slot]} /> : null}
      {kind === 'wall' ? <WallPunch /> : null}
      {kind === 'levitate' ? <Levitate /> : null}
      {kind === 'dumpling' ? <Dumpling /> : null}
    </div>
  )
}

function ApprenticeClip({ beat }: { beat: number }) {
  const count = apprenticeClips.length
  const src = count === 0 ? '' : apprenticeClips[((beat % count) + count) % count]
  if (!src) return null
  return <img className="cheer-clip" src={src} alt="" />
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

const INK = '#1a1020'
const SKIN = '#f3c7a1'
const RED = '#e24b4b'
const GLOVE = '#ff5d4a'


function Ring() {
  return (
    <>
      <rect width="320" height="96" fill="#16325c" />
      {Array.from({ length: 16 }, (_, index) => (
        <rect key={index} x={12 + index * 19} y={6 + (index % 3) * 5} width="7" height="7" fill={index % 2 ? '#ffe14a' : '#f4f0e6'} />
      ))}
      <rect y="58" width="320" height="30" fill="#3d7dff" />
      <rect y="50" width="320" height="3" fill="#f4f0e6" />
      <rect y="66" width="320" height="3" fill={RED} />
      <rect y="80" width="320" height="3" fill="#f4f0e6" />
      <rect x="34" y="22" width="6" height="66" fill="#d7d2ea" />
      <rect x="280" y="22" width="6" height="66" fill="#d7d2ea" />
    </>
  )
}

function Boxer({ x, shorts, chin }: { x: number; shorts: string; chin?: boolean }) {
  return (
    <g transform={`translate(${x} ${chin ? 16 : 24})`}>
      <rect x="10" y="0" width="14" height="12" fill={SKIN} />
      <rect x="12" y="4" width="3" height="3" fill={INK} />
      <rect x="18" y="4" width="3" height="3" fill={INK} />
      <rect x="8" y="12" width="18" height="16" fill={SKIN} />
      <rect x="8" y="24" width="18" height="6" fill={shorts} />
      <rect x="10" y="30" width="6" height="16" fill={SKIN} />
      <rect x="18" y="30" width="6" height="16" fill={SKIN} />
      <rect x="8" y="44" width="8" height="4" fill={GLOVE} />
      <rect x="18" y="44" width="8" height="4" fill={INK} />
    </g>
  )
}

function Boxing({ move }: { move: (typeof BOXING)[number] }) {
  return (
    <svg className="cheer-svg ring-svg bout-kick" viewBox="0 0 320 96">
      <Ring />
      {move === 'jab' ? (
        <>
          <g className="bout-down">
            <Boxer x={78} shorts="#e2b15a" />
            <rect x="100" y="40" width="12" height="10" fill={GLOVE} />
            <Boxer x={168} shorts={RED} />
            <rect x="160" y="36" width="12" height="10" fill={GLOVE} />
          </g>
          <g className="bout-round">
            <Boxer x={78} shorts="#e2b15a" />
            <rect x="108" y="36" width="58" height="10" fill={SKIN} />
            <rect x="156" y="32" width="16" height="14" fill={GLOVE} />
            <Boxer x={176} shorts={RED} chin />
          </g>
        </>
      ) : null}
      {move === 'hook' ? (
        <>
          <g className="bout-down">
            <Boxer x={78} shorts="#e2b15a" />
            <Boxer x={168} shorts={RED} />
            <rect x="160" y="34" width="12" height="10" fill={GLOVE} />
          </g>
          <g className="bout-round">
            <Boxer x={86} shorts="#e2b15a" />
            <rect x="112" y="28" width="62" height="12" fill={GLOVE} />
            <Boxer x={178} shorts={RED} chin />
            <rect x="168" y="30" width="14" height="12" fill={GLOVE} />
          </g>
        </>
      ) : null}
      {move === 'uppercut' ? (
        <>
          <g className="bout-down">
            <Boxer x={78} shorts="#e2b15a" />
            <rect x="96" y="48" width="12" height="12" fill={GLOVE} />
            <Boxer x={168} shorts={RED} />
          </g>
          <g className="bout-round">
            <Boxer x={78} shorts="#e2b15a" />
            <rect x="108" y="28" width="12" height="36" fill={SKIN} />
            <rect x="102" y="18" width="16" height="14" fill={GLOVE} />
            <Boxer x={168} shorts={RED} chin />
          </g>
        </>
      ) : null}
      <rect className="bout-spark" x="150" y="34" width="8" height="8" fill="#ffe14a" />
    </svg>
  )
}


const YELLOW = '#f5c400'

function Hall() {
  return (
    <>
      <rect width="320" height="96" fill="#2a1a14" />
      <rect y="62" width="320" height="34" fill="#c4a574" />
      <rect y="62" width="320" height="3" fill="#8a6239" />
      {Array.from({ length: 8 }, (_, index) => (
        <rect key={index} x={index * 40} y="65" width="2" height="31" fill="#8a6239" />
      ))}
      <rect x="18" y="8" width="70" height="36" fill="#3a2418" />
      <rect x="232" y="8" width="70" height="36" fill="#3a2418" />
    </>
  )
}

function YellowSuit({ x, wide }: { x: number; wide?: boolean }) {
  return (
    <g transform={`translate(${x} 22)`}>
      <rect x="12" y="0" width="14" height="8" fill={YELLOW} />
      <rect x="14" y="2" width="10" height="7" fill={SKIN} />
      <rect x="15" y="4" width="2" height="2" fill={INK} />
      <rect x="8" y="10" width="18" height="18" fill={YELLOW} />
      <rect x="8" y="10" width="4" height="18" fill={INK} />
      <rect x={wide ? 2 : 10} y="28" width="7" height="18" fill={YELLOW} />
      <rect x={wide ? 22 : 16} y="28" width="7" height="18" fill={YELLOW} />
      <rect x={wide ? 0 : 8} y="44" width="10" height="4" fill={YELLOW} />
      <rect x={wide ? 22 : 16} y="44" width="10" height="4" fill={INK} />
    </g>
  )
}

function DarkSuit({ x, back }: { x: number; back?: boolean }) {
  return (
    <g transform={`translate(${x} ${back ? 18 : 24})`}>
      <rect x="10" y="0" width="12" height="8" fill={INK} />
      <rect x="12" y="2" width="8" height="6" fill={SKIN} />
      <rect x="8" y="10" width="16" height="18" fill="#1c1c1c" />
      <rect x="12" y="12" width="6" height="10" fill="#f4f0e6" />
      <rect x="10" y="28" width="6" height="16" fill="#1c1c1c" />
      <rect x="18" y="28" width="6" height="16" fill="#1c1c1c" />
      <rect x="8" y="42" width="8" height="4" fill={INK} />
      <rect x="18" y="42" width="8" height="4" fill={INK} />
    </g>
  )
}

function SwordFight({ move }: { move: (typeof SWORDS)[number] }) {
  return (
    <svg className="cheer-svg hall-svg bout-kick" viewBox="0 0 320 96">
      <Hall />
      {move === 'stance' ? (
        <>
          <g className="bout-down">
            <YellowSuit x={70} />
            <rect x="96" y="28" width="4" height="30" fill="#d7d2ea" />
            <rect x="94" y="52" width="8" height="5" fill="#8a6239" />
            <DarkSuit x={176} />
          </g>
          <g className="bout-round">
            <YellowSuit x={70} wide />
            <rect x="40" y="30" width="8" height="6" fill={SKIN} />
            <rect x="100" y="34" width="4" height="26" fill="#d7d2ea" />
            <rect x="98" y="56" width="8" height="5" fill="#8a6239" />
            <DarkSuit x={176} />
          </g>
        </>
      ) : null}
      {move === 'slash' ? (
        <>
          <g className="bout-down">
            <YellowSuit x={64} wide />
            <rect x="90" y="30" width="28" height="5" fill="#d7d2ea" />
            <DarkSuit x={180} />
          </g>
          <g className="bout-round">
            <YellowSuit x={64} wide />
            <rect x="88" y="32" width="108" height="6" fill="#d7d2ea" />
            <rect x="86" y="30" width="8" height="10" fill="#8a6239" />
            <DarkSuit x={188} back />
          </g>
        </>
      ) : null}
      {move === 'parry' ? (
        <>
          <g className="bout-down">
            <YellowSuit x={58} wide />
            <rect x="84" y="36" width="36" height="5" fill="#d7d2ea" />
            <DarkSuit x={176} />
            <rect x="168" y="28" width="5" height="28" fill="#d7d2ea" />
          </g>
          <g className="bout-round">
            <YellowSuit x={58} wide />
            <rect x="84" y="34" width="78" height="6" fill="#d7d2ea" />
            <DarkSuit x={168} />
            <rect x="150" y="20" width="6" height="40" fill="#c4493a" />
            <rect className="bout-spark" x="146" y="32" width="10" height="10" fill="#ffe14a" />
          </g>
        </>
      ) : null}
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
