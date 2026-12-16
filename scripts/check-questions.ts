import { readFileSync, readdirSync } from 'node:fs'
import { inputSetup, sameBoard, valueToBoard } from '../src/play/board.ts'
import { patternRounds } from '../src/play/pattern-bank.ts'
import { choosesCode, rounds, type Round } from '../src/play/rounds.ts'

async function produced(round: Round) {
  const value: unknown = new Function(`${inputSetup(round.input)}\n${round.code}`)()
  const settled =
    value && typeof value === 'object' && typeof (value as Promise<unknown>).then === 'function'
      ? await (value as Promise<unknown>)
      : value
  return valueToBoard(settled)
}

const levels = readdirSync(new URL('../src/play/levels/', import.meta.url))
  .filter((name) => name.endsWith('.json'))
  .flatMap((name) => JSON.parse(readFileSync(new URL(`../src/play/levels/${name}`, import.meta.url), 'utf8')) as Round[])

const bank = [...rounds, ...patternRounds, ...levels]
const ids = new Set<string>()
let failed = 0

function fail(message: string) {
  failed += 1
  console.error(message)
}

for (const round of bank) {
  if (ids.has(round.id)) fail(`duplicate ${round.id}`)
  ids.add(round.id)
  if (!round.input || !round.code || !round.answer || round.choices.length < 2) {
    fail(`${round.id} is missing input, code, answer, or choices`)
    continue
  }
  const answer = round.choices.find((choice) => choice.id === round.answerId)
  if (!answer) {
    fail(`${round.id} answer choice is missing`)
    continue
  }
  let actual
  try {
    actual = await produced(round)
  } catch (error) {
    fail(`${round.id} code threw ${error instanceof Error ? error.message : error}`)
    continue
  }
  if (!sameBoard(actual, round.answer)) {
    fail(`${round.id} code result does not match the stored answer`)
  }
  if (choosesCode(round)) {
    if (answer.code !== round.code) fail(`${round.id} answer choice is not the stored code`)
    for (const choice of round.choices) {
      if (!choice.code) {
        fail(`${round.id} choice ${choice.id} has no code`)
        continue
      }
      const board = valueToBoard(
        await (async () => {
          const value: unknown = new Function(`${inputSetup(round.input)}\n${choice.code}`)()
          return value && typeof value === 'object' && typeof (value as Promise<unknown>).then === 'function'
            ? await (value as Promise<unknown>)
            : value
        })(),
      )
      const hit = sameBoard(board, round.answer)
      if (choice.id === round.answerId && !hit) fail(`${round.id} answer code missed the answer`)
      if (choice.id !== round.answerId && hit) fail(`${round.id} distractor ${choice.id} also produces the answer`)
    }
  } else {
    if (!answer.value || !sameBoard(answer.value, round.answer)) fail(`${round.id} answer choice is not the stored answer`)
    for (const choice of round.choices) {
      if (!choice.value) fail(`${round.id} choice ${choice.id} has no value`)
      if (choice.id !== round.answerId && choice.value && sameBoard(choice.value, round.answer)) {
        fail(`${round.id} distractor ${choice.id} matches the answer`)
      }
    }
  }
}

if (failed > 0) {
  console.error(`${failed} question check(s) failed`)
  process.exit(1)
}

console.log(`${bank.length} questions match their stored input, code, and answer`)
