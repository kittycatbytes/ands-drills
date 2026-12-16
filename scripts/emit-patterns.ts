import { writeFileSync } from 'node:fs'
import { sameBoard, valueToBoard, type Board } from '../src/play/board.ts'

const LEVELS = [0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
const FAMILIES = ['two', 'window', 'prefix', 'map', 'set', 'stack', 'heap', 'sort', 'tree', 'bfs'] as const

async function execute(setup: string, run: string): Promise<unknown> {
  return new Function(`${setup}\n${run}`)()
}

async function draw(setup: string, run: string): Promise<Board> {
  try {
    return valueToBoard(await execute(setup, run))
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(`${message}\n${setup}\n${run}`, { cause: error })
  }
}

function emitBoard(board: Board): string {
  if (board.kind === 'array') return `array(${JSON.stringify(board.items)})`
  if (board.kind === 'matrix') return `matrix(${JSON.stringify(board.rows)})`
  if (board.kind === 'set') return `set(${JSON.stringify(board.items)})`
  if (board.kind === 'map') return `mapEntries(${JSON.stringify(board.entries)})`
  return `scalar(${JSON.stringify(board.text)})`
}

async function wrongPair(setup: string, answer: string): Promise<[string, string]> {
  const answerBoard = await draw(setup, answer)
  const ideas = [
    'return 0',
    'return 1',
    'return -1',
    'return true',
    'return false',
    'return []',
    'return input',
    'return input.length',
    'return input.slice().reverse()',
  ]
  const picked: { run: string; board: Board }[] = []
  for (const run of ideas) {
    try {
      const board = await draw(setup, run)
      if (sameBoard(board, answerBoard)) continue
      if (picked.some((item) => sameBoard(item.board, board))) continue
      picked.push({ run, board })
    } catch {
      continue
    }
    if (picked.length === 2) break
  }
  if (picked.length < 2) throw new Error(`not enough distinct wrong answers\n${setup}\n${answer}`)
  return [picked[0].run, picked[1].run]
}

function tierOf(level: number): number {
  return level === 0 ? 0 : level - 2
}

function twoInput(tier: number, variant: number): number[] {
  if (variant === 1) return []
  if (variant === 2) return [4 + tier]
  if (variant === 3) return [2, 2, 2, 1]
  const wing = [1, 2, 3 + (tier % 3)]
  return [...wing, 8, ...[...wing].reverse()]
}

function windowInput(tier: number, variant: number): number[] {
  if (variant === 1) return []
  if (variant === 2) return [6 + tier]
  if (variant === 3) return [-2, -2, 4, 0, -1]
  return [1, 3, 2, 5 + (tier % 4), 4]
}

function prefixInput(tier: number, variant: number): number[] {
  if (variant === 1) return []
  if (variant === 2) return [5 + tier]
  if (variant === 3) return [2, 2, 2]
  return [1, -1, 4, tier % 5]
}

function mapInput(tier: number, variant: number): { nums: number[]; target: number } {
  if (variant === 1) return { nums: [], target: 9 }
  if (variant === 2) return { nums: [4 + tier], target: 9 }
  if (variant === 3) return { nums: [4, 4, 4], target: 8 }
  return { nums: [2, 7, 11, 3 + (tier % 4)], target: 9 }
}

function setInput(tier: number, variant: number): number[] {
  if (variant === 1) return []
  if (variant === 2) return [9 + tier]
  if (variant === 3) return [-1, 0, -1, 4]
  return [1, 2, 2, 3, tier % 4]
}

function stackInput(tier: number, variant: number): string[] {
  if (variant === 1) return []
  if (variant === 2) return ['(']
  if (variant === 3) return ['(', ')', ')']
  const pairs = 1 + (tier % 3)
  return [...Array(pairs).fill('('), ...Array(pairs).fill(')')]
}

function heapInput(tier: number, variant: number): number[] {
  if (variant === 1) return []
  if (variant === 2) return [5 + tier]
  if (variant === 3) return [-3, -3, 4, 0]
  return [8, 3, 5 + (tier % 5), 1]
}

function sortInput(tier: number, variant: number): number[] {
  if (variant === 1) return []
  if (variant === 2) return [5 + tier]
  if (variant === 3) return [2, 2, 2, 2]
  return [8, 1, 5 + (tier % 4), -2]
}

function treeInput(tier: number, variant: number): number[][] {
  if (variant === 1) return []
  if (variant === 2) return [[-1, -1]]
  if (variant === 3) return [[1, -1], [2, -1], [-1, -1]]
  const depth = 2 + (tier % 2)
  const nodes: number[][] = []
  const build = (remaining: number): number => {
    const index = nodes.length
    nodes.push([-1, -1])
    if (remaining <= 0) return index
    nodes[index][0] = build(remaining - 1)
    if (remaining > 1) nodes[index][1] = build(0)
    return index
  }
  build(depth)
  return nodes
}

function graphInput(tier: number, variant: number): number[][] {
  if (variant === 1) return []
  if (variant === 2) return [[]]
  if (variant === 3) return [[1], [], [0]]
  const count = 4 + (tier % 3)
  const graph = Array.from({ length: count }, () => [] as number[])
  for (let index = 0; index < count - 1; index += 1) graph[index].push(index + 1)
  if (count > 3) graph[0].push(2)
  return graph
}

function questionFor(level: number, family: (typeof FAMILIES)[number], variant: number): { setup: string; answer: string; why: string } {
  const tier = tierOf(level)
  const edge =
    variant === 1
      ? ' The input is empty, so the walk never starts.'
      : variant === 2
        ? ' A single item has no pair, child, or neighbor to compare.'
        : variant === 3
          ? ' Duplicates, a disconnected node, or a negative still use the same steps.'
          : ''
  if (family === 'two') {
    const input = twoInput(tier, variant)
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `var left = 0
var right = input.length - 1
var pairs = 0
while (left < right) {
  if (input[left] === input[right]) pairs += 1
  left += 1
  right -= 1
}
return pairs`,
      why: `Two pointers start at the ends and move inward, counting ends that match.${edge}`,
    }
  }
  if (family === 'window') {
    const input = windowInput(tier, variant)
    const k = 2 + (tier % 2)
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `var k = ${k}
if (input.length < k) return 0
var sum = 0
for (var i = 0; i < k; i += 1) sum += input[i]
var best = sum
for (var i = k; i < input.length; i += 1) {
  sum += input[i] - input[i - k]
  if (sum > best) best = sum
}
return best`,
      why: `The window keeps ${k} items. Each step adds the new item and drops the one that fell out.${edge}`,
    }
  }
  if (family === 'prefix') {
    const input = prefixInput(tier, variant)
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `var prefix = []
var sum = 0
for (var i = 0; i < input.length; i += 1) {
  sum += input[i]
  prefix.push(sum)
}
return prefix`,
      why: `Each prefix cell is the sum of every item up to that index.${edge}`,
    }
  }
  if (family === 'map') {
    const { nums, target } = mapInput(tier, variant)
    return {
      setup: `const input = ${JSON.stringify(nums)}`,
      answer: `var target = ${target}
var seen = new Map()
var found = -1
for (var i = 0; i < input.length; i += 1) {
  var need = target - input[i]
  if (seen.has(need)) found = seen.get(need)
  seen.set(input[i], i)
}
return found`,
      why: `The map remembers the index of each value already seen. found is the earlier index of a pair that sums to ${target}, or -1 when no pair exists.${edge}`,
    }
  }
  if (family === 'set') {
    const input = setInput(tier, variant)
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `var seen = new Set()
for (var i = 0; i < input.length; i += 1) seen.add(input[i])
return seen.size`,
      why: `A set keeps one copy of each value, so the size is the number of unique items.${edge}`,
    }
  }
  if (family === 'stack') {
    const input = stackInput(tier, variant)
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `var stack = []
var ok = true
for (var i = 0; i < input.length; i += 1) {
  if (input[i] === '(') stack.push('(')
  else if (stack.length === 0) ok = false
  else stack.pop()
}
if (stack.length !== 0) ok = false
return ok`,
      why: `An open paren is pushed. A close paren pops one. The result is true only when every open has a close and the stack ends empty.${edge}`,
    }
  }
  if (family === 'heap') {
    const input = heapInput(tier, variant)
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `var heap = []
function push(n) {
  heap.push(n)
  var i = heap.length - 1
  while (i > 0) {
    var parent = Math.floor((i - 1) / 2)
    if (heap[parent] <= heap[i]) break
    var tmp = heap[parent]
    heap[parent] = heap[i]
    heap[i] = tmp
    i = parent
  }
}
if (input.length === 0) return 0
for (var i = 0; i < input.length; i += 1) push(input[i])
return heap[0]`,
      why: `Each insert bubbles up a min-heap. The root is the smallest item. An empty input returns 0.${edge}`,
    }
  }
  if (family === 'sort') {
    const input = sortInput(tier, variant)
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `return input.slice().sort(function (a, b) { return a - b }).slice(0, 2)`,
      why: `The copy is sorted numerically, then the first two items are kept. The original input is not rewritten.${edge}`,
    }
  }
  if (family === 'tree') {
    const input = treeInput(tier, variant)
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `function walk(node) {
  if (node < 0 || node >= input.length) return []
  var left = input[node][0]
  var right = input[node][1]
  return [node].concat(walk(left), walk(right))
}
return walk(0)`,
      why: `walk visits the node, then the left child, then the right child. -1 means there is no child.${edge}`,
    }
  }
  const input = graphInput(tier, variant)
  return {
    setup: `const input = ${JSON.stringify(input)}`,
    answer: `if (input.length === 0) return []
var queue = [0]
var seen = new Set([0])
var order = []
while (queue.length > 0) {
  var node = queue.shift()
  order.push(node)
  var nexts = input[node] || []
  for (var i = 0; i < nexts.length; i += 1) {
    var next = nexts[i]
    if (!seen.has(next)) {
      seen.add(next)
      queue.push(next)
    }
  }
}
return order`,
    why: `Breadth-first search queues each neighbor when it is first seen. A node with nothing pointing at it is never visited.${edge}`,
  }
}

const rounds: string[] = []

for (const level of LEVELS) {
  for (const family of FAMILIES) {
    for (let variant = 0; variant < 4; variant += 1) {
      const id = `pat-${level}-${family}-${variant}`
      const built = questionFor(level, family, variant)
      const answerBoard = await draw(built.setup, built.answer)
      const [first, second] = await wrongPair(built.setup, built.answer)
      const firstBoard = await draw(built.setup, first)
      const secondBoard = await draw(built.setup, second)
      const value = await execute(built.setup, built.answer)
      const shown = typeof value === 'string' ? JSON.stringify(value) : JSON.stringify(value)
      rounds.push(`  {
    id: ${JSON.stringify(id)},
    topic: 'pattern',
    prompt: 'What does this return?',
    before: ${emitBoard(await draw(built.setup, 'return input'))},
    code: ${JSON.stringify(built.answer)},
    setup: ${JSON.stringify(built.setup)},
    run: ${JSON.stringify(built.answer)},
    choices: [
      { id: 'yes', board: ${emitBoard(answerBoard)} },
      { id: 'no-1', board: ${emitBoard(firstBoard)} },
      { id: 'no-2', board: ${emitBoard(secondBoard)} },
    ],
    answerId: 'yes',
    why: ${JSON.stringify(`${built.why} The result is ${shown}.`)},
    level: ${level},
  }`)
      if (rounds.length % 40 === 0) console.log(`pattern ${rounds.length}`)
    }
  }
}

const body = rounds.join(',\n')
const imports = ['array', 'scalar']
if (body.includes('matrix(')) imports.push('matrix')
if (body.includes('set(')) imports.push('set')
if (body.includes('mapEntries(')) imports.push('mapEntries')
const file = `// Generated by scripts/emit-patterns.ts. Do not edit by hand.
import { ${imports.join(', ')} } from './board.ts'

export const patternRounds = [
${rounds.join(',\n')}
]
`
writeFileSync(new URL('../src/play/pattern-bank.ts', import.meta.url), file)
console.log(`wrote ${rounds.length} pattern questions`)
