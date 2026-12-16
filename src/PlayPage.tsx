import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AccountBar } from './play/AccountBar.tsx'
import { AnswerTools, answersNeedScroll, readAnswerView, storeAnswerView, type AnswerView } from './play/AnswerTools.tsx'
import { BigOBonus } from './play/BigOBonus.tsx'
import { BoardView } from './play/BoardView.tsx'
import { Celebrate } from './play/Celebrate.tsx'
import { CheckpointFlash } from './play/CheckpointFlash.tsx'
import { LevelFlash } from './play/LevelFlash.tsx'
import { PixelBadge } from './play/PixelBadge.tsx'
import { PlayerCorner } from './play/PlayerCorner.tsx'
import { Scoreboard } from './play/Scoreboard.tsx'
import { PlayerModals } from './play/PlayerModals.tsx'
import { claimGuestBest, claimGuestSections, readBest, readSectionCounts, recordSection, writeBest } from './play/progress.ts'
import {
  celebrationFor,
  badgeKind,
  bandLabel,
  bankLevel,
  beltFor,
  checkpointIndex,
  checkpointTitle,
  crossedCheckpoint,
  firstMark,
  PERFECT_BONUS,
  pointsUntilCheckpoint,
  speedBonus,
  rankFor,
  type Rank,
} from './play/ranks.ts'
import { SpeedFlash } from './play/SpeedFlash.tsx'
import { playCheckpoint, playCorrect, playGrow, playPerfect } from './play/sound.ts'
import { BotFollowUp } from './play/BotFollowUp.tsx'
import { inputSetup } from './play/board.ts'
import { flushCareer, rememberPlayer, type Player, type RosterEntry } from './play/api.ts'
import { bigOFor, isEdgeTag, principleTags, recursionSteps } from './play/principles.ts'
import { questionNumber } from './play/question-numbers.ts'
import {
  quizLengths,
  roundByNumber,
  choosesCode,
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

function pointsFor(streakBefore: number): number {
  return streakBefore >= 1 ? 150 : 100
}

function rankMoved(beforeScore: number, beforeRounds: number, afterScore: number, afterRounds: number): boolean {
  const before = rankFor(beforeScore, beforeRounds)
  const after = rankFor(afterScore, afterRounds)
  return Boolean(after && (!before || after.index > before.index))
}

function checkpointLine(score: number): string {
  return `${pointsUntilCheckpoint(score).toLocaleString()} to ${checkpointTitle(checkpointIndex(score) + 1)}`
}

function complainHref(email: string | null, player: string | null, question: number | null): string {
  const number = question ? `Question ${question} - ` : ''
  const subject = `${email ?? ''} - ${player ?? ''} - ${number}Feedback / Bug Report ADS Drills`
  return `mailto:ctaneyhill@gmail.com?subject=${encodeURIComponent(subject)}`
}

function scrollToStart() {
  document.querySelector('.start-run')?.scrollIntoView({ behavior: 'smooth', block: 'end' })
}

function selectionLabel(topics: readonly Topic[]) {
  const picked = sections.filter((section) => topics.includes(section.id))
  if (picked.length === sections.length) return 'All sections'
  return picked.map((section, index) => (
    <span key={section.id}>
      {index > 0 ? ', ' : null}
      <span className={section.id === 'function' ? 'keep-case' : undefined}>{section.label}</span>
    </span>
  ))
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
  const [speed, setSpeed] = useState<{ label: string; points: number } | null>(null)
  const shownAt = useRef(0)
  const [checkpoint, setCheckpoint] = useState<string | null>(null)
  const [sectionCounts, setSectionCounts] = useState<Record<string, number>>(() => readSectionCounts(null))
  const [progressId, setProgressId] = useState<string | null>(null)
  const [promotions, setPromotions] = useState<string[]>([])
  const [bestRound, setBestRound] = useState(() => readBest(null))
  const [bestNote, setBestNote] = useState<'new' | 'kept' | null>(null)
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
  const clearCheckpoint = useCallback(() => setCheckpoint(null), [])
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

  function celebrateGain(
    beforeScore: number,
    beforeRounds: number,
    afterScore: number,
    afterRounds: number,
    streakNow: number | null,
  ) {
    const ranked = rankMoved(beforeScore, beforeRounds, afterScore, afterRounds)
    noteRank(beforeScore, beforeRounds, afterScore, afterRounds)
    const step = crossedCheckpoint(beforeScore, afterScore)
    if (step && !ranked) setCheckpoint(checkpointTitle(step))
    if (ranked || (streakNow == null && afterScore > beforeScore)) playPerfect()
    else if (step) playCheckpoint()
    else if (streakNow != null) playCorrect(streakNow)
  }

  const activeId = me?.id ?? null
  if (activeId !== progressId) {
    if (activeId) {
      claimGuestSections(activeId)
      claimGuestBest(activeId)
    }
    setProgressId(activeId)
    setSectionCounts(readSectionCounts(activeId))
    setBestRound(readBest(activeId))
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

  useLayoutEffect(() => {
    shownAt.current = performance.now()
    setSpeed(null)
  }, [round?.id])

  const choices = useMemo(() => (round ? shuffle(round.choices) : []), [round])
  const tags = round ? principleTags(round) : []
  const steps = useMemo(
    () => (round ? recursionSteps(inputSetup(round.input), round.code) : null),
    [round],
  )
  const bonus = round ? bigOFor(round) : null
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
      setPromotions([])
      setBestNote(null)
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
    const bonus =
      choice.id === round.answerId ? speedBonus(round.topic, performance.now() - shownAt.current) : null
    setSpeed(bonus)
    setPicked(choice.id)
    if (bonus) playGrow()
    if (direct) return
    if (choice.id === round.answerId) {
      const gained = pointsFor(streak) + (bonus?.points ?? 0)
      const nextScore = career.score + gained
      const nextStreak = streak + 1
      celebrateGain(career.score, career.roundsPlayed, nextScore, career.roundsPlayed, nextStreak)
      const beforeBelt = beltFor(sectionCounts[round.topic] ?? 0)
      const counts = recordSection(me?.id ?? null, round.topic)
      setSectionCounts(counts)
      const afterBelt = beltFor(counts[round.topic] ?? 0)
      if (beforeBelt.label !== afterBelt.label) {
        const label = sections.find((section) => section.id === round.topic)?.label ?? round.topic
        setPromotions((current) => [...current, `${label} is ${afterBelt.label}`])
      }
      setCareer({ ...career, score: nextScore })
      setRoundScore((current) => current + gained)
      setCorrectCount((current) => current + 1)
      setStreak(nextStreak)
      setBestStreak((current) => Math.max(current, nextStreak))
    } else {
      setStreak(0)
      setMisses((current) => [...current, round])
    }
  }

  function next() {
    if (index + 1 >= deck.length) {
      const bonus = misses.length === 0 && deck.length > 0 ? PERFECT_BONUS : 0
      const roundTotal = roundScore + bonus
      const finished = {
        ...career,
        score: career.score + bonus,
        roundsPlayed: career.roundsPlayed + 1,
        firstCorrect: career.roundsPlayed === 0 ? correctCount : career.firstCorrect,
        firstTotal: career.roundsPlayed === 0 ? deck.length : career.firstTotal,
      }
      celebrateGain(career.score, career.roundsPlayed, finished.score, finished.roundsPlayed, null)
      const previousBest = readBest(me?.id ?? null)
      if (roundTotal > previousBest) {
        writeBest(me?.id ?? null, roundTotal)
        setBestRound(roundTotal)
        setBestNote('new')
      } else {
        setBestRound(previousBest)
        setBestNote('kept')
      }
      if (bonus) setRoundScore(roundTotal)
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
        <Scoreboard revision={career.score + career.roundsPlayed + boardTick} chase={me?.displayName ? career.score : null} />
        <div className="quiz-setup">
          <p className="band-note">
            {bandLabel(rank)} questions
            <span className="checkpoint-note">{checkpointLine(career.score)}</span>
          </p>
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
        <h2>{perfect ? 'Clear run' : 'Round complete'}</h2>
        {perfect ? <p className="perfect-banner">Perfect · +{PERFECT_BONUS.toLocaleString()}</p> : null}
        {bestNote === 'new' ? <p className="best-note">New best</p> : null}
        {promotions.map((line) => (
          <p key={line} className="belt-up">
            {line}
          </p>
        ))}
        <p className="score-line">
          <strong>{career.score.toLocaleString()}</strong> points
          <span>this round {roundScore.toLocaleString()}</span>
          <span>best streak {bestStreak}</span>
          {bestNote === 'kept' ? <span>best round {bestRound.toLocaleString()}</span> : null}
        </p>
        <ul className="section-belts">
          {[...new Set(deck.map((item) => item.topic))].map((topic) => {
            const label = sections.find((section) => section.id === topic)?.label ?? topic
            return (
              <li key={topic}>
                {label} · {beltFor(sectionCounts[topic] ?? 0).label}
              </li>
            )
          })}
        </ul>
        <p className="rank-line">
          <PixelBadge kind={badgeKind(mark, rank)} size={48} />
          <span>{rank?.label ?? (mark === 'gifted' ? 'Gifted & Talented' : 'Novice')}</span>
          {mark === 'gifted' && rank ? <span>Gifted & Talented</span> : null}
          {mark === 'novice' && rank ? <span>Novice</span> : null}
        </p>
        <Scoreboard revision={career.score + career.roundsPlayed + boardTick} chase={me?.displayName ? career.score : null} />
        <div className="actions">
          <button type="button" className="primary" onClick={start}>
            Play again
          </button>
          <button type="button" onClick={() => setPhase('lobby')}>
            Change track
          </button>
        </div>
        {flash ? <LevelFlash rank={flash} onDone={clearFlash} /> : null}
        {checkpoint ? <CheckpointFlash title={checkpoint} onDone={clearCheckpoint} /> : null}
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

  const matching = choosesCode(round)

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
          {streak >= 2 ? <span className="streak">combo {streak}</span> : null}
          <span className="checkpoint-note">{checkpointLine(career.score)}</span>
        </p>
      </div>
      <p className="topic-chip">
        <span className={round.topic === 'function' ? 'keep-case' : undefined}>
          {sections.find((section) => section.id === round.topic)?.label}
        </span>
        {' · '}
        {beltFor(sectionCounts[round.topic] ?? 0).label}
      </p>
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
        <BoardView board={round.input} indexes={round.input.kind === 'array'} />
        {matching ? (
          <>
            <p className="stage-arrow" aria-hidden="true">
              →
            </p>
            <BoardView board={round.answer} indexes={round.answer.kind === 'array'} />
          </>
        ) : null}
      </div>
      <div
        className={`answer-view${answerView.wrap ? ' wrap' : ''}${answerView.wide ? ' wide' : ''}${answerView.light ? ' light' : ''}`}
      >
        {matching ? null : <pre className="round-code">{round.code}</pre>}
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
                {choice.value ? (
                  <BoardView board={choice.value} indexes={choice.value.kind === 'array'} />
                ) : null}
                {choice.code ? <pre>{choice.code}</pre> : null}
              </button>
            )
          })}
        </div>
        <div className="answer-meta">
          <AnswerTools
            view={answerView}
            showWrap={showWrap}
            snippet={`${inputSetup(round.input)}\n${round.code}`}
            onToggle={toggleAnswerView}
          />
          <ul className="principle-tags">
            {tags.map((tag) => (
              <li key={tag} className={isEdgeTag(tag) ? 'edge' : undefined}>
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {answered && correct && !direct ? (
        <Celebrate key={round.id} kind={celebrationFor(career.score, career.roundsPlayed)} beat={correctCount - 1} />
      ) : null}
      {answered ? (
        <div className="play-feedback" aria-live="polite">
          <p className={correct ? 'badge pass' : 'badge fail'}>{correct ? 'Yes' : 'Not that one'}</p>
          {correct && !direct ? (
            <p className={streak >= 2 ? 'gain combo' : 'gain'}>
              +{pointsFor(streak - 1) + (speed?.points ?? 0)}
              {streak >= 2 ? <span>combo {streak}</span> : null}
            </p>
          ) : null}
          <p>{round.why}</p>
          {steps ? (
            <ol className="recur-steps">
              {steps.map((step, stepIndex) => (
                <li key={`${stepIndex}-${step}`}>{step}</li>
              ))}
            </ol>
          ) : null}
          {bonus ? <BigOBonus key={round.id} answer={bonus.answer} why={bonus.why} /> : null}
          {direct ? (
            <BotFollowUp round={round} />
          ) : (
            <button type="button" className="primary" onClick={next}>
              {index + 1 >= deck.length ? 'See the score' : 'Next'}
            </button>
          )}
        </div>
      ) : null}
      {speed ? <SpeedFlash label={speed.label} points={speed.points} /> : null}
      {flash ? <LevelFlash rank={flash} onDone={clearFlash} /> : null}
      {checkpoint ? <CheckpointFlash title={checkpoint} onDone={clearCheckpoint} /> : null}
      {overlay}
      {complain}
    </section>
  )
}
