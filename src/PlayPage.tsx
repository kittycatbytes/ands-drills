import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AccountBar } from './play/AccountBar.tsx'
import { AnswerTools, answersNeedScroll, readAnswerView, storeAnswerView, type AnswerView } from './play/AnswerTools.tsx'
import { BoardView } from './play/BoardView.tsx'
import { Celebrate } from './play/Celebrate.tsx'
import { LevelFlash } from './play/LevelFlash.tsx'
import { PixelBadge } from './play/PixelBadge.tsx'
import { PlayerCorner } from './play/PlayerCorner.tsx'
import { Scoreboard } from './play/Scoreboard.tsx'
import { PlayerModals } from './play/PlayerModals.tsx'
import { celebrationFor, badgeKind, bandLabel, bankLevel, firstMark, rankFor, type Rank } from './play/ranks.ts'
import { BotFollowUp } from './play/BotFollowUp.tsx'
import { visibleCode } from './play/follow-up.ts'
import { flushCareer, rememberPlayer, type Player, type RosterEntry } from './play/api.ts'
import { questionNumber } from './play/question-numbers.ts'
import {
  quizLengths,
  roundByNumber,
  roundsFor,
  sections,
  shuffle,
  type Choice,
  type QuizLength,
  type Round,
  type Topic,
} from './play/rounds.ts'
import { usePlayer } from './play/usePlayer.ts'

type Phase = 'lobby' | 'play' | 'done'

function questionFromPath(): number | null {
  const match = /^\/question\/(\d+)\/?$/.exec(window.location.pathname)
  if (!match) return null
  const number = Number(match[1])
  return Number.isInteger(number) ? number : null
}

function showRun(run: string): string {
  return run
}

function pointsFor(streakBefore: number): number {
  return streakBefore >= 1 ? 150 : 100
}

function complainHref(email: string | null, player: string | null, question: number | null): string {
  const number = question ? `Question ${question} - ` : ''
  const subject = `${email ?? ''} - ${player ?? ''} - ${number}Feedback / Bug Report ADS Drills`
  return `mailto:ctaneyhill@gmail.com?subject=${encodeURIComponent(subject)}`
}

function scrollToStart() {
  document.querySelector('.start-run')?.scrollIntoView({ behavior: 'smooth', block: 'end' })
}

function selectionLabel(topics: readonly Topic[]): string {
  const labels = sections.filter((section) => topics.includes(section.id)).map((section) => section.label)
  if (labels.length === sections.length) return 'All sections'
  return labels.join(', ')
}

export function PlayPage() {
  const [direct, setDirect] = useState(() => questionFromPath() !== null)
  const [phase, setPhase] = useState<Phase>(() => (questionFromPath() ? 'play' : 'lobby'))
  const [selected, setSelected] = useState<Topic[]>(['array'])
  const [length, setLength] = useState<QuizLength>(10)
  const [deck, setDeck] = useState<Round[]>([])
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [roundScore, setRoundScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [misses, setMisses] = useState<Round[]>([])
  const [flash, setFlash] = useState<Rank | null>(null)
  const [boardTick, setBoardTick] = useState(0)
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState('')
  const [modal, setModal] = useState<'create' | 'manage' | null>(null)
  const [openNumber, setOpenNumber] = useState<string | null>(null)
  const [answerView, setAnswerView] = useState<AnswerView>(readAnswerView)
  const [showWrap, setShowWrap] = useState(false)
  const choicesRef = useRef<HTMLDivElement>(null)
  const { career, setCareer, me, setMe, roster, setRoster, google } = usePlayer()
  const clearFlash = useCallback(() => setFlash(null), [])
  const round = deck[index]
  useLayoutEffect(() => {
    const root = choicesRef.current
    if (!root) return
    const measure = () => setShowWrap(answersNeedScroll(root))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [round, answerView.wide, answerView.wrap])
  const toggleAnswerView = useCallback((key: keyof AnswerView) => {
    setAnswerView((current) => {
      const next = { ...current, [key]: !current[key] }
      storeAnswerView(next)
      return next
    })
  }, [])
  const rank = rankFor(career.score, career.roundsPlayed)
  const mark = career.firstTotal ? firstMark(career.firstCorrect ?? 0, career.firstTotal) : null

  function noteRank(beforeScore: number, beforeRounds: number, afterScore: number, afterRounds: number) {
    const before = rankFor(beforeScore, beforeRounds)
    const after = rankFor(afterScore, afterRounds)
    if (after && (!before || after.index > before.index)) setFlash(after)
  }

  useEffect(() => {
    const number = questionFromPath()
    if (number === null) return
    let cancel = false
    void roundByNumber(number).then((found) => {
      if (cancel) return
      if (!found) {
        setStartError(`Question ${number} is not in the bank.`)
        setDirect(false)
        setPhase('lobby')
        return
      }
      setDeck([found])
      setIndex(0)
      setPicked(null)
      setDirect(true)
      setPhase('play')
    })
    return () => {
      cancel = true
    }
  }, [])

  const choices = useMemo(() => (round ? shuffle(round.choices) : []), [round])
  const answered = picked !== null
  const correct = picked === round?.answerId

  function toggle(topic: Topic) {
    setSelected((current) =>
      current.includes(topic) ? current.filter((item) => item !== topic) : [...current, topic],
    )
  }

  function takePlayer(player: Player, nextRoster: RosterEntry[], replaceCareer: boolean) {
    rememberPlayer(player.id)
    setRoster(nextRoster)
    setMe(player)
    if (replaceCareer) {
      setCareer({
        score: player.score,
        roundsPlayed: player.roundsPlayed,
        firstCorrect: player.firstCorrect,
        firstTotal: player.firstTotal,
      })
    } else if (player.displayName) {
      flushCareer(career)
    }
    setBoardTick((tick) => tick + 1)
    setModal(null)
  }

  async function start() {
    if (selected.length === 0 || starting) return
    setStarting(true)
    setStartError('')
    try {
      const pool = await roundsFor(selected, bankLevel(rank), rank !== null)
      setDeck(shuffle(pool).slice(0, Math.min(length, pool.length)))
      setIndex(0)
      setPicked(null)
      setRoundScore(0)
      setCorrectCount(0)
      setStreak(0)
      setBestStreak(0)
      setMisses([])
      setDirect(false)
      if (questionFromPath() !== null) window.history.pushState(null, '', '/')
      setPhase('play')
    } catch (error) {
      setStartError(error instanceof Error ? error.message : 'Could not start.')
    } finally {
      setStarting(false)
    }
  }

  function leaveDirect() {
    setDirect(false)
    setDeck([])
    setPicked(null)
    setPhase('lobby')
    window.history.pushState(null, '', '/')
  }

  function choose(choice: Choice) {
    if (!round || picked) return
    setPicked(choice.id)
    if (direct) return
    if (choice.id === round.answerId) {
      const gained = pointsFor(streak)
      const nextScore = career.score + gained
      noteRank(career.score, career.roundsPlayed, nextScore, career.roundsPlayed)
      setCareer({ ...career, score: nextScore })
      setRoundScore((current) => current + gained)
      setCorrectCount((current) => current + 1)
      setStreak((current) => current + 1)
      setBestStreak((current) => Math.max(current, streak + 1))
    } else {
      setStreak(0)
      setMisses((current) => [...current, round])
    }
  }

  function next() {
    if (index + 1 >= deck.length) {
      const finished = {
        ...career,
        roundsPlayed: career.roundsPlayed + 1,
        firstCorrect: career.roundsPlayed === 0 ? correctCount : career.firstCorrect,
        firstTotal: career.roundsPlayed === 0 ? deck.length : career.firstTotal,
      }
      noteRank(career.score, career.roundsPlayed, finished.score, finished.roundsPlayed)
      setCareer(finished)
      setPhase('done')
      return
    }
    setIndex((current) => current + 1)
    setPicked(null)
  }

  const corner = me?.displayName ? (
    <PlayerCorner
      me={me}
      playerCount={roster.length}
      onSaved={(player) => {
        setMe(player)
        setBoardTick((tick) => tick + 1)
      }}
      onSignedOut={() => {
        setMe(null)
        setRoster([])
      }}
      onNew={() => setModal('create')}
      onManage={() => setModal('manage')}
    />
  ) : null

  const overlay =
    modal && me ? (
      <PlayerModals mode={modal} me={me} roster={roster} onClose={() => setModal(null)} onReady={takePlayer} />
    ) : null

  const activeNumber = phase === 'play' && round ? questionNumber(round.id) : null
  const complain = (
    <a className="complain" href={complainHref(me?.email ?? null, me?.displayName ?? null, activeNumber)}>
      Complain
    </a>
  )

  if (phase === 'lobby') {
    return (
      <section className="play-lobby">
        {corner}
        <h2>Methods</h2>
        <p className="prompt">
          Pick the sections you want in this quiz, and how many questions. You get a value and a line of code, and
          you pick what comes out. Sometimes you get the before and the after, and you pick the line that did it.
        </p>
        <fieldset className="mix-picks">
          <legend>Sections</legend>
          {sections.map((section) => (
            <label key={section.id}>
              <input
                type="checkbox"
                checked={selected.includes(section.id)}
                onChange={() => toggle(section.id)}
              />
              {section.label}
            </label>
          ))}
          <button type="button" className="scroll-down" aria-label="Scroll to Start" onClick={scrollToStart}>
            ↓
          </button>
        </fieldset>
        <AccountBar
          google={google}
          me={me}
          onCreate={() => setModal('create')}
          onSignedOut={() => {
            setMe(null)
            setRoster([])
          }}
        />
        <Scoreboard revision={career.score + career.roundsPlayed + boardTick} />
        <div className="quiz-setup">
          <p className="band-note">{bandLabel(rank)} questions</p>
          <div className="quiz-launch">
            <label>
              Questions
              <select
                value={length}
                onChange={(event) => setLength(Number(event.target.value) as QuizLength)}
              >
                {quizLengths.map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="primary start-run" disabled={selected.length === 0 || starting} onClick={() => void start()}>
              Start
            </button>
          </div>
        </div>
        {startError ? <p className="prompt">{startError}</p> : null}
        {overlay}
        {complain}
      </section>
    )
  }

  if (phase === 'done') {
    const perfect = misses.length === 0
    return (
      <section className="play-done">
        {corner}
        <p className="eyebrow">{selectionLabel(selected)}</p>
        <h2>{perfect ? 'Clear run' : 'Run over'}</h2>
        <p className="score-line">
          <strong>{career.score.toLocaleString()}</strong> points
          <span>this round {roundScore.toLocaleString()}</span>
          <span>best streak {bestStreak}</span>
        </p>
        <p className="rank-line">
          <PixelBadge kind={badgeKind(mark, rank)} size={48} />
          <span>{rank?.label ?? (mark === 'gifted' ? 'Gifted & Talented' : 'Novice')}</span>
          {mark === 'gifted' && rank ? <span>Gifted & Talented</span> : null}
          {mark === 'novice' && rank ? <span>Novice</span> : null}
        </p>
        <Scoreboard revision={career.score + career.roundsPlayed + boardTick} />
        <div className="actions">
          <button type="button" className="primary" onClick={start}>
            Play again
          </button>
          <button type="button" onClick={() => setPhase('lobby')}>
            Change track
          </button>
        </div>
        {flash ? <LevelFlash rank={flash} onDone={clearFlash} /> : null}
        {overlay}
        {complain}
      </section>
    )
  }

  if (!round) {
    return (
      <>
        {direct ? <p className="prompt">Loading question…</p> : null}
        {overlay}
        {complain}
      </>
    )
  }

  const matching = Boolean(round.after)

  return (
    <section className="play-round" aria-labelledby="round-prompt">
      {corner}
      <div className="play-hud">
        <p>
          {selectionLabel(selected)} · {index + 1} of {deck.length}
        </p>
        <p className="pips" aria-hidden="true">
          {deck.map((item, pip) => (
            <span key={item.id} className={pip < index ? 'pip done' : pip === index ? 'pip now' : 'pip'} />
          ))}
        </p>
        <p>
          {rank ? rank.label : 'Novice'} · {career.score.toLocaleString()}
          {streak >= 2 ? <span className="streak"> streak {streak}</span> : null}
        </p>
      </div>
      <p className="topic-chip">{sections.find((section) => section.id === round.topic)?.label}</p>
      {direct ? (
        <button type="button" onClick={leaveDirect}>
          Back
        </button>
      ) : null}
      <h2
        id="round-prompt"
        onClick={() => setOpenNumber((current) => (current === round.id ? null : round.id))}
      >
        {round.prompt}
      </h2>
      {openNumber === round.id ? <p className="question-number">Question {questionNumber(round.id)}</p> : null}
      <div className={matching ? 'stage pair-stage' : 'stage'}>
        {round.before ? <BoardView board={round.before} indexes={round.before.kind === 'array'} /> : null}
        {matching && round.after ? (
          <>
            <p className="stage-arrow" aria-hidden="true">
              →
            </p>
            <BoardView board={round.after} indexes={round.after.kind === 'array'} />
          </>
        ) : null}
      </div>
      <div
        className={`answer-view${answerView.wrap ? ' wrap' : ''}${answerView.wide ? ' wide' : ''}${answerView.light ? ' light' : ''}`}
      >
        {round.code ? <pre className="round-code">{visibleCode(round.code, round.run)}</pre> : null}
        <div className="play-choices" role="group" aria-label="Choices" ref={choicesRef}>
          {choices.map((choice) => {
            const isPicked = picked === choice.id
            const isAnswer = answered && choice.id === round.answerId
            const isWrong = isPicked && choice.id !== round.answerId
            return (
              <button
                key={choice.id}
                type="button"
                className={isAnswer ? 'correct' : isWrong ? 'wrong' : undefined}
                disabled={answered}
                onClick={() => choose(choice)}
              >
                {choice.board ? (
                  <BoardView board={choice.board} indexes={choice.board.kind === 'array'} />
                ) : null}
                {choice.run ? <pre>{showRun(choice.run)}</pre> : null}
              </button>
            )
          })}
        </div>
        <AnswerTools view={answerView} showWrap={showWrap} onToggle={toggleAnswerView} />
      </div>
      {answered && correct && !direct ? (
        <Celebrate key={round.id} kind={celebrationFor(career.score, career.roundsPlayed)} />
      ) : null}
      {answered ? (
        <div className="play-feedback" aria-live="polite">
          <p className={correct ? 'badge pass' : 'badge fail'}>{correct ? 'Yes' : 'Not that one'}</p>
          {correct && !direct ? <p className="streak">+{pointsFor(streak - 1)}</p> : null}
          <p>{round.why}</p>
          {direct ? (
            <BotFollowUp round={round} />
          ) : (
            <button type="button" className="primary" onClick={next}>
              {index + 1 >= deck.length ? 'See the score' : 'Next'}
            </button>
          )}
        </div>
      ) : null}
      {flash ? <LevelFlash rank={flash} onDone={clearFlash} /> : null}
      {overlay}
      {complain}
    </section>
  )
}
