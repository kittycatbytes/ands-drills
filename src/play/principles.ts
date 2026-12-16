import { inputSetup, type Board } from './board.ts'

export type Taggable = {
  topic: string
  input?: Board
  setup?: string
  code?: string
  answerId: string
  choices: { id: string; code?: string }[]
}

const EDGES = new Set(['empty', 'single', 'duplicates', 'negative', 'zero'])

const BIG_O = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'] as const

export function bigOChoices(): readonly string[] {
  return BIG_O
}

export function sourceCode(round: Taggable): string {
  return round.code || round.choices.find((choice) => choice.id === round.answerId)?.code || ''
}

export function isEdgeTag(tag: string): boolean {
  return EDGES.has(tag)
}

function readInput(setup: string): unknown {
  try {
    return new Function(`${setup}\nreturn input`)()
  } catch {
    return undefined
  }
}

function edgeTags(setup: string): string[] {
  const input = readInput(setup)
  const tags: string[] = []
  if (Array.isArray(input)) {
    if (input.length === 0) tags.push('empty')
    if (input.length === 1) tags.push('single')
    if (input.every((item) => typeof item === 'number' || typeof item === 'string')) {
      const seen = new Set<string>()
      for (const item of input) {
        const key = `${typeof item}:${String(item)}`
        if (seen.has(key)) {
          tags.push('duplicates')
          break
        }
        seen.add(key)
      }
      if (input.some((item) => typeof item === 'number' && item < 0)) tags.push('negative')
      if (input.some((item) => item === 0)) tags.push('zero')
    }
  } else if (typeof input === 'string' && input.length === 0) {
    tags.push('empty')
  } else if (typeof input === 'number') {
    if (input < 0) tags.push('negative')
    if (input === 0) tags.push('zero')
  }
  return tags
}

function recursiveNames(code: string): string[] {
  const names: string[] = []
  const decl = /function\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/g
  let match: RegExpExecArray | null
  while ((match = decl.exec(code))) {
    const name = match[1]
    const bodyStart = match.index + match[0].length
    const end = matchingBrace(code, bodyStart - 1)
    if (end < 0) continue
    const body = code.slice(bodyStart, end)
    if (new RegExp(`\\b${name}\\s*\\(`).test(body)) names.push(name)
  }
  return names
}

function constantRead(code: string): boolean {
  return /return input\[/.test(code) && !walksCollection(code)
}

/** A loop, a copy of the input, or a method that scans every entry. One get, set, has, delete, add, or size does not. */
function walksCollection(code: string): boolean {
  return /for\s*\(|while\s*\(|\.forEach\s*\(|\[\s*\.\.\.|Array\.from\s*\(|\.clear\s*\(|\.map\s*\(|\.filter\s*\(|\.reduce\s*\(|new\s+(?:Set|Map)\s*\(\s*[A-Za-z_$]|Map\.groupBy\s*\(|\binput\s*\.\s*(?:union|intersection|difference|symmetricDifference|isSubsetOf|isSupersetOf|isDisjointFrom)\s*\(/.test(
    code,
  )
}

/** A for whose braces contain another for. Two loops one after another do not count. */
function hasNestedFor(code: string): boolean {
  const starts: number[] = []
  const re = /for\s*\(/g
  let match: RegExpExecArray | null
  while ((match = re.exec(code))) starts.push(match.index)
  for (let outer = 0; outer < starts.length; outer += 1) {
    const brace = code.indexOf('{', starts[outer])
    if (brace < 0) continue
    const end = matchingBrace(code, brace)
    if (end < 0) continue
    for (let inner = outer + 1; inner < starts.length; inner += 1) {
      if (starts[inner] > brace && starts[inner] < end) return true
    }
  }
  return false
}

function matchingBrace(code: string, open: number): number {
  let depth = 0
  for (let index = open; index < code.length; index += 1) {
    const char = code[index]
    if (char === '{') depth += 1
    else if (char === '}') {
      depth -= 1
      if (depth === 0) return index
    }
  }
  return -1
}

/** One primary pattern, plus an edge tag when the input actually hits that case. */
export function principleTags(round: Taggable): string[] {
  const code = sourceCode(round)
  const tags: string[] = []
  const recursive = recursiveNames(code)
  const bfs = /queue\.shift\s*\(/.test(code)
  const graph = bfs && /input\s*\[/.test(code)
  const tree = /function\s+walk\s*\(/.test(code)
  const dfs = tree || (recursive.length > 0 && /\[0\]|\[1\]/.test(code) && /concat\(/.test(code))
  if (tree) tags.push('tree')
  if (dfs) tags.push('DFS')
  if (graph) tags.push('graph')
  if (bfs) tags.push('BFS')
  if (recursive.length > 0) tags.push('recursion')
  if (/\bleft\b/.test(code) && /\bright\b/.test(code) && /while\s*\(/.test(code)) tags.push('two pointers')
  if (/i\s*-\s*k/.test(code)) tags.push('sliding window')
  if (/\bprefix\b/.test(code)) tags.push('prefix sum')
  if (/\bstack\b/.test(code) && /\.push\s*\(/.test(code)) tags.push('stack')
  if (/\bheap\b/.test(code)) tags.push('heap')
  if (/\.sort\s*\(|toSorted\s*\(/.test(code)) tags.push('sorting')
  if (/new\s+Map\b/.test(code) || round.topic === 'map') tags.push('hash map')
  if (!bfs && (/new\s+Set\b/.test(code) || round.topic === 'set')) tags.push('hash set')
  if (/Math\.floor\(\(low \+ high\) \/ 2\)/.test(code)) tags.push('binary search')
  if (hasNestedFor(code)) tags.push('nested loops')
  if (tags.length === 0) tags.push(constantRead(code) ? 'constant' : 'basic')
  const unique = [...new Set(tags)].slice(0, 3)
  for (const edge of edgeTags(round.setup ?? (round.input ? inputSetup(round.input) : ''))) {
    if (unique.length >= 4) break
    unique.push(edge)
  }
  return unique
}

export function bigOFor(round: Taggable): { answer: string; why: string } | null {
  const tags = principleTags(round).filter((tag) => !isEdgeTag(tag))
  const code = sourceCode(round)
  if (tags.length === 1 && tags[0] === 'basic') return null
  if (tags.includes('nested loops')) {
    return {
      answer: 'O(n²)',
      why: 'The inner loop runs across the array for each step of the outer loop. That is about n × n steps.',
    }
  }
  if (tags.includes('binary search')) {
    return {
      answer: 'O(log n)',
      why: 'Each step keeps one half of the remaining sorted array, so the number of steps is log n.',
    }
  }
  if (tags.includes('constant')) {
    return {
      answer: 'O(1)',
      why: 'The code reads one slot and stops. A longer array does not add steps.',
    }
  }
  if (tags.includes('sorting') || tags.includes('heap')) {
    return {
      answer: 'O(n log n)',
      why: tags.includes('heap')
        ? 'Each insert walks up the heap, which is O(log n). Doing that for every item is O(n log n).'
        : 'A comparison sort does about n log n comparisons. Scanning the sorted copy afterward does not change that.',
    }
  }
  if (tags.includes('recursion') && !tags.includes('tree') && !tags.includes('DFS')) {
    return {
      answer: 'O(n)',
      why: 'There is one call per step down to the base case, so the time and the call stack are both O(n).',
    }
  }
  if (tags.includes('two pointers')) {
    return {
      answer: 'O(n)',
      why: 'Each pointer only moves inward. Together they take at most n steps.',
    }
  }
  if (tags.includes('sliding window')) {
    return {
      answer: 'O(n)',
      why: 'The window slides once across the array. Each item enters and leaves at most once.',
    }
  }
  if (tags.includes('prefix sum')) {
    return {
      answer: 'O(n)',
      why: 'The prefix is filled with one addition per item.',
    }
  }
  if (tags.includes('BFS') || tags.includes('graph')) {
    return {
      answer: 'O(n)',
      why: 'Each node is queued once. Marking it seen when it is pushed is what keeps the walk from looping.',
    }
  }
  if (tags.includes('tree') || tags.includes('DFS')) {
    return {
      answer: 'O(n)',
      why: 'Every node is visited once, and each visit does a constant amount of work.',
    }
  }
  if (tags.includes('stack')) {
    return {
      answer: 'O(n)',
      why: 'Each item is pushed or popped at most once.',
    }
  }
  if ((tags.includes('hash map') || tags.includes('hash set')) && !walksCollection(code)) {
    return {
      answer: 'O(1)',
      why: 'One hash lookup or insert does not visit the other entries. A bigger map or set does not add steps.',
    }
  }
  if (tags.includes('hash map') || tags.includes('hash set')) {
    return {
      answer: 'O(n)',
      why: 'One pass visits each item. A hash lookup or insert is treated as O(1), so the whole walk is O(n).',
    }
  }
  return null
}

function wrapRecursive(code: string): string | null {
  const decl = /function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/g
  const hits: { start: number; end: number; name: string; params: string; body: string }[] = []
  let match: RegExpExecArray | null
  while ((match = decl.exec(code))) {
    const name = match[1]
    const params = match[2]
    const bodyStart = match.index + match[0].length
    const close = matchingBrace(code, bodyStart - 1)
    if (close < 0) continue
    const body = code.slice(bodyStart, close)
    if (!new RegExp(`\\b${name}\\s*\\(`).test(body)) continue
    hits.push({ start: match.index, end: close + 1, name, params, body })
  }
  if (hits.length === 0) return null
  let next = code
  for (const hit of [...hits].sort((a, b) => b.start - a.start)) {
    const args = hit.params.trim()
    const callArgs = args
      ? args
          .split(',')
          .map((part) => part.trim())
          .join(', ')
      : ''
    const wrapped = `function ${hit.name}(${hit.params}) {
  if (steps.length > 160) throw new Error('trace cap')
  var __shown = [${callArgs}].map(__fmt).join(', ')
  steps.push(${JSON.stringify(hit.name)} + '(' + __shown + ')')
  var __result = (function (${hit.params}) {${hit.body}})(${callArgs})
  steps.push(${JSON.stringify(hit.name)} + '(' + __shown + ') returns ' + __fmt(__result))
  return __result
}`
    next = next.slice(0, hit.start) + wrapped + next.slice(hit.end)
  }
  return next
}

/** Call list for a function that calls itself. Null when the script is not recursive. */
export function recursionSteps(setup: string, code: string): string[] | null {
  if (!code) return null
  const wrapped = wrapRecursive(code)
  if (!wrapped) return null
  const steps: string[] = []
  const script = `function __fmt(value) {
  if (typeof value === 'string') return JSON.stringify(value)
  if (Array.isArray(value)) return JSON.stringify(value)
  return String(value)
}
${setup}
${wrapped}`
  try {
    new Function('steps', script)(steps)
  } catch {
    return steps.length > 0 ? steps : null
  }
  return steps.length > 0 ? steps : null
}
