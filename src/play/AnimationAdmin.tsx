import { useState, type CSSProperties, type ReactNode } from 'react'
import { BigOBonus } from './BigOBonus.tsx'
import { SpeedFlash } from './SpeedFlash.tsx'
import { apprenticeClips } from './apprentice-clips.ts'
import { journeymanClips } from './journeyman-clips.ts'
import { Celebrate } from './Celebrate.tsx'
import { PixelBadge } from './PixelBadge.tsx'
import type { Rank } from './ranks.ts'

const RANK_SAMPLE: Rank = {
  index: 3,
  title: 'Journeyman',
  label: 'Journeyman I',
  family: 'journeyman',
}

type Sequence = {
  number: number
  name: string
  when: string
  view: ReactNode
  scene?: boolean
}

const listed: Sequence[] = [
  {
    number: 1,
    name: 'Point pop',
    when: 'A correct answer worth 100. Pops once, then stays.',
    view: <p className="gain">+100</p>,
  },
  {
    number: 2,
    name: 'Combo point pop',
    when: 'A correct answer on a streak of 2 or more. Same pop, accent color, with the combo line.',
    view: (
      <p className="gain combo">
        +150
        <span>combo 2</span>
      </p>
    ),
  },
  {
    number: 3,
    name: 'Checkpoint banner',
    when: 'Score crosses a 1,500-point beat and no rank-up happens. On screen for 1.6 seconds.',
    view: (
      <div className="checkpoint-flash" role="status">
        <p>Checkpoint</p>
        <p className="checkpoint-title">Spark</p>
      </div>
    ),
  },
  {
    number: 4,
    name: 'Rank-up flash',
    when: 'A gain crosses a rank threshold. The badge pops, then the overlay stays for 2.2 seconds. Rank-up replaces the checkpoint banner.',
    view: (
      <div className="level-flash" role="status">
        <div>
          <PixelBadge kind={RANK_SAMPLE.family} size={180} />
          <p className="rank-label">{RANK_SAMPLE.label}</p>
        </div>
      </div>
    ),
  },
  {
    number: 5,
    name: 'Crowd cheer',
    when: 'Correct answer before the first round is finished. Arms wave and confetti falls, looping.',
    view: <Celebrate kind="cheer" />,
    scene: true,
  },
  ...apprenticeClips.map((src, index) => ({
    number: 0,
    name: `Apprentice ${index + 1}`,
    when: 'Correct answer at Apprentice. Clips in src/play/clips/apprentice play in filename order, one per correct answer.',
    view: <img className="cheer-clip" src={src} alt="" />,
    scene: true,
  })),
  ...journeymanClips.map((src, index) => ({
    number: 0,
    name: `Journeyman ${index + 1}`,
    when: 'Correct answer at Journeyman. Clips in src/play/clips/journeyman play in filename order, one per correct answer.',
    view: <img className="cheer-clip" src={src} alt="" />,
    scene: true,
  })),
  {
    number: 12,
    name: 'Beatrixy stance',
    when: 'First correct answer at Artisan, then every third after that. Wide stance, sword held ready.',
    view: <Celebrate kind="sword" beat={0} />,
    scene: true,
  },
  {
    number: 13,
    name: 'Beatrixy slash',
    when: 'Second correct answer at Artisan, then every third after that. The blade leaves her hand and reaches the other fighter.',
    view: <Celebrate kind="sword" beat={1} />,
    scene: true,
  },
  {
    number: 14,
    name: 'Beatrixy parry',
    when: 'Third correct answer at Artisan, then every third after that. The two blades meet.',
    view: <Celebrate kind="sword" beat={2} />,
    scene: true,
  },
  {
    number: 15,
    name: 'Punch into a brick wall',
    when: 'The earlier Artisan scene. It stays on this page.',
    view: <Celebrate kind="wall" />,
    scene: true,
  },
  {
    number: 16,
    name: 'Crate lift',
    when: 'Correct answer at Master. The crate rises and the lifting hand follows, looping.',
    view: <Celebrate kind="levitate" />,
    scene: true,
  },
  {
    number: 17,
    name: 'Dumpling toss',
    when: 'Correct answer at Grandmaster. The dumpling is tossed and the hand follows, looping.',
    view: <Celebrate kind="dumpling" />,
    scene: true,
  },
  {
    number: 18,
    name: 'BONUS title',
    when: 'After any answered question that has a Big O bonus. Fades in and out three times, one second each, then stays visible.',
    view: <p className="bonus-title">BONUS</p>,
  },
  {
    number: 19,
    name: 'BONUS burst',
    when: 'Plays with the BONUS title. Ten squares shoot out once.',
    view: (
      <div className="bonus">
        <div className="bonus-burst" aria-hidden="true">
          {Array.from({ length: 10 }, (_, index) => (
            <span key={index} style={{ '--i': index } as CSSProperties} />
          ))}
        </div>
        <p className="bonus-title">BONUS</p>
        <p className="bonus-ask">Calculate Big O Notation</p>
      </div>
    ),
  },
  {
    number: 20,
    name: 'BONUS right answer',
    when: 'The player picks the right Big O bound. That choice flashes green twice. A miss does not play this.',
    view: (
      <div className="bonus-choices">
        <button type="button" className="correct got-it">
          O(n)
        </button>
      </div>
    ),
  },
  {
    number: 21,
    name: 'Full bonus',
    when: 'The live bonus block. Title, burst, and the green flash after a right pick. This one is interactive.',
    view: <BigOBonus answer="O(n)" why="One pass from the start of the list to the end." />,
  },
  {
    number: 22,
    name: 'SUPER SPEEDY!',
    when: 'A correct Array, Matrix, Set, or Map answer in under 4 seconds. The words flash, then +500. Under 6 seconds says SPEEDY! and +250.',
    view: <SpeedFlash label="SUPER SPEEDY!" points={500} />,
  },
]

const SEQUENCES = listed.map((item, index) => ({ ...item, number: index + 1 }))

function SequenceCard({ item }: { item: Sequence }) {
  const [run, setRun] = useState(0)
  return (
    <li className="anim-card" id={`animation-${item.number}`}>
      <div className="anim-head">
        <h3>
          <span>{item.number}</span>
          {item.name}
        </h3>
        <button type="button" onClick={() => setRun((current) => current + 1)}>
          Replay
        </button>
      </div>
      <p>{item.when}</p>
      <div className={`anim-stage${item.scene ? ' anim-stage-scene' : ''}`} key={run}>
        {item.view}
      </div>
    </li>
  )
}

export function AnimationAdmin() {
  return (
    <section className="anim-admin">
      <h2>Animation review</h2>
      <p className="anim-lead">
        Each sequence has a number. Replay restarts that one. Refer to the number when you want a change.
      </p>
      <ol className="anim-list">
        {SEQUENCES.map((item) => (
          <SequenceCard key={item.number} item={item} />
        ))}
      </ol>
    </section>
  )
}
