import { useState } from 'react'
import { drills, drillsById } from './drills/index.ts'
import { Speech } from './speech.tsx'
import { strategiesById } from './strategies.ts'
import { sectionMinutes, type StrategyId } from './types.ts'

export function DrillPage({ id }: { id: string }) {
  const drill = drillsById[id]
  const [picked, setPicked] = useState<StrategyId | null>(null)

  if (!drill) {
    return (
      <section className="index">
        <h2>That drill is not in this set.</h2>
        <p>
          <a href="#/drills">Back to the drills</a>
        </p>
      </section>
    )
  }

  const position = drills.findIndex((item) => item.id === drill.id)
  const previous = drills[(position - 1 + drills.length) % drills.length]
  const next = drills[(position + 1) % drills.length]
  const answered = picked !== null
  const strategy = strategiesById[drill.strategyId]

  return (
    <article className="drill" data-revealed={answered ? 'true' : 'false'}>
      <p className="progress">
        <a href="#/drills">All drills</a>
        <span>
          {position + 1} of {drills.length}
        </span>
      </p>
      <p className="meta-row">
        <span className={`difficulty ${drill.difficulty.toLowerCase()}`}>{drill.difficulty}</span>
        <a
          href={`https://leetcode.com/problems/${drill.slug}/`}
          rel="noreferrer"
        >
          LeetCode {drill.number}
        </a>
      </p>
      <h2>{drill.title}</h2>
      <p className="prompt">{drill.prompt}</p>

      <section className="quiz" aria-labelledby="quiz-label">
        <h3 id="quiz-label">Which strategy do you use?</h3>
        <p className="quiz-note">Pick before you open the walkthrough. The cues are hypotheses, and this problem has one target.</p>
        <div className="quiz-choices" role="group" aria-label="Strategy choices">
          {drill.choices.map((choiceId) => {
            const choice = strategiesById[choiceId]
            const isPicked = picked === choiceId
            const isAnswer = answered && choiceId === drill.strategyId
            const isWrong = isPicked && choiceId !== drill.strategyId
            return (
              <button
                key={choiceId}
                type="button"
                className={isAnswer ? 'correct' : isWrong ? 'wrong' : undefined}
                aria-pressed={isPicked}
                disabled={answered}
                onClick={() => setPicked(choiceId)}
              >
                {choice.label}
              </button>
            )
          })}
        </div>
        {answered ? (
          <div className="quiz-result" aria-live="polite">
            <p>
              {picked === drill.strategyId ? 'That is the one.' : 'Not this time.'} Use{' '}
              <a href={`#/strategies/${strategy.id}`}>
                <strong>{strategy.label}</strong>
              </a>
              .
            </p>
            <Speech paragraphs={drill.why} />
            <button type="button" className="text-button" onClick={() => setPicked(null)}>
              Try the quiz again
            </button>
          </div>
        ) : null}
      </section>

      <div className="folds">
        {drill.sections.map((section) => (
          <details key={section.title} className="fold">
            <summary>
              <span>{section.title}</span>
              <span className="time">{sectionMinutes[section.title]}</span>
            </summary>
            <div className="fold-body">
              {section.beats.map((beat) => (
                <details key={beat.title} className="fold beat">
                  <summary>
                    <span>{beat.title}</span>
                    {beat.minutes ? <span className="time">{beat.minutes}</span> : null}
                  </summary>
                  <div className="beat-body">
                    <div>
                      <p className="beat-label">Say</p>
                      <Speech paragraphs={beat.say} />
                    </div>
                    {beat.write ? (
                      <div>
                        <p className="beat-label">Write</p>
                        <pre>{beat.write}</pre>
                      </div>
                    ) : null}
                  </div>
                </details>
              ))}
            </div>
          </details>
        ))}
      </div>

      <nav className="pager" aria-label="More drills">
        <a href={`#/drills/${previous.id}`}>Previous · {previous.title}</a>
        <a href={`#/drills/${next.id}`}>Next · {next.title}</a>
      </nav>
    </article>
  )
}
