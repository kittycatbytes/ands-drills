import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { inputSetup, sameBoard, valueToBoard, type Board } from '../src/play/board.ts'
import type { Round } from '../src/play/rounds.ts'

async function draw(round: Round): Promise<Board> {
  const value: unknown = new Function(`${inputSetup(round.input)}\n${round.code}`)()
  const settled =
    value && typeof value === 'object' && typeof (value as Promise<unknown>).then === 'function'
      ? await (value as Promise<unknown>)
      : value
  return valueToBoard(settled)
}

function countSteps(run: string): number {
  const method = run.match(
    /\.(?:map|filter|flatMap|flat|reduce|toSorted|sort|slice|splice|concat|push|add|delete|has|get|set|forEach|indexOf|includes|fill|from|keys|values|then|catch|finally|bind|call|apply)\b/g,
  )
  const loops = run.match(/\bfor\b|\bawait\b/g)
  const created = run.match(/\bnew\b|Promise\.(?:resolve|reject|all|allSettled|race|any)\b/g)
  const checks = run.match(/\bif\b/g)
  const timers = run.match(/\b(?:setTimeout|setInterval|clearTimeout|clearInterval)\b/g)
  return (method?.length ?? 0) + (loops?.length ?? 0) + (created?.length ?? 0) + (checks?.length ?? 0) + (timers?.length ?? 0)
}

const topics = ['array', 'matrix', 'set', 'map', 'loop', 'build', 'promise', 'function'] as const
const totals = { array: 100, matrix: 100, set: 100, map: 100, loop: 100, build: 40, promise: 100, function: 100 }
let previousTricks = 0
let previousMean = 0

for (let level = 3; level <= 14; level += 1) {
  const rounds = JSON.parse(
    readFileSync(new URL(`../src/play/levels/${level}.json`, import.meta.url), 'utf8'),
  ) as Round[]
  assert.equal(rounds.length, 740, `level ${level} size`)
  const counts = Object.fromEntries(topics.map((topic) => [topic, 0])) as Record<(typeof topics)[number], number>
  let tricks = 0
  let steps = 0
  const tier = level - 2
  for (const round of rounds) {
    assert.equal(round.level, level)
    assert.equal(round.choices.length, 4, `${round.id} choices`)
    counts[round.topic] += 1
    if (round.trick) tricks += 1
    steps += countSteps(round.code)
    const actual = await draw(round)
    assert.ok(sameBoard(actual, round.answer), `${round.id} answer`)
    const seen = new Set<string>()
    for (const choice of round.choices) {
      const key = JSON.stringify(choice.value)
      assert.ok(!seen.has(key), `${round.id} repeats a board`)
      seen.add(key)
      if (choice.id === round.answerId) assert.ok(choice.value && sameBoard(choice.value, round.answer), `${round.id} choice`)
      if (choice.id !== round.answerId && choice.value && sameBoard(actual, choice.value)) {
        assert.fail(`${round.id} distractor matches`)
      }
    }
    assert.ok(countSteps(round.code) >= Math.min(6, tier + 1), `${round.id} steps`)
  }
  for (const topic of topics) assert.equal(counts[topic], totals[topic], `${level} ${topic}`)
  const mean = steps / rounds.length
  if (level > 3) {
    assert.ok(tricks > previousTricks, `tricks at ${level}`)
    assert.ok(mean > previousMean, `complexity at ${level}`)
  }
  previousTricks = tricks
  previousMean = mean
}

console.log('level banks pass')
