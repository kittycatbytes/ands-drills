import assert from 'node:assert/strict'
import { inputSetup } from '../src/play/board.ts'
import { patternRounds } from '../src/play/pattern-bank.ts'
import { rounds } from '../src/play/rounds.ts'
import { bigOFor, principleTags, recursionSteps, type Taggable } from '../src/play/principles.ts'
import { locateQuestion, questionNumber } from '../src/play/question-numbers.ts'

const down = `function down(n) {
  if (n === 0) return 0
  return n + down(n - 1)
}
return down(input)`
const recur: Taggable = {
  topic: 'function',
  setup: 'const input = 10',
  code: down,
  run: down,
  answerId: 'yes',
  choices: [],
}
const steps = recursionSteps(recur.setup, down)
assert.ok(steps)
assert.equal(steps[0], 'down(10)')
assert.equal(steps[10], 'down(0)')
assert.equal(steps.at(-1), 'down(10) returns 55')
assert.deepEqual(principleTags(recur), ['recursion'])
assert.equal(bigOFor(recur)?.answer, 'O(n)')

const basic: Taggable = {
  topic: 'array',
  setup: 'const input = [1, 2, 3]',
  code: 'return input.map((n) => n * 2)',
  answerId: 'yes',
  choices: [],
}
assert.deepEqual(principleTags(basic), ['basic'])
assert.equal(bigOFor(basic), null)

assert.equal(questionNumber('fn-recur-7'), 8528)
assert.deepEqual(locateQuestion(8528), { id: 'fn-recur-7' })
assert.equal(questionNumber('r14-function-99'), 9740)
assert.equal(questionNumber('pat-0-two-0'), 9741)
assert.deepEqual(locateQuestion(9741), { id: 'pat-0-two-0' })
assert.equal(questionNumber('pat-14-bfs-3'), 10260)
assert.equal(bigOFor(patternRounds.find((item) => item.id === 'pat-0-const-0')!)?.answer, 'O(1)')
assert.equal(bigOFor(patternRounds.find((item) => item.id === 'pat-0-search-0')!)?.answer, 'O(log n)')
assert.equal(bigOFor(patternRounds.find((item) => item.id === 'pat-0-pairs-0')!)?.answer, 'O(n²)')
assert.equal(bigOFor(patternRounds.find((item) => item.id === 'pat-0-window-0')!)?.answer, 'O(n)')
assert.equal(bigOFor(patternRounds.find((item) => item.id === 'pat-0-sort-0')!)?.answer, 'O(n log n)')
assert.equal(bigOFor(patternRounds.find((item) => item.id === 'pat-0-map-0')!)?.answer, 'O(n)')
assert.equal(bigOFor(patternRounds.find((item) => item.id === 'pat-0-set-0')!)?.answer, 'O(n)')
assert.equal(bigOFor(rounds.find((item) => item.id === 'fill-p14')!)?.answer, 'O(1)')
assert.equal(bigOFor(rounds.find((item) => item.id === 'set-add')!)?.answer, 'O(1)')
assert.equal(bigOFor(rounds.find((item) => item.id === 'set-dedupe')!)?.answer, 'O(n)')
assert.equal(bigOFor(rounds.find((item) => item.id === 'bank-s21')!)?.answer, 'O(n)')
assert.equal(bigOFor(rounds.find((item) => item.id === 'bank-p24')!)?.answer, 'O(n)')

const expectTag: Record<string, string> = {
  two: 'two pointers',
  window: 'sliding window',
  prefix: 'prefix sum',
  map: 'hash map',
  set: 'hash set',
  stack: 'stack',
  heap: 'heap',
  sort: 'sorting',
  tree: 'tree',
  bfs: 'BFS',
}
for (const [family, tag] of Object.entries(expectTag)) {
  const round = patternRounds.find((item) => item.id === `pat-0-${family}-0`)
  assert.ok(round, family)
  const tags = principleTags(round)
  assert.ok(tags.includes(tag), `${family} tagged ${tags.join(', ')}`)
  assert.ok(bigOFor(round), `${family} should ask for Big O`)
}
const tree = patternRounds.find((item) => item.id === 'pat-0-tree-2')
assert.ok(tree)
assert.ok(principleTags(tree).includes('single'))
const trace = recursionSteps(inputSetup(tree.input), tree.code)
assert.ok(trace?.some((line) => line.startsWith('walk(')))
const empty = patternRounds.find((item) => item.id === 'pat-0-two-1')
assert.ok(empty)
assert.ok(principleTags(empty).includes('empty'))

console.log('principle tags, recursion steps, and pattern numbers pass')
