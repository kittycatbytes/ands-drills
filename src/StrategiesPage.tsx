import { useEffect, useState } from 'react'
import { drills } from './drills/index.ts'
import { boundaries, constraintNote, loopSteps, strategies } from './strategies.ts'

export function StrategiesPage({ id }: { id?: string }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(id ? [id] : []))
  const [trackedId, setTrackedId] = useState(id)

  if (trackedId !== id) {
    setTrackedId(id)
    if (id) {
      setOpen((current) => {
        const next = new Set(current)
        next.add(id)
        return next
      })
    }
  }

  useEffect(() => {
    if (!id) return
    document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }, [id])

  function toggle(key: string, isOpen: boolean) {
    setOpen((current) => {
      const next = new Set(current)
      if (isOpen) next.add(key)
      else next.delete(key)
      return next
    })
  }

  return (
    <div className="strategies">
      <section className="panel" aria-labelledby="loop-title">
        <h2 id="loop-title">The 5-step loop</h2>
        <p className="prompt">Run this before you settle into typing. The drill sections follow the same order.</p>
        <ol className="loop">
          {loopSteps.map((step, index) => (
            <li key={step.title}>
              <div className="loop-head">
                <h3>
                  {index + 1}. {step.title}
                </h3>
                <span className="time">{step.minutes}</span>
              </div>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="strategy-title">
        <h2 id="strategy-title">When you see this, start here</h2>
        <p className="prompt">{constraintNote}</p>
        <div className="folds">
          {strategies.map((strategy) => {
            const practice = drills.filter((drill) => drill.strategyId === strategy.id)
            return (
              <details
                key={strategy.id}
                id={strategy.id}
                className="fold"
                open={open.has(strategy.id)}
                onToggle={(event) => toggle(strategy.id, event.currentTarget.open)}
              >
                <summary>
                  <span>
                    {strategy.label}
                    {strategy.added ? <span className="added">Added</span> : null}
                  </span>
                </summary>
                <div className="fold-body strategy-body">
                  <p>
                    <strong>Cue. </strong>
                    {strategy.cue}
                  </p>
                  <p>{strategy.why}</p>
                  <p>{strategy.tradeoff}</p>
                  <p className="beat-label">Sample</p>
                  <pre>{strategy.sample}</pre>
                  <p className="sample-note">{strategy.sampleNote}</p>
                  {practice.length > 0 ? (
                    <p className="practice-links">
                      Walkthrough:{' '}
                      {practice.map((drill, index) => (
                        <span key={drill.id}>
                          {index > 0 ? ', ' : null}
                          <a href={`#/drills/${drill.id}`}>
                            {drill.number}. {drill.title}
                          </a>
                        </span>
                      ))}
                    </p>
                  ) : null}
                </div>
              </details>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="boundary-title">
        <h2 id="boundary-title">Boundaries and bug traps</h2>
        <p className="prompt">
          The core idea can be right and the solution can still fail on an empty input, a pointer that does not
          move, or a pop from an empty structure.
        </p>
        <div className="folds">
          {boundaries.map((item) => (
            <details
              key={item.title}
              id={item.title}
              className="fold"
              open={open.has(item.title)}
              onToggle={(event) => toggle(item.title, event.currentTarget.open)}
            >
              <summary>
                <span>{item.title}</span>
              </summary>
              <div className="fold-body">
                <p>{item.text}</p>
                <pre>{item.sample}</pre>
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
