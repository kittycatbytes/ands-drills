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

function shownValue(value: unknown): string {
  if (value instanceof Map) return JSON.stringify([...value.entries()])
  if (value instanceof Set) return JSON.stringify([...value])
  if (typeof value === 'string') return JSON.stringify(value)
  return JSON.stringify(value)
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

/** 4 to 8 items. Variant and tier pick different lengths, so a round is not the same size twice. */
function itemCount(tier: number, variant: number): number {
  const byVariant = [5, 4, 6, 7]
  return byVariant[variant] + (tier % 3)
}

function mirrored(length: number, tier: number, brokenAt: number | null): number[] {
  const half = Math.floor(length / 2)
  const left = Array.from({ length: half }, (_, index) => 1 + ((index + tier) % 5))
  const center = length % 2 === 1 ? [9] : []
  const right = [...left].reverse()
  if (brokenAt != null && brokenAt < right.length) right[brokenAt] = right[brokenAt] + 3
  return [...left, ...center, ...right]
}

function twoInput(tier: number, variant: number): number[] {
  if (tier === 0 && variant === 1) return []
  const brokenAt = variant === 0 ? null : variant === 3 ? 0 : 1
  return mirrored(itemCount(tier, variant), tier, brokenAt)
}

function windowInput(tier: number, variant: number): number[] {
  const count = itemCount(tier, variant)
  const nums = Array.from({ length: count }, (_, index) => 1 + ((index * 2 + tier) % 6))
  nums[Math.floor(count / 2)] = 7 + (tier % 3)
  if (variant === 3) nums[1] = -2
  return nums
}

function prefixInput(tier: number, variant: number): number[] {
  const nums = Array.from({ length: itemCount(tier, variant) }, (_, index) => 1 + ((index + tier) % 4))
  if (variant === 3) nums[0] = -1
  return nums
}

function mapInput(tier: number, variant: number): number[] {
  const nums = Array.from({ length: itemCount(tier, variant) }, (_, index) => 2 + ((index * 3 + tier) % 8))
  if (variant === 3) nums[nums.length - 1] = nums[0]
  return nums
}

function setInput(tier: number, variant: number): number[] {
  const nums = Array.from({ length: itemCount(tier, variant) }, (_, index) => 1 + ((index + tier) % 5))
  nums[nums.length - 1] = nums[0]
  if (variant === 3) nums[1] = -1
  return nums
}

function stackInput(tier: number, variant: number): string[] {
  const count = itemCount(tier, variant)
  const chars = Array.from({ length: count }, (_, index) => (index < Math.floor(count / 2) ? '(' : ')'))
  if (variant === 1 || variant === 3) chars[0] = ')'
  return chars
}

function heapInput(tier: number, variant: number): number[] {
  const nums = Array.from({ length: itemCount(tier, variant) }, (_, index) => 4 + ((index * 3 + tier) % 6))
  nums[nums.length - 1] = variant === 3 ? -2 : 2
  return nums
}

function sortInput(tier: number, variant: number): number[] {
  const nums = Array.from({ length: itemCount(tier, variant) }, (_, index) => 3 + ((index * 2 + tier) % 6))
  if (variant === 3) {
    nums[2] = nums[0]
    nums[nums.length - 1] = nums[1]
  } else {
    nums[0] = 8 + (tier % 3)
    nums[Math.floor(nums.length / 2)] = -2
  }
  return nums
}

function treeInput(tier: number, variant: number): number[][] {
  if (tier === 0 && variant === 2) return [[-1, -1]]
  const count = Math.min(7, itemCount(tier, variant))
  const nodes = Array.from({ length: count }, () => [-1, -1])
  for (let index = 0; index < count; index += 1) {
    const left = 2 * index + 1
    const right = 2 * index + 2
    if (left < count) nodes[index][0] = left
    if (right < count && variant !== 1) nodes[index][1] = right
  }
  return nodes
}

function graphInput(tier: number, variant: number): number[][] {
  const count = Math.min(7, itemCount(tier, variant))
  const graph = Array.from({ length: count }, () => [] as number[])
  for (let index = 0; index < count - 1; index += 1) {
    if (variant === 3 && index === count - 2) break
    graph[index].push(index + 1)
  }
  if (variant !== 3 && count > 4) graph[0].push(2)
  return graph
}

function edgeNote(input: unknown): string {
  if (!Array.isArray(input)) return ''
  if (input.length === 0) return ' The input is empty, so the walk never starts.'
  if (input.length === 1) return ' A single item has no pair, child, or neighbor to compare.'
  const flat = input.every((item) => typeof item === 'number' || typeof item === 'string')
  if (!flat) return ''
  const seen = new Set<string>()
  let duplicate = false
  for (const item of input) {
    const key = `${typeof item}:${String(item)}`
    if (seen.has(key)) duplicate = true
    seen.add(key)
  }
  if (duplicate) return ' A repeated value still uses the same steps.'
  if (input.some((item) => typeof item === 'number' && item < 0)) return ' A negative still uses the same steps.'
  return ''
}

const mapIndex = `var seen = new Map()
for (var i = 0; i < input.length; i += 1) seen.set(input[i], i)
return seen`

const mapCount = `var seen = new Map()
for (var i = 0; i < input.length; i += 1) seen.set(input[i], (seen.get(input[i]) || 0) + 1)
return seen`

const mapShifted = `var seen = new Map()
for (var i = 0; i < input.length; i += 1) seen.set(input[i], i + 1)
return seen`

function questionFor(
  level: number,
  family: (typeof FAMILIES)[number],
  variant: number,
): { setup: string; answer: string; why: string; wrongs?: string[] } {
  const tier = tierOf(level)
  if (family === 'two') {
    const input = twoInput(tier, variant)
    const edge = edgeNote(input)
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
    const edge = edgeNote(input)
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
    const edge = edgeNote(input)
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
    const input = mapInput(tier, variant)
    const replaced = new Set(input).size === input.length ? '' : ' A later copy of the same value replaces the earlier index.'
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: mapIndex,
      wrongs: [mapCount, mapShifted],
      why: `The array is written into a map of value to index.${replaced}`,
    }
  }
  if (family === 'set') {
    const input = setInput(tier, variant)
    const edge = edgeNote(input)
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
    const edge = edgeNote(input)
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
    const edge = edgeNote(input)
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
      why: `Each insert bubbles up a min-heap. The root is the smallest item.${edge}`,
    }
  }
  if (family === 'sort') {
    const input = sortInput(tier, variant)
    const edge = edgeNote(input)
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `return input.slice().sort(function (a, b) { return a - b }).slice(0, 2)`,
      why: `The copy is sorted numerically, then the first two items are kept. The original input is not rewritten.${edge}`,
    }
  }
  if (family === 'tree') {
    const input = treeInput(tier, variant)
    const edge = edgeNote(input)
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
  const edge = edgeNote(input)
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

function boundQuestion(
  level: number,
  family: 'const' | 'search' | 'pairs',
  variant: number,
): { setup: string; answer: string; why: string } {
  const tier = tierOf(level)
  const count = Math.min(6, itemCount(tier, variant))
  if (family === 'const') {
    const input = Array.from({ length: count }, (_, index) => 3 + ((index + tier) % 5))
    const read =
      variant === 1 ? 'input[input.length - 1]' : variant === 2 ? 'input[2]' : variant === 3 ? 'input[1]' : 'input[0]'
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `return ${read}`,
      why: 'One index is read. The rest of the array is not visited.',
    }
  }
  if (family === 'search') {
    const input = Array.from({ length: count }, (_, index) => (index + 1) * 2 + (tier % 3))
    const at = Math.min(count - 1, 1 + (tier % 3))
    const target = variant % 2 === 0 ? input[at] : input[0] + 1
    return {
      setup: `const input = ${JSON.stringify(input)}`,
      answer: `var target = ${target}
var low = 0
var high = input.length - 1
var found = -1
while (low <= high) {
  var mid = Math.floor((low + high) / 2)
  if (input[mid] === target) {
    found = mid
    break
  }
  if (input[mid] < target) low = mid + 1
  else high = mid - 1
}
return found`,
      why: 'The range starts across the whole sorted array. Each step keeps the half that can still hold the target.',
    }
  }
  const input = Array.from({ length: count }, (_, index) => 1 + ((index * 2 + tier) % 7))
  const target = input[0] + input[input.length - 1]
  return {
    setup: `const input = ${JSON.stringify(input)}`,
    answer: `var target = ${target}
var pairs = 0
for (var i = 0; i < input.length; i += 1) {
  for (var j = i + 1; j < input.length; j += 1) {
    if (input[i] + input[j] === target) pairs += 1
  }
}
return pairs`,
    why: 'Every later item is checked against the current one. The count is how many of those pairs sum to the target.',
  }
}

const rounds: string[] = []
const lengths: number[] = []

for (const level of LEVELS) {
  for (const family of FAMILIES) {
    for (let variant = 0; variant < 4; variant += 1) {
      const id = `pat-${level}-${family}-${variant}`
      const built = questionFor(level, family, variant)
      const input = await execute(built.setup, 'return input')
      const length = Array.isArray(input) ? input.length : -1
      const allowedShort = id === 'pat-0-two-1' || id === 'pat-0-tree-2'
      if (!allowedShort && length < 4) throw new Error(`${id} has ${length} items`)
      lengths.push(length)
      const answerBoard = await draw(built.setup, built.answer)
      const [first, second] = built.wrongs
        ? [built.wrongs[0], built.wrongs[1]]
        : await wrongPair(built.setup, built.answer)
      if (built.wrongs) {
        const firstBoard = await draw(built.setup, first)
        const secondBoard = await draw(built.setup, second)
        if (sameBoard(firstBoard, answerBoard) || sameBoard(secondBoard, answerBoard) || sameBoard(firstBoard, secondBoard)) {
          throw new Error(`${id} map choices are not distinct`)
        }
      }
      const firstBoard = await draw(built.setup, first)
      const secondBoard = await draw(built.setup, second)
      const shown = shownValue(await execute(built.setup, built.answer))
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

for (const level of LEVELS) {
  for (const family of ['const', 'search', 'pairs'] as const) {
    for (let variant = 0; variant < 4; variant += 1) {
      const id = `pat-${level}-${family}-${variant}`
      const built = boundQuestion(level, family, variant)
      const input = await execute(built.setup, 'return input')
      const length = Array.isArray(input) ? input.length : -1
      if (length < 4) throw new Error(`${id} has ${length} items`)
      lengths.push(length)
      const answerBoard = await draw(built.setup, built.answer)
      const [first, second] = await wrongPair(built.setup, built.answer)
      const firstBoard = await draw(built.setup, first)
      const secondBoard = await draw(built.setup, second)
      const shown = shownValue(await execute(built.setup, built.answer))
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
    }
  }
}

const body = rounds.join(',\n')
const imports = ['array', 'scalar']
if (/(?:before|board): matrix\(/.test(body)) imports.push('matrix')
if (/(?:before|board): set\(/.test(body)) imports.push('set')
if (/(?:before|board): mapEntries\(/.test(body)) imports.push('mapEntries')
const file = `// Generated by scripts/emit-patterns.ts. Do not edit by hand.
import { ${imports.join(', ')} } from './board.ts'

export const patternRounds = [
${rounds.join(',\n')}
]
`
writeFileSync(new URL('../src/play/pattern-bank.ts', import.meta.url), file)
const short = lengths.filter((length) => length < 4).length
const tally = new Map<number, number>()
for (const length of lengths) tally.set(length, (tally.get(length) ?? 0) + 1)
const spread = [...tally.entries()]
  .sort((left, right) => left[0] - right[0])
  .map(([length, count]) => `${length}:${count}`)
  .join(' ')
console.log(`wrote ${rounds.length} pattern questions; short inputs ${short}; lengths ${spread}`)
