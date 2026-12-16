import assert from 'node:assert/strict'
import { rounds } from '../src/play/rounds.ts'

const ids = new Set<string>()
for (const round of rounds) {
  assert.ok(!ids.has(round.id), `duplicate round ${round.id}`)
  ids.add(round.id)
  if ((round.level ?? 0) === 0) assert.equal(round.choices.length, 3, `${round.id} choices`)
  else assert.equal(round.choices.length, 4, `${round.id} choices`)
  assert.equal(new Set(round.choices.map((choice) => choice.id)).size, round.choices.length, `${round.id} repeats a choice`)
  assert.ok(round.choices.some((choice) => choice.id === round.answerId), `${round.id} answer is missing`)
}

console.log(`${rounds.length} method rounds pass`)
