import { useMemo, useState, type CSSProperties } from 'react'
import { bigOChoices } from './principles.ts'
import { playGrow } from './sound.ts'

function shuffleChoices(answer: string): string[] {
  const choices = [...bigOChoices()]
  let seed = 0
  for (let index = 0; index < answer.length; index += 1) seed = (seed + answer.charCodeAt(index) * (index + 1)) % 97
  for (let index = choices.length - 1; index > 0; index -= 1) {
    seed = (seed * 17 + 5) % 97
    const swap = seed % (index + 1)
    const current = choices[index]
    choices[index] = choices[swap]
    choices[swap] = current
  }
  return choices
}

export function BigOBonus({ answer, why }: { answer: string; why: string }) {
  const choices = useMemo(() => shuffleChoices(answer), [answer])
  const [picked, setPicked] = useState<string | null>(null)

  return (
    <div className="bonus" role="group" aria-label="Bonus">
      <div className="bonus-burst" aria-hidden="true">
        {Array.from({ length: 10 }, (_, index) => (
          <span key={index} style={{ '--i': index } as CSSProperties} />
        ))}
      </div>
      <p className="bonus-title">BONUS</p>
      <p className="bonus-ask">Calculate Big O Notation</p>
      <div className="bonus-choices">
        {choices.map((choice) => {
          const gotIt = picked === answer
          const isAnswer = picked !== null && choice === answer
          const isWrong = picked === choice && choice !== answer
          const mark = isWrong ? 'wrong' : isAnswer ? (gotIt ? 'correct got-it' : 'correct') : undefined
          return (
            <button
              key={choice}
              type="button"
              disabled={picked !== null}
              className={mark}
              onClick={() => {
                setPicked(choice)
                if (choice === answer) playGrow()
              }}
            >
              {choice}
            </button>
          )
        })}
      </div>
      {picked ? <p className="bonus-why">{why}</p> : null}
    </div>
  )
}
