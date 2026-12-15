import { sameBoard, valueToBoard, type Board } from '../src/play/board.ts'
import { rounds } from '../src/play/rounds.ts'

let failed = 0

function fail(message: string) {
  failed += 1
  console.error(message)
}

async function execute(setup: string, run: string): Promise<unknown> {
  const value: unknown = new Function(`${setup}\n${run}`)()
  if (value && typeof value === 'object' && typeof (value as Promise<unknown>).then === 'function') {
    return await value
  }
  return value
}

async function draw(setup: string, run: string): Promise<Board | null> {
  try {
    return valueToBoard(await execute(setup, run))
  } catch {
    return null
  }
}

const ids = new Set<string>()

for (const round of rounds) {
  if (ids.has(round.id)) fail(`duplicate round ${round.id}`)
  ids.add(round.id)
  if ((round.level ?? 0) === 0 && round.choices.length !== 3) fail(`${round.id} needs 3 choices`)
  if ((round.level ?? 0) > 0 && round.choices.length !== 4) fail(`${round.id} needs 4 choices`)
  if (new Set(round.choices.map((choice) => choice.id)).size !== round.choices.length) {
    fail(`${round.id} repeats a choice`)
  }
  const answer = round.choices.find((choice) => choice.id === round.answerId)
  if (!answer) {
    fail(`${round.id} answer is missing`)
    continue
  }

  if (round.run) {
    const actual = await draw(round.setup, round.run)
    if (!actual || !answer.board || !sameBoard(actual, answer.board)) {
      fail(`${round.id} result\n${JSON.stringify(actual)}\nexpected ${JSON.stringify(answer.board)}`)
    }
    for (const choice of round.choices) {
      if (choice.id !== round.answerId && choice.board && actual && sameBoard(actual, choice.board)) {
        fail(`${round.id} distractor ${choice.id} matches the result`)
      }
    }
  } else if (round.after) {
    for (const choice of round.choices) {
      if (!choice.run) {
        fail(`${round.id} choice ${choice.id} has no code`)
        continue
      }
      const actual = await draw(round.setup, choice.run)
      const hit = actual !== null && sameBoard(actual, round.after)
      if (choice.id === round.answerId && !hit) {
        fail(`${round.id} answer did not produce the after board\n${JSON.stringify(actual)}`)
      }
      if (choice.id !== round.answerId && hit) {
        fail(`${round.id} distractor ${choice.id} also produces the after board`)
      }
    }
  } else {
    fail(`${round.id} has nothing to check`)
  }
}

if (failed > 0) {
  console.error(`${failed} play check(s) failed`)
  process.exit(1)
}

console.log(`${rounds.length} method rounds pass`)
