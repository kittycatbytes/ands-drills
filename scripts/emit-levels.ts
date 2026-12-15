import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { sameBoard, valueToBoard, type Board } from '../src/play/board.ts'

type Topic = 'array' | 'matrix' | 'set' | 'map' | 'loop' | 'build' | 'promise' | 'function'

type Draft = {
  setup: string
  answer: string
  candidates: string[]
  why: string
  prompt: string
}

type RoundFile = {
  id: string
  topic: Topic
  level: number
  trick: boolean
  prompt: string
  before: Board
  code: string
  setup: string
  run: string
  choices: { id: string; board: Board }[]
  answerId: 'yes'
  why: string
}

const TOPICS: [Topic, number][] = [
  ['array', 100],
  ['matrix', 100],
  ['set', 100],
  ['map', 100],
  ['loop', 100],
  ['build', 40],
  ['promise', 100],
  ['function', 100],
]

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

function trickCount(total: number, tier: number): number {
  return Math.round(total * (0.1 + (tier - 1) * 0.05))
}

function neededSteps(tier: number, bonus: boolean): number {
  return Math.min(6, tier + 1) + (bonus ? 1 : 0)
}

function bonusFor(tier: number, slot: number): boolean {
  return tier >= 6 && slot % 12 < tier - 5
}

function draw(setup: string, run: string): Board {
  return valueToBoard(new Function(`${setup}\n${run}`)())
}

async function drawSettled(setup: string, run: string): Promise<Board> {
  const value: unknown = new Function(`${setup}\n${run}`)()
  const settled =
    value && typeof value === 'object' && typeof (value as Promise<unknown>).then === 'function'
      ? await (value as Promise<unknown>)
      : value
  return valueToBoard(settled)
}

function showRun(run: string): string {
  return run
}

function numbers(tier: number, variant: number, attempt: number): number[] {
  const items = [12 + tier + variant + attempt, 1 + (variant % 7), 21 + tier * 2 + attempt]
  if (tier >= 4) items.push(4 + (variant % 5))
  if (tier >= 8) items.push(-(2 + (variant % 4)))
  if (tier >= 10) items.push(items[0])
  return items
}

function grid(tier: number, variant: number, attempt: number): number[][] {
  const rows = tier >= 9 ? 3 : 2
  const cols = tier >= 5 ? 3 : 2
  let n = 8 + tier + variant + attempt
  const built: number[][] = []
  for (let r = 0; r < rows; r += 1) {
    const row: number[] = []
    for (let c = 0; c < cols; c += 1) {
      row.push(n)
      n += 3
    }
    built.push(row)
  }
  built[0][0] = 2 + (variant % 6)
  return built
}

function growChain(expr: string, needed: number, salt: number): string {
  let current = expr
  let guard = 0
  while (countSteps(`return ${current}`) < needed && guard < 8) {
    current = `(${current}).map((n) => n + ${salt + guard})`
    guard += 1
  }
  return current
}

function growMatrix(expr: string, needed: number, salt: number): string {
  let current = expr
  let guard = 0
  while (countSteps(`return ${current}`) < needed && guard < 6) {
    current = `(${current}).map((row) => row.map((n) => n + ${salt + guard}))`
    guard += 1
  }
  return current
}

function arrayDraft(tier: number, slot: number, variant: number, trick: boolean, attempt: number): Draft {
  const data = numbers(tier, variant, attempt)
  const bonus = bonusFor(tier, slot)
  const add = 1 + ((tier + variant) % 5)
  const end = Math.max(2, data.length - 1)
  const parts = [
    `.map((n) => n + ${add})`,
    `.map((n, i) => n + i)`,
    `.map((n) => n * 2)`,
    `.filter((_, i) => i > 0)`,
    `.slice(0, ${end})`,
    `.toSorted((a, b) => a - b)`,
  ]
  const count = Math.min(parts.length, Math.min(6, tier + 1))
  const chosen: string[] = []
  for (let i = 0; i < count; i += 1) chosen.push(parts[(variant + tier + i) % parts.length])
  const expr = growChain(`input${chosen.join('')}`, neededSteps(tier, bonus), 3 + tier)
  const trap = slot % 5
  const base = `map, filter, and slice run over ${JSON.stringify(data)}.`
  if (trick && trap === 0) {
    return {
      setup: `const input = ${JSON.stringify(data)}`,
      answer: `void ${expr}\nreturn input`,
      prompt: 'What is input after these lines?',
      candidates: [
        `return ${expr}`,
        `return (${expr}).map((n) => n + 1)`,
        `return input.slice(1)`,
        `return [...input].reverse()`,
      ],
      why: `${base} None of these methods write back into input, so the line that follows still sees the original array.`,
    }
  }
  if (trick && trap === 1) {
    return {
      setup: `const input = ${JSON.stringify(data)}`,
      answer: `return (${expr}).forEach((n) => n)`,
      prompt: 'What does this return?',
      candidates: [`return ${expr}`, `return input`, `return (${expr}).map((n) => n + 1)`, `return (${expr}).length`],
      why: `${base} forEach walks that array and then returns undefined. The array itself is thrown away.`,
    }
  }
  if (trick && trap === 2) {
    return {
      setup: `const input = ${JSON.stringify(data)}`,
      answer: `return (${expr}).sort()`,
      prompt: 'What does this return?',
      candidates: [
        `return (${expr}).toSorted((a, b) => a - b)`,
        `return (${expr}).toSorted((a, b) => b - a)`,
        `return ${expr}`,
        `return input`,
      ],
      why: `${base} sort() with no compare function orders the values as text, so a longer digit string can land before a shorter one.`,
    }
  }
  if (trick && trap === 3) {
    const sentinel = 70 + tier + variant
    return {
      setup: `const input = ${JSON.stringify(data)}`,
      answer: `return (${expr}).push(${sentinel})`,
      prompt: 'What does this return?',
      candidates: [
        `return (${expr}).concat([${sentinel}])`,
        `return ${expr}`,
        `return (${expr}).length`,
        `return input`,
      ],
      why: `${base} push adds ${sentinel} and returns the new length, not the array.`,
    }
  }
  if (trick) {
    const missing = 900 + variant
    return {
      setup: `const input = ${JSON.stringify(data)}`,
      answer: `return (${expr}).indexOf(${missing})`,
      prompt: 'What does this return?',
      candidates: [`return ${expr}`, `return input`, `return (${expr}).length`, 'return 0'],
      why: `${base} indexOf returns -1 when ${missing} is not in the result. The array, its length, and 0 are the other readings.`,
    }
  }
  return {
    setup: `const input = ${JSON.stringify(data)}`,
    answer: `return ${expr}`,
    prompt: 'What does this return?',
    candidates: [
      `return input${chosen.slice(0, -1).join('')}`,
      `return input`,
      `return (${expr}).map((n) => n + 1)`,
      `return (${expr}).slice(1)`,
      `return [...${expr}].reverse()`,
    ],
    why: `${base} Read each step in order. Dropping the last step, or sorting a different way, builds a different array.`,
  }
}

function matrixDraft(tier: number, slot: number, variant: number, trick: boolean, attempt: number): Draft {
  const rows = grid(tier, variant, attempt)
  const bonus = bonusFor(tier, slot)
  const add = 1 + ((tier + variant) % 4)
  const expr = growMatrix(
    `input.map((row) => row.map((n) => n + ${add})).map((row, r) => row.map((n) => n + r))`,
    neededSteps(tier, bonus),
    2 + tier,
  )
  const setup = `const input = ${JSON.stringify(rows)}`
  const base = `Each row is mapped, and the row index is added after the +${add}.`
  if (trick && slot % 4 === 0) {
    return {
      setup,
      answer: `void ${expr}\nreturn input`,
      prompt: 'What is input after these lines?',
      candidates: [`return ${expr}`, `return input.flat()`, `return input.map((row) => row.slice(1))`, `return input.map((row) => [...row].reverse())`],
      why: `${base} map builds new rows. input is still the matrix you started with.`,
    }
  }
  if (trick && slot % 4 === 1) {
    return {
      setup,
      answer: `return (${expr}).forEach((row) => row)`,
      prompt: 'What does this return?',
      candidates: [`return ${expr}`, `return input`, `return (${expr}).flat()`, `return (${expr}).length`],
      why: `${base} forEach returns undefined after visiting the rows.`,
    }
  }
  if (trick && slot % 4 === 2) {
    return {
      setup,
      answer: `return (${expr}).flat()`,
      prompt: 'What does this return?',
      candidates: [`return ${expr}`, `return (${expr}).flat().flat()`, `return input`, `return input.flat()`],
      why: `${base} flat() opens one level, so the rows spill into a single list. The matrix stays nested without that call.`,
    }
  }
  return {
    setup,
    answer: `return ${expr}`,
    prompt: 'What does this return?',
    candidates: [
      `return input.map((row) => row.map((n) => n + ${add}))`,
      `return input.map((row, r) => row.map((n) => n + r))`,
      `return input`,
      `return (${expr}).map((row) => row.slice(1))`,
    ],
    why: `${base} Skipping either add, or slicing a column off afterward, is a different matrix.`,
  }
}

function setDraft(tier: number, slot: number, variant: number, trick: boolean, attempt: number): Draft {
  const data = numbers(tier, variant, attempt)
  data.splice(1, 0, data[0])
  const bonus = bonusFor(tier, slot)
  const extra = 40 + tier * 3 + variant + attempt
  const lines = ['const bag = new Set(input)']
  const notes = [`new Set keeps the first ${data[0]} and drops the later copy`]
  let guard = 0
  while (countSteps(`${lines.join('\n')}\nreturn bag`) < neededSteps(tier, bonus) && guard < 8) {
    if (guard % 3 === 2) {
      lines.push(`bag.delete(${data[2]})`)
      notes.push(`delete removes ${data[2]} if it is there`)
    } else {
      lines.push(`bag.add(${extra + guard})`)
      notes.push(`add ${extra + guard}`)
    }
    guard += 1
  }
  const setup = `const input = ${JSON.stringify(data)}`
  const body = lines.join('\n')
  const why = `${notes.join('. ')}.`
  if (trick && slot % 2 === 0) {
    return {
      setup,
      answer: `${body}\nreturn bag.has(777)`,
      prompt: 'What does this return?',
      candidates: [`${body}\nreturn bag`, `${body}\nreturn bag.has(${data[0]})`, `${body}\nreturn bag.size`, 'return input'],
      why: `${why} has(777) is false because 777 was never added. The set, its size, and has(${data[0]}) are the other readings.`,
    }
  }
  if (trick) {
    return {
      setup,
      answer: `${body}\nreturn bag.size`,
      prompt: 'What does this return?',
      candidates: [`${body}\nreturn bag`, `${body}\nreturn input.length`, 'return input', `${body}\nreturn bag.has(${data[0]})`],
      why: `${why} size counts values once. The array length still counts the duplicate you started with.`,
    }
  }
  return {
    setup,
    answer: `${body}\nreturn bag`,
    prompt: 'What does this return?',
    candidates: ['return new Set(input)', 'return input', `${body}\nbag.add(${extra + 50})\nreturn bag`, `${body}\nreturn [...bag]`],
    why: `${why} The set is the return value, in first-seen order.`,
  }
}

function mapDraft(tier: number, slot: number, variant: number, trick: boolean, attempt: number): Draft {
  const data = numbers(tier, variant, attempt)
  const pairs = data.map((n, index) => [n, index + 1] as [number, number])
  if (tier >= 8) pairs.push([pairs[0][0], 9])
  const bonus = bonusFor(tier, slot)
  const key = 50 + tier + variant + attempt
  const lines = ['const book = new Map(input)']
  let guard = 0
  while (countSteps(`${lines.join('\n')}\nreturn book`) < neededSteps(tier, bonus) && guard < 8) {
    if (guard % 3 === 2) lines.push(`book.delete(${data[1]})`)
    else lines.push(`book.set(${key + guard}, ${guard + 1})`)
    guard += 1
  }
  const setup = `const input = new Map(${JSON.stringify(pairs)})`
  const body = lines.join('\n')
  const base = 'new Map copies the entries. Later set calls replace a key or add one. delete removes a key.'
  if (trick && slot % 3 === 0) {
    return {
      setup,
      answer: `${body}\nreturn book.get(777)`,
      prompt: 'What does this return?',
      candidates: [`${body}\nreturn book`, `${body}\nreturn book.has(777)`, `${body}\nreturn book.get(${pairs[0][0]})`, `${body}\nreturn book.size`],
      why: `${base} get(777) is undefined because that key was never written. has would be a boolean, and get of a real key returns its value.`,
    }
  }
  if (trick && slot % 3 === 1) {
    return {
      setup,
      answer: `${body}\nreturn book.has(${key})`,
      prompt: 'What does this return?',
      candidates: [`${body}\nreturn book.get(${key})`, `${body}\nreturn book`, `${body}\nreturn book.size`, 'return input'],
      why: `${base} has returns true or false. get would return the stored value, and the map itself is a different result.`,
    }
  }
  return {
    setup,
    answer: `${body}\nreturn book`,
    prompt: 'What does this return?',
    candidates: ['return input', 'return new Map(input)', `${body}\nbook.set(${key + 20}, 0)\nreturn book`, `${body}\nreturn book.size`],
    why: trick
      ? `${base} Setting the same key again replaces the value. A second key, or the size alone, is the miss.`
      : `${base} The returned map includes the writes above. The original map does not.`,
  }
}

function loopDraft(tier: number, slot: number, variant: number, trick: boolean, attempt: number): Draft {
  const data = numbers(tier, variant, attempt)
  const bonus = bonusFor(tier, slot)
  const add = 1 + (variant % 4)
  const stop = trick && slot % 2 === 0 ? '<=' : '<'
  const lines = ['const out = []', `for (let i = 0; i ${stop} input.length; i++) {`]
  if (tier >= 2) lines.push(`  if (i % 2 === 0) out.push((input[i] ?? 0) + ${add})`)
  else lines.push(`  out.push(input[i] + ${add})`)
  if (tier >= 4) lines.push('  if (i === 0) out.push(i)')
  if (tier >= 7) lines.push('  if (i > 2) break')
  lines.push('}')
  if (bonus) lines.push(`out.push(${600 + tier + variant})`)
  let tail = 'out'
  let guard = 0
  while (countSteps(`${lines.join('\n')}\nreturn ${tail}`) < neededSteps(tier, false) && guard < 6) {
    tail = `(${tail}).map((n) => n + ${tier + guard})`
    guard += 1
  }
  const setup = `const input = ${JSON.stringify(data)}`
  const body = lines.join('\n')
  const answer = `${body}\nreturn ${tail}`
  const strict = lines.join('\n').replace('i <= input.length', 'i < input.length')
  return {
    setup,
    answer,
    prompt: 'What does this return?',
    candidates: [
      `${strict}\nreturn ${tail}`,
      `${body.replaceAll(`+ ${add}`, `+ ${add + 1}`)}\nreturn ${tail}`,
      `const out = []\nfor (let i = 0; i < input.length; i++) out.push(i)\nreturn out`,
      `${body}\nreturn out.slice(1)`,
      `${body}\nreturn [...out].reverse()`,
    ],
    why: trick && stop === '<='
      ? `The loop keeps going through i === length. The missing slot becomes 0 before the +${add}, so one extra value is pushed. A loop that stops before length does not.`
      : `The loop walks indexes and pushes values. Even indexes, the extra push, and the final map each change the list. Pushing only the index is a different walk.`,
  }
}

function padBuild(run: string, tier: number, bonus: boolean): string {
  let current = run
  let guard = 0
  while (countSteps(current) < neededSteps(tier, bonus) && guard < 6) {
    if (current.includes('return spot')) {
      current = current.replace('return spot', `if (spot === -1) spot = ${-(guard + 2)}\nreturn spot`)
    } else {
      current = current.replace(/\nreturn (.+)$/, `\nreturn ($1).map((row) => [].concat(row))`)
    }
    guard += 1
  }
  return current
}

function buildDraft(tier: number, slot: number, variant: number, trick: boolean, attempt: number): Draft {
  const rows = grid(tier, variant, attempt)
  const setup = `const input = ${JSON.stringify(rows)}`
  const mark = 8 + variant + (attempt % 3)
  const bonus = bonusFor(tier, slot)
  const pattern = slot % 4
  if (pattern === 0 || pattern === 1) {
    const shared = `const row = new Array(input[0].length).fill(0)
const built = new Array(input.length).fill(row)
built[0][0] = ${mark}
return built`
    const fresh = `const built = Array.from({ length: input.length }, () => new Array(input[0].length).fill(0))
built[0][0] = ${mark}
return built.map((row) => row.map((n) => n + ${tier}))`
    const sharedGrown = `const row = new Array(input[0].length).fill(0)
const built = new Array(input.length).fill(row)
built[0][0] = ${mark}
return built.map((line) => line.map((n) => n + ${tier}))`
    if (trick || pattern === 1) {
      return {
        setup,
        answer: padBuild(sharedGrown, tier, bonus),
        prompt: 'What does this return?',
        candidates: [fresh, 'return input', shared, `return new Array(input.length).fill(0)`],
        why: 'fill was handed one row array, so every row is that same array. Writing the first cell shows up on every row. A function passed to Array.from builds a separate row each time.',
      }
    }
    return {
      setup,
      answer: padBuild(fresh, tier, bonus),
      prompt: 'What does this return?',
      candidates: [sharedGrown, 'return input', shared, `return Array.from({ length: input.length }, () => new Array(input[0].length).fill(${mark}))`],
      why: `Array.from runs the arrow once per row, so each row is its own array. The write changes the first cell only, then each cell gains ${tier}.`,
    }
  }
  const target = rows[0][1] ?? rows[0][0]
  const scan = `const seen = new Set()
seen.add(${target})
let spot = -1
for (let r = 0; r < input.length; r++) {
  for (let c = 0; c < input[r].length; c++) {
    if (input[r][c] === ${target}) spot = r * 10 + c
  }
}
return spot`
  const flipped = scan.replace('r * 10 + c', 'c * 10 + r')
  const firstOnly = scan.replace('let spot = -1', 'let spot = 0').replace('if (input[r][c] ===', 'if (r === 0 && input[r][c] ===')
  if (trick && pattern === 2) {
    return {
      setup,
      answer: padBuild(flipped, tier, bonus),
      prompt: 'What does this return?',
      candidates: [scan, 'return -1', 'return input', firstOnly],
      why: `The value ${target} is found, but the return packs column then row. Row then column is the other way around. -1 would mean the value was missing.`,
    }
  }
  return {
    setup,
    answer: padBuild(scan, tier, bonus),
    prompt: 'What does this return?',
    candidates: [flipped, 'return -1', 'return input', firstOnly],
    why: `${target} is located with a row loop and a column loop. The packed number is row * 10 + column. Swapping them, or stopping after row 0, locates a different spot.`,
  }
}

function asyncBlock(expr: string, waits: number): string {
  const lines = [`  let n = ${expr}`]
  for (let i = 0; i < waits; i += 1) lines.push('  n = await Promise.resolve(n)')
  lines.push('  return n')
  return `(async () => {\n${lines.join('\n')}\n})()`
}

function withWaits(expr: string, needed: number): string {
  let waits = 0
  let code = `return ${asyncBlock(expr, waits)}`
  while (countSteps(code) < needed && waits < 8) {
    waits += 1
    code = `return ${asyncBlock(expr, waits)}`
  }
  return code
}

function padTimeline(lines: string[], needed: number, asyncPad: boolean): string {
  let extra = 0
  const build = () => {
    const head = lines.slice(0, -1)
    const tail = lines[lines.length - 1]
    const pad = Array.from({ length: extra }, () =>
      asyncPad ? '  await Promise.resolve(0)' : 'clearTimeout(setTimeout(() => {}, 0))',
    )
    const body = [...head, ...pad, tail].join('\n')
    return asyncPad ? `return (async () => {\n${body}\n})()` : body
  }
  let code = build()
  while (countSteps(code) < needed && extra < 6) {
    extra += 1
    code = build()
  }
  return code
}

function lifecycleDraft(tier: number, slot: number, attempt: number): Draft {
  const variant = Math.floor(slot / 10)
  const pattern = slot % 8
  const needed = neededSteps(tier, bonusFor(tier, slot))
  const start = 3 + tier + variant + attempt
  const add = 2 + ((variant + attempt) % 3)
  const ticks = 2 + (variant % 3)
  const setup = `const input = ${start}`
  const fulfilled = pattern === 6 ? start + ticks : start + add

  if (pattern === 4) {
    const lines = [
      'var before = 0',
      'var step = before',
      'var out = new Promise((resolve) => {',
      '  if (before === 0) step = 1',
      `  const id = setTimeout(() => resolve(input + ${add}), 0)`,
      '  clearTimeout(id)',
      `  resolve(input + ${add})`,
      '})',
      'var during = step',
      'if (during === 1) step = 2',
      'return step',
    ]
    return {
      setup,
      answer: padTimeline(lines, needed, false),
      prompt: 'What does this return?',
      candidates: ['return 1', 'return 0', `return ${fulfilled}`],
      why: `The executor runs immediately: step becomes 1, the timeout is cleared, and resolve stores ${fulfilled} in out. The line after new Promise sees during === 1 and sets step to 2. The return is step, not out, so the result is 2.`,
    }
  }

  if (pattern === 5) {
    const lines = [
      'var before = 0',
      'var step = before',
      'var out = new Promise((resolve) => {',
      '  if (before === 0) step = 1',
      `  const id = setTimeout(() => resolve(input + ${add}), 0)`,
      '  setTimeout(() => clearTimeout(id), 0)',
      '})',
      'var during = step',
      'if (during === 1) step = 2',
      'return out',
    ]
    return {
      setup,
      answer: padTimeline(lines, needed, false),
      prompt: 'What does this return?',
      candidates: ['return 2', 'return 1', 'return 0'],
      why: `The executor sets step to 1 before the timeout is queued, then the next lines set step to 2. The return is out, not step. The first setTimeout fulfills out with ${fulfilled}. clearTimeout is queued after that timer, so it does not cancel it.`,
    }
  }

  if (pattern === 6) {
    const lines = [
      'var before = 0',
      'var step = before',
      'var out = new Promise((resolve) => {',
      '  if (before === 0) step = 1',
      '  let ticks = 0',
      '  const id = setInterval(() => {',
      '    ticks += 1',
      `    if (ticks === ${ticks}) {`,
      '      clearInterval(id)',
      '      resolve(input + ticks)',
      '    }',
      '  }, 0)',
      '})',
      'var seen = step',
      'await out',
      'return seen',
    ]
    return {
      setup,
      answer: padTimeline(lines, needed, true),
      prompt: 'What does this return?',
      candidates: [`return ${fulfilled}`, 'return 2', 'return 0'],
      why: `The executor sets step to 1 immediately, and seen copies that 1 before await. The interval ticks ${ticks} times, then clearInterval stops it and out fulfills with ${fulfilled}. await waits for that, but the fulfillment is not assigned to seen. The return is seen, which is still 1.`,
    }
  }

  const lines = [
    'var before = 0',
    'var step = before',
    'var out = new Promise((resolve) => {',
    '  if (before === 0) step = 1',
    `  const id = setTimeout(() => resolve(input + ${add}), 0)`,
    '  setTimeout(() => clearTimeout(id), 0)',
    '})',
    'var seen = step',
    'step = await out',
    'return step',
  ]
  return {
    setup,
    answer: padTimeline(lines, needed, true),
    prompt: 'What does this return?',
    candidates: ['return 1', 'return 2', 'return 0'],
    why: `seen copies step while it is still 1, before the timer settles. await out fulfills with ${fulfilled}, and that number is assigned to step. The return is step, so the result is ${fulfilled}. seen is left at 1.`,
  }
}

function promiseDraft(tier: number, slot: number, trick: boolean, attempt: number): Draft {
  const variant = Math.floor(slot / 10)
  const pattern = slot % 8
  if (pattern >= 4) return lifecycleDraft(tier, slot, attempt)
  const bonus = bonusFor(tier, slot)
  const needed = neededSteps(tier, bonus)
  const start = 3 + tier + variant + attempt
  const setup = `const input = ${start}`
  const add = 1 + ((variant + attempt) % 3)
  const ticks = 2 + (variant % 3)

  const timeoutFires = `await new Promise((resolve) => {
    const id = setTimeout(() => resolve(input + ${add}), 0)
    setTimeout(() => clearTimeout(id), 0)
  })`
  const timeoutCleared = `await new Promise((resolve) => {
    const id = setTimeout(() => resolve(input + ${add}), 0)
    clearTimeout(id)
    resolve(input)
  })`
  const intervalFires = `await new Promise((resolve) => {
    let seen = 0
    const id = setInterval(() => {
      seen += 1
      if (seen === ${ticks}) {
        clearInterval(id)
        resolve(input + seen)
      }
    }, 0)
  })`
  const intervalCleared = `await new Promise((resolve) => {
    const id = setInterval(() => resolve(input + ${add}), 0)
    clearInterval(id)
    resolve(input)
  })`

  const fired = pattern === 0 ? start + add : pattern === 2 ? start + ticks : start
  const expr = [timeoutFires, timeoutCleared, intervalFires, intervalCleared][pattern]
  const kept = withWaits(expr, needed)
  if (trick) {
    let waits = 0
    let answer = `void ${asyncBlock(expr, waits)}\nreturn input`
    while (countSteps(answer) < needed && waits < 8) {
      waits += 1
      answer = `void ${asyncBlock(expr, waits)}\nreturn input`
    }
    return {
      setup,
      answer,
      prompt: 'What is input after these lines?',
      candidates: [`return ${fired}`, 'return 0', `return ${fired + 3}`],
      why: `The async function fulfills with ${fired}, and that promise is thrown away. input stays ${start}.`,
    }
  }
  const why =
    pattern === 0
      ? `The first setTimeout fulfills with ${start + add}. clearTimeout is queued after that, so it runs too late to cancel the timer. The result is ${fired}.`
      : pattern === 1
        ? `setTimeout would fulfill with ${start + add}. clearTimeout cancels it first, so await continues with ${start}.`
        : pattern === 2
          ? `setInterval ticks ${ticks} times, then clearInterval stops it. await fulfills with ${start + ticks}.`
          : `setInterval would fulfill with ${start + add}. clearInterval stops it before a tick, so await continues with ${start}.`
  return {
    setup,
    answer: kept,
    prompt: 'What does this fulfill with?',
    candidates: [`return ${start}`, `return ${fired + 5}`, 'return 0'],
    why,
  }
}

function functionDraft(tier: number, slot: number, trick: boolean, attempt: number): Draft {
  const variant = Math.floor(slot / 10)
  const pattern = slot % 7
  const needed = neededSteps(tier, bonusFor(tier, slot))
  const start = 4 + tier + (variant % 4) + attempt
  const setup = `const input = ${start}`
  let extra = 0
  const build = () => {
    const calls = 1 + extra
    const again = (line: string) => Array.from({ length: extra }, () => line).join('\n')
    if (pattern === 0) {
      const value = start + calls
      return {
        value,
        why: trick
          ? `addOne would return ${value}, and that result is thrown away. The return is input, which stays ${start}.`
          : `addOne adds 1. It runs ${calls} time${calls === 1 ? '' : 's'}, so the result is ${value}.`,
        code: `function addOne(n) {
  if (n < 0) return 0
  return n + 1
}
var out = addOne(input)
${again('if (out > 0) out = addOne(out)')}
return ${trick ? 'input' : 'out'}`,
      }
    }
    if (pattern === 1) {
      const value = start + 2 * calls
      return {
        value,
        why: trick
          ? `The arrow saved in add would return ${value}, and that result is thrown away. input stays ${start}.`
          : `add is an arrow saved in a variable. Each call adds 2, and it runs ${calls} time${calls === 1 ? '' : 's'}, so the result is ${value}.`,
        code: `var add = (n) => {
  if (n < 0) return 0
  return n + 2
}
var out = add(input)
${again('if (out > 0) out = add(out)')}
return ${trick ? 'input' : 'out'}`,
      }
    }
    if (pattern === 2) {
      const value = start + 3 * calls
      const invoke = `(function (n) {
  if (n < 0) return 0
  return n + 3
})`
      return {
        value,
        why: trick
          ? `The function is called immediately and would return ${value}. That result is thrown away. input stays ${start}.`
          : `The function is called immediately. Each call adds 3, and it runs ${calls} time${calls === 1 ? '' : 's'}, so the result is ${value}.`,
        code: `var out = ${invoke}(input)
${again(`if (out > 0) out = ${invoke}(out)`)}
return ${trick ? 'input' : 'out'}`,
      }
    }
    if (pattern === 3) {
      const value = start + 1
      return {
        value,
        why: trick
          ? `read is bound to box and would return ${value}. That result is thrown away. input stays ${start}.`
          : `bind locks this to box. read(1) adds 1 to box.n, which is ${start}, so the result is ${value}. Calling it again still reads box.n, not the previous result.`,
        code: `var box = { n: input, read: function (extra) {
  if (extra < 0) return 0
  return this.n + extra
} }
var read = box.read.bind(box)
var out = read(1)
${again('if (out > 0) out = read(1)')}
return ${trick ? 'input' : 'out'}`,
      }
    }
    if (pattern === 4) {
      const value = start + 4 * calls
      return {
        value,
        why: trick
          ? `apply would call total with input and 4 and return ${value}. That result is thrown away. input stays ${start}.`
          : `apply passes [value, 4] as the arguments. Each call adds 4, and it runs ${calls} time${calls === 1 ? '' : 's'}, so the result is ${value}.`,
        code: `function total(a, b) {
  if (a < 0) return 0
  return a + b
}
var out = total.apply(null, [input, 4])
${again('if (out > 0) out = total.apply(null, [out, 4])')}
return ${trick ? 'input' : 'out'}`,
      }
    }
    if (pattern === 5) {
      const value = (start * (start + 1)) / 2
      return {
        value,
        why: trick
          ? `down(${start}) adds the numbers from ${start} down to 1 and would return ${value}. That result is thrown away. input stays ${start}.`
          : `down calls itself with n - 1 until it reaches 0, adding each n. down(${start}) is ${value}.`,
        code: `function down(n) {
  if (n === 0) return 0
  return n + down(n - 1)
}
var out = down(input)
${again('if (out > 0) out = down(input)')}
return ${trick ? 'input' : 'out'}`,
      }
    }
    const value = start + 2
    return {
      value,
      why: trick
        ? `call would run read with this set to box and return ${value}. That result is thrown away. input stays ${start}.`
        : `call runs read with this set to box and 2 as extra. box.n is ${start}, so the result is ${value}.`,
      code: `var box = { n: input }
function read(extra) {
  if (extra < 0) return 0
  return this.n + extra
}
var out = read.call(box, 2)
${again('if (out > 0) out = read.call(box, 2)')}
return ${trick ? 'input' : 'out'}`,
    }
  }
  let built = build()
  while (countSteps(built.code) < needed && extra < 8) {
    extra += 1
    built = build()
  }
  const other = built.value === start ? start + 1 : start
  return {
    setup,
    answer: built.code,
    prompt: 'What does this return?',
    candidates: [`return ${other}`, 'return 0', `return ${built.value + 5}`],
    why: built.why,
  }
}

function draftFor(topic: Topic, tier: number, slot: number, trick: boolean, attempt: number): Draft {
  const variant = Math.floor(slot / 10)
  if (topic === 'array') return arrayDraft(tier, slot, variant, trick, attempt)
  if (topic === 'matrix') return matrixDraft(tier, slot, variant, trick, attempt)
  if (topic === 'set') return setDraft(tier, slot, variant, trick, attempt)
  if (topic === 'map') return mapDraft(tier, slot, variant, trick, attempt)
  if (topic === 'loop') return loopDraft(tier, slot, variant, trick, attempt)
  if (topic === 'promise') return promiseDraft(tier, slot, trick, attempt)
  if (topic === 'function') return functionDraft(tier, slot, trick, attempt)
  return buildDraft(tier, slot, variant, trick, attempt)
}

function materialize(topic: Topic, level: number, tier: number, slot: number, trick: boolean): RoundFile {
  const id = `r${level}-${topic}-${String(slot).padStart(2, '0')}`
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const draft = draftFor(topic, tier, slot, trick, attempt)
    try {
      const before = draw(draft.setup, 'return input')
      const answerBoard = draw(draft.setup, draft.answer)
      const seen = new Set([JSON.stringify(answerBoard)])
      const wrongs: { run: string; board: Board }[] = []
      const candidates = [
        ...draft.candidates,
        'return []',
        'return 0',
        'return input.length',
        'return [...input].reverse()',
        'return input.slice(0, 1)',
      ]
      for (const candidate of candidates) {
        if (candidate === draft.answer) continue
        try {
          const board = draw(draft.setup, candidate)
          const key = JSON.stringify(board)
          if (seen.has(key)) continue
          seen.add(key)
          wrongs.push({ run: candidate, board })
        } catch {
          continue
        }
      }
      if (wrongs.length < 3) continue
      if (countSteps(draft.answer) < Math.min(6, tier + 1)) continue
      const chosen = wrongs.slice(0, 3)
      for (let i = 0; i < chosen.length; i += 1) {
        for (let j = i + 1; j < chosen.length; j += 1) {
          if (sameBoard(chosen[i].board, chosen[j].board)) throw new Error('pair')
        }
      }
      return {
        id,
        topic,
        level,
        trick,
        prompt: draft.prompt,
        before,
        code: showRun(draft.answer),
        setup: draft.setup,
        run: draft.answer,
        choices: [
          { id: 'yes', board: answerBoard },
          { id: 'no-1', board: chosen[0].board },
          { id: 'no-2', board: chosen[1].board },
          { id: 'no-3', board: chosen[2].board },
        ],
        answerId: 'yes',
        why: draft.why,
      }
    } catch {
      continue
    }
  }
  throw new Error(`could not build ${id}`)
}

async function materializeSettled(topic: Topic, level: number, tier: number, slot: number, trick: boolean): Promise<RoundFile> {
  const id = `r${level}-${topic}-${String(slot).padStart(2, '0')}`
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const draft = draftFor(topic, tier, slot, trick, attempt)
    try {
      const before = await drawSettled(draft.setup, 'return input')
      const answerBoard = await drawSettled(draft.setup, draft.answer)
      const seen = new Set([JSON.stringify(answerBoard)])
      const wrongs: { run: string; board: Board }[] = []
      const candidates = [...draft.candidates, 'return 0', 'return Promise.resolve(0)', 'return Promise.resolve(1)']
      for (const candidate of candidates) {
        if (candidate === draft.answer) continue
        try {
          const board = await drawSettled(draft.setup, candidate)
          const key = JSON.stringify(board)
          if (seen.has(key)) continue
          seen.add(key)
          wrongs.push({ run: candidate, board })
        } catch {
          continue
        }
      }
      if (wrongs.length < 3) continue
      if (countSteps(draft.answer) < Math.min(6, tier + 1)) continue
      const chosen = wrongs.slice(0, 3)
      return {
        id,
        topic,
        level,
        trick,
        prompt: draft.prompt,
        before,
        code: showRun(draft.answer),
        setup: draft.setup,
        run: draft.answer,
        choices: [
          { id: 'yes', board: answerBoard },
          { id: 'no-1', board: chosen[0].board },
          { id: 'no-2', board: chosen[1].board },
          { id: 'no-3', board: chosen[2].board },
        ],
        answerId: 'yes',
        why: draft.why,
      }
    } catch {
      continue
    }
  }
  throw new Error(`could not build ${id}`)
}

const dir = new URL('../src/play/levels/', import.meta.url)
mkdirSync(dir, { recursive: true })

const means: number[] = []
const tricks: number[] = []
for (let level = 3; level <= 14; level += 1) {
  const tier = level - 2
  const existing = JSON.parse(readFileSync(new URL(`${level}.json`, dir), 'utf8')) as RoundFile[]
  const rounds = existing.filter((round) => round.topic !== 'function')
  for (const [topic, total] of TOPICS) {
    if (topic !== 'function') continue
    const tricksForTopic = trickCount(total, tier)
    for (let slot = 0; slot < total; slot += 1) {
      rounds.push(materialize(topic, level, tier, slot, slot < tricksForTopic))
    }
  }
  const mean = rounds.reduce((sum, round) => sum + countSteps(round.run), 0) / rounds.length
  const trickTotal = rounds.filter((round) => round.trick).length
  means.push(mean)
  tricks.push(trickTotal)
  writeFileSync(new URL(`${level}.json`, dir), JSON.stringify(rounds))
  console.log(`level ${level}: ${rounds.length} rounds, ${trickTotal} tricks, mean steps ${mean.toFixed(2)}`)
}

for (let i = 1; i < means.length; i += 1) {
  if (!(means[i] > means[i - 1])) throw new Error(`mean steps did not rise at tier ${i + 1}`)
  if (!(tricks[i] > tricks[i - 1])) throw new Error(`tricks did not rise at tier ${i + 1}`)
}
console.log('wrote rank banks')
