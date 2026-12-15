import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { sameBoard, valueToBoard, type Board } from '../src/play/board.ts'
import type { Round } from '../src/play/rounds.ts'

function draw(setup: string, run: string): Board {
  return valueToBoard(new Function(`${setup}\n${run}`)())
}

function countSteps(run: string): number {
  const method = run.match(
    /\.(?:map|filter|flatMap|flat|reduce|toSorted|sort|slice|splice|concat|push|add|delete|has|get|set|forEach|indexOf|includes|fill|from|keys|values)\b/g,
  )
  const loops = run.match(/\bfor\b/g)
  const created = run.match(/\bnew\b/g)
  const checks = run.match(/\bif\b/g)
  return (method?.length ?? 0) + (loops?.length ?? 0) + (created?.length ?? 0) + (checks?.length ?? 0)
}

const topics = ['array', 'matrix', 'set', 'map', 'loop', 'build'] as const
const totals = { array: 100, matrix: 100, set: 100, map: 100, loop: 100, build: 40 }
let previousTricks = 0
let previousMean = 0

for (let level = 3; level <= 14; level += 1) {
  const rounds = JSON.parse(
    readFileSync(new URL(`../src/play/levels/${level}.json`, import.meta.url), 'utf8'),
  ) as Round[]
  assert.equal(rounds.length, 540, `level ${level} size`)
  const counts = Object.fromEntries(topics.map((topic) => [topic, 0])) as Record<(typeof topics)[number], number>
  let tricks = 0
  let steps = 0
  const tier = level - 2
  for (const round of rounds) {
    assert.equal(round.level, level)
    assert.equal(round.choices.length, 4, `${round.id} choices`)
    counts[round.topic] += 1
    if (round.trick) tricks += 1
    steps += countSteps(round.run ?? '')
    const actual = draw(round.setup, round.run ?? '')
    const answer = round.choices.find((choice) => choice.id === round.answerId)
    assert.ok(answer?.board && sameBoard(actual, answer.board), `${round.id} answer`)
    const seen = new Set<string>()
    for (const choice of round.choices) {
      const key = JSON.stringify(choice.board)
      assert.ok(!seen.has(key), `${round.id} repeats a board`)
      seen.add(key)
      if (choice.id !== round.answerId && choice.board && sameBoard(actual, choice.board)) {
        assert.fail(`${round.id} distractor matches`)
      }
    }
    assert.ok(countSteps(round.run ?? '') >= Math.min(6, tier + 1), `${round.id} steps`)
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
