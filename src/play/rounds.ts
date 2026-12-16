import { array, mapEntries, matrix, scalar, set, type Board } from './board.ts'
import { extraRounds } from './bank.ts'
import { patternRounds as loadedPatterns } from './pattern-bank.ts'
import { locateQuestion } from './question-numbers.ts'

export const sections = [
  { id: 'array', label: 'Arrays' },
  { id: 'matrix', label: 'Matrices' },
  { id: 'build', label: 'Build & Locate' },
  { id: 'set', label: 'Sets' },
  { id: 'map', label: 'Maps' },
  { id: 'loop', label: 'Loops' },
  { id: 'promise', label: 'Promises/Async' },
  { id: 'function', label: 'Functions' },
  { id: 'pattern', label: 'Patterns' },
] as const

export type Topic = (typeof sections)[number]['id']
export const quizLengths = [5, 10, 15, 20] as const
export type QuizLength = (typeof quizLengths)[number]

export type Choice = {
  id: string
  board?: Board
  /** Statements that use `input` and return the value this choice produces. */
  run?: string
}

export type Round = {
  id: string
  topic: Topic
  prompt: string
  before?: Board
  /** Expression or statements shown to the player. */
  code?: string
  /** Declares `input`. */
  setup: string
  /** When set, the round asks what this returns. Includes its own return. */
  run?: string
  /** Shown when the player picks which snippet produced it. */
  after?: Board
  choices: Choice[]
  answerId: string
  why: string
  /** 0 is the Apprentice bank. 3–14 are Journeyman I through Grandmaster III. */
  level?: number
  trick?: boolean
}

const coreRounds: Round[] = [
  {
    id: 'map-double',
    topic: 'array',
    prompt: 'What does this return?',
    before: array([1, 2, 3]),
    code: 'input.map((n) => n * 2)',
    setup: 'const input = [1, 2, 3]',
    run: 'return input.map((n) => n * 2)',
    choices: [
      { id: 'doubled', board: array([2, 4, 6]) },
      { id: 'same', board: array([1, 2, 3]) },
      { id: 'plus', board: array([2, 3, 4]) },
    ],
    answerId: 'doubled',
    why: 'map builds a new array with one result per item. The original stays [1, 2, 3].',
  },
  {
    id: 'foreach-returns',
    topic: 'array',
    prompt: 'What does this return?',
    before: array([1, 2, 3]),
    code: 'input.forEach((n) => n * 2)',
    setup: 'const input = [1, 2, 3]',
    run: 'return input.forEach((n) => n * 2)',
    choices: [
      { id: 'none', board: scalar('undefined') },
      { id: 'doubled', board: array([2, 4, 6]) },
      { id: 'same', board: array([1, 2, 3]) },
    ],
    answerId: 'none',
    why: 'forEach visits each item and then returns undefined. It does not collect what the callback returns. Use map when you want a new array.',
  },
  {
    id: 'filter-evens',
    topic: 'array',
    prompt: 'What does this return?',
    before: array([1, 2, 3, 4, 5]),
    code: 'input.filter((n) => n % 2 === 0)',
    setup: 'const input = [1, 2, 3, 4, 5]',
    run: 'return input.filter((n) => n % 2 === 0)',
    choices: [
      { id: 'evens', board: array([2, 4]) },
      { id: 'odds', board: array([1, 3, 5]) },
      { id: 'all', board: array([1, 2, 3, 4, 5]) },
    ],
    answerId: 'evens',
    why: 'filter keeps the items where the callback returns true, in the order it met them.',
  },
  {
    id: 'sort-text',
    topic: 'array',
    prompt: 'Which call leaves this array?',
    before: array([10, 2, 1]),
    after: array([1, 10, 2]),
    setup: 'const input = [10, 2, 1]',
    choices: [
      { id: 'plain', run: 'return input.sort()' },
      { id: 'numeric', run: 'return input.sort((a, b) => a - b)' },
      { id: 'flip', run: 'return [...input].reverse()' },
    ],
    answerId: 'plain',
    why: 'sort() with no compare function turns the numbers into text. "10" sits between "1" and "2". Pass (a, b) => a - b when you want numeric order. sort also rewrites the original array.',
  },
  {
    id: 'sort-numeric',
    topic: 'array',
    prompt: 'What does this return?',
    before: array([10, 2, 1]),
    code: 'input.sort((a, b) => a - b)',
    setup: 'const input = [10, 2, 1]',
    run: 'return input.sort((a, b) => a - b)',
    choices: [
      { id: 'numeric', board: array([1, 2, 10]) },
      { id: 'text', board: array([1, 10, 2]) },
      { id: 'same', board: array([10, 2, 1]) },
    ],
    answerId: 'numeric',
    why: 'A negative result means a comes first. a - b does that for numbers. The same array is rewritten, and that array is what sort returns.',
  },
  {
    id: 'flatmap-pairs',
    topic: 'array',
    prompt: 'What does this return?',
    before: array([1, 2, 3]),
    code: 'input.flatMap((n) => [n, n * 10])',
    setup: 'const input = [1, 2, 3]',
    run: 'return input.flatMap((n) => [n, n * 10])',
    choices: [
      { id: 'flat', board: array([1, 10, 2, 20, 3, 30]) },
      { id: 'nested', board: matrix([[1, 10], [2, 20], [3, 30]]) },
      { id: 'grouped', board: array([1, 2, 3, 10, 20, 30]) },
    ],
    answerId: 'flat',
    why: 'map would leave an array of pairs. flatMap maps, then opens one level, so the pairs spill into one list.',
  },
  {
    id: 'slice-keeps',
    topic: 'array',
    prompt: 'What is input after this line?',
    before: array(['a', 'b', 'c', 'd']),
    code: 'input.slice(1, 3)',
    setup: "const input = ['a', 'b', 'c', 'd']",
    run: "input.slice(1, 3)\nreturn input",
    choices: [
      { id: 'same', board: array(['a', 'b', 'c', 'd']) },
      { id: 'copy', board: array(['b', 'c']) },
      { id: 'ends', board: array(['a', 'd']) },
    ],
    answerId: 'same',
    why: 'slice copies. input is untouched. The copy, which this line returns and then throws away, is [\'b\', \'c\']. The end index is not included.',
  },
  {
    id: 'splice-input',
    topic: 'array',
    prompt: 'What is input after this line?',
    before: array(['a', 'b', 'c', 'd']),
    code: 'input.splice(1, 2)',
    setup: "const input = ['a', 'b', 'c', 'd']",
    run: 'input.splice(1, 2)\nreturn input',
    choices: [
      { id: 'left', board: array(['a', 'd']) },
      { id: 'removed', board: array(['b', 'c']) },
      { id: 'same', board: array(['a', 'b', 'c', 'd']) },
    ],
    answerId: 'left',
    why: 'splice(1, 2) deletes two items starting at index 1, and it does that inside input. The return value is the deleted piece, [\'b\', \'c\'], not the array you still hold.',
  },
  {
    id: 'splice-return',
    topic: 'array',
    prompt: 'What does this return?',
    before: array(['a', 'b', 'c', 'd']),
    code: 'input.splice(1, 2)',
    setup: "const input = ['a', 'b', 'c', 'd']",
    run: 'return input.splice(1, 2)',
    choices: [
      { id: 'removed', board: array(['b', 'c']) },
      { id: 'left', board: array(['a', 'd']) },
      { id: 'same', board: array(['a', 'b', 'c', 'd']) },
    ],
    answerId: 'removed',
    why: 'The return is the items that were removed. input itself is now [\'a\', \'d\'].',
  },
  {
    id: 'reduce-sum',
    topic: 'array',
    prompt: 'What does this return?',
    before: array([1, 2, 3, 4]),
    code: 'input.reduce((sum, n) => sum + n, 0)',
    setup: 'const input = [1, 2, 3, 4]',
    run: 'return input.reduce((sum, n) => sum + n, 0)',
    choices: [
      { id: 'sum', board: scalar('10') },
      { id: 'product', board: scalar('24') },
      { id: 'wrapped', board: array([10]) },
    ],
    answerId: 'sum',
    why: 'reduce folds the array into one value. The 0 is the sum before any item is seen. An empty array would return that 0.',
  },
  {
    id: 'reverse-rewrites',
    topic: 'array',
    prompt: 'What is input after this line?',
    before: array([1, 2, 3]),
    code: 'input.reverse()',
    setup: 'const input = [1, 2, 3]',
    run: 'input.reverse()\nreturn input',
    choices: [
      { id: 'flipped', board: array([3, 2, 1]) },
      { id: 'same', board: array([1, 2, 3]) },
      { id: 'drop', board: array([2, 3]) },
    ],
    answerId: 'flipped',
    why: 'reverse rewrites the array you called it on and returns that same array. To keep the original, copy first: [...input].reverse() or input.toReversed().',
  },
  {
    id: 'filter-then-map',
    topic: 'array',
    prompt: 'What does this return?',
    before: array([1, 2, 3, 4, 5, 6]),
    code: 'input.filter((n) => n % 2 === 0).map((n) => n * 10)',
    setup: 'const input = [1, 2, 3, 4, 5, 6]',
    run: 'return input.filter((n) => n % 2 === 0).map((n) => n * 10)',
    choices: [
      { id: 'tens', board: array([20, 40, 60]) },
      { id: 'all-tens', board: array([10, 20, 30, 40, 50, 60]) },
      { id: 'evens', board: array([2, 4, 6]) },
    ],
    answerId: 'tens',
    why: 'filter runs first and hands [2, 4, 6] to map. map never sees the odds.',
  },
  {
    id: 'flat-one',
    topic: 'array',
    prompt: 'What does this return?',
    before: array([1, [2, 3], 4]),
    code: 'input.flat()',
    setup: 'const input = [1, [2, 3], 4]',
    run: 'return input.flat()',
    choices: [
      { id: 'opened', board: array([1, 2, 3, 4]) },
      { id: 'same', board: array([1, [2, 3], 4]) },
      { id: 'twice', board: array([1, 2, 3, 4, 1, 2, 3, 4]) },
    ],
    answerId: 'opened',
    why: 'flat() with no argument opens one level. The pair [2, 3] spills into the outer array. Deeper nesting would stay nested.',
  },
  {
    id: 'flat-stops',
    topic: 'array',
    prompt: 'What does this return?',
    before: array([1, [2, [3]]]),
    code: 'input.flat()',
    setup: 'const input = [1, [2, [3]]]',
    run: 'return input.flat()',
    choices: [
      { id: 'one', board: array([1, 2, [3]]) },
      { id: 'all', board: array([1, 2, 3]) },
      { id: 'same', board: array([1, [2, [3]]]) },
    ],
    answerId: 'one',
    why: 'One flat opens the outer pair and stops. [3] is still an array. flat(2) would open that too.',
  },
  {
    id: 'matrix-plus',
    topic: 'matrix',
    prompt: 'What does this return?',
    before: matrix([
      [1, 2],
      [3, 4],
    ]),
    code: 'input.map((row) => row.map((n) => n + 1))',
    setup: 'const input = [[1, 2], [3, 4]]',
    run: 'return input.map((row) => row.map((n) => n + 1))',
    choices: [
      {
        id: 'plus',
        board: matrix([
          [2, 3],
          [4, 5],
        ]),
      },
      { id: 'flat', board: array([2, 3, 4, 5]) },
      {
        id: 'same',
        board: matrix([
          [1, 2],
          [3, 4],
        ]),
      },
    ],
    answerId: 'plus',
    why: 'The outer map walks rows. The inner map walks the cells of one row. You get a new matrix, not one long array.',
  },
  {
    id: 'matrix-flat',
    topic: 'matrix',
    prompt: 'What does this return?',
    before: matrix([
      [1, 2],
      [3, 4],
    ]),
    code: 'input.flat()',
    setup: 'const input = [[1, 2], [3, 4]]',
    run: 'return input.flat()',
    choices: [
      { id: 'row', board: array([1, 2, 3, 4]) },
      {
        id: 'same',
        board: matrix([
          [1, 2],
          [3, 4],
        ]),
      },
      { id: 'cols', board: array([1, 3, 2, 4]) },
    ],
    answerId: 'row',
    why: 'A matrix is an array of rows. flat() opens each row in order, left to right, top to bottom.',
  },
  {
    id: 'matrix-columns',
    topic: 'matrix',
    prompt: 'What does this return?',
    before: matrix([
      [1, 2, 3],
      [4, 5, 6],
    ]),
    code: `const out = []
for (let col = 0; col < input[0].length; col++) {
  const column = []
  for (let row = 0; row < input.length; row++) {
    column.push(input[row][col])
  }
  out.push(column)
}
out`,
    setup: 'const input = [[1, 2, 3], [4, 5, 6]]',
    run: `const out = []
for (let col = 0; col < input[0].length; col++) {
  const column = []
  for (let row = 0; row < input.length; row++) column.push(input[row][col])
  out.push(column)
}
return out`,
    choices: [
      {
        id: 'cols',
        board: matrix([
          [1, 4],
          [2, 5],
          [3, 6],
        ]),
      },
      {
        id: 'same',
        board: matrix([
          [1, 2, 3],
          [4, 5, 6],
        ]),
      },
      { id: 'flat', board: array([1, 2, 3, 4, 5, 6]) },
    ],
    answerId: 'cols',
    why: 'The outer loop picks a column. The inner loop walks down the rows and reads that column. Each push is a new row in the result.',
  },
  {
    id: 'matrix-sums',
    topic: 'matrix',
    prompt: 'What does this return?',
    before: matrix([
      [1, 2],
      [3, 4],
    ]),
    code: 'input.map((row) => row.reduce((sum, n) => sum + n, 0))',
    setup: 'const input = [[1, 2], [3, 4]]',
    run: 'return input.map((row) => row.reduce((sum, n) => sum + n, 0))',
    choices: [
      { id: 'sums', board: array([3, 7]) },
      { id: 'total', board: scalar('10') },
      {
        id: 'same',
        board: matrix([
          [1, 2],
          [3, 4],
        ]),
      },
    ],
    answerId: 'sums',
    why: 'map still returns one item per row. Each item is that row folded into a sum, so the matrix becomes a plain array of row totals.',
  },
  {
    id: 'set-dedupe',
    topic: 'set',
    prompt: 'What does this return?',
    before: array([1, 2, 2, 3, 1]),
    code: 'new Set(input)',
    setup: 'const input = [1, 2, 2, 3, 1]',
    run: 'return new Set(input)',
    choices: [
      { id: 'first', board: set([1, 2, 3]) },
      { id: 'all', board: set([1, 2, 2, 3, 1]) },
      { id: 'desc', board: set([3, 2, 1]) },
    ],
    answerId: 'first',
    why: 'A Set stores a value once. Order is the first time each value appeared, not sorted order.',
  },
  {
    id: 'set-add',
    topic: 'set',
    prompt: 'What is input after these lines?',
    before: set([1, 2]),
    code: `input.add(2)
input.add(3)`,
    setup: 'const input = new Set([1, 2])',
    run: `input.add(2)
input.add(3)
return input`,
    choices: [
      { id: 'grew', board: set([1, 2, 3]) },
      { id: 'dup', board: set([1, 2, 2, 3]) },
      { id: 'only-new', board: set([3]) },
    ],
    answerId: 'grew',
    why: 'add(2) finds 2 already there and changes nothing. add(3) appends 3. add returns the set, which is handy for chaining and easy to mistake for a boolean.',
  },
  {
    id: 'set-needs-array',
    topic: 'set',
    prompt: 'Which expression returns this?',
    before: set(['a', 'b']),
    after: array(['A', 'B']),
    setup: "const input = new Set(['a', 'b'])",
    choices: [
      { id: 'spread', run: 'return [...input].map((letter) => letter.toUpperCase())' },
      { id: 'each', run: 'return input.forEach((letter) => letter.toUpperCase())' },
      { id: 'filter', run: "return [...input].filter((letter) => letter === 'a')" },
    ],
    answerId: 'spread',
    why: 'Set has forEach and no map. Spread it into an array, then map. forEach would return undefined instead of collecting the letters.',
  },
  {
    id: 'set-for-of',
    topic: 'set',
    prompt: 'What does this return?',
    before: set([3, 1, 2]),
    code: `const out = []
for (const n of input) out.push(n)
out`,
    setup: 'const input = new Set([3, 1, 2])',
    run: `const out = []
for (const n of input) out.push(n)
return out`,
    choices: [
      { id: 'seen', board: array([3, 1, 2]) },
      { id: 'sorted', board: array([1, 2, 3]) },
      { id: 'back', board: array([2, 1, 3]) },
    ],
    answerId: 'seen',
    why: 'for...of follows insertion order. Nothing about a Set sorts it.',
  },
  {
    id: 'map-foreach-value-first',
    topic: 'map',
    prompt: 'What does this return?',
    before: mapEntries([
      ['a', 1],
      ['b', 2],
    ]),
    code: `const out = []
input.forEach((first) => out.push(first))
out`,
    setup: "const input = new Map([['a', 1], ['b', 2]])",
    run: `const out = []
input.forEach((first) => out.push(first))
return out`,
    choices: [
      { id: 'values', board: array([1, 2]) },
      { id: 'keys', board: array(['a', 'b']) },
      { id: 'pairs', board: array(['a1', 'b2']) },
    ],
    answerId: 'values',
    why: 'Map forEach calls you with (value, key). The first argument is the value. for...of is the loop that hands you [key, value].',
  },
  {
    id: 'map-update-keeps-place',
    topic: 'map',
    prompt: 'What is input after these lines?',
    before: mapEntries([]),
    code: `input.set('b', 1)
input.set('a', 2)
input.set('b', 3)`,
    setup: 'const input = new Map()',
    run: `input.set('b', 1)
input.set('a', 2)
input.set('b', 3)
return input`,
    choices: [
      {
        id: 'updated',
        board: mapEntries([
          ['b', 3],
          ['a', 2],
        ]),
      },
      {
        id: 'reordered',
        board: mapEntries([
          ['a', 2],
          ['b', 3],
        ]),
      },
      {
        id: 'both',
        board: mapEntries([
          ['b', 1],
          ['a', 2],
          ['b', 3],
        ]),
      },
    ],
    answerId: 'updated',
    why: 'Setting a key that is already there replaces the value and leaves that key where it was first inserted. b stays first.',
  },
  {
    id: 'map-keys',
    topic: 'map',
    prompt: 'What does this return?',
    before: mapEntries([
      ['a', 1],
      ['b', 2],
    ]),
    code: '[...input.keys()]',
    setup: "const input = new Map([['a', 1], ['b', 2]])",
    run: 'return [...input.keys()]',
    choices: [
      { id: 'keys', board: array(['a', 'b']) },
      { id: 'values', board: array([1, 2]) },
      { id: 'glued', board: array(['a1', 'b2']) },
    ],
    answerId: 'keys',
    why: 'keys() walks keys. values() walks values. entries() walks [key, value] pairs. Spreading the iterator gives you an array.',
  },
  {
    id: 'map-for-of-pairs',
    topic: 'map',
    prompt: 'What does this return?',
    before: mapEntries([
      ['a', 1],
      ['b', 2],
    ]),
    code: `const out = []
for (const [key, value] of input) out.push(key + ':' + value)
out`,
    setup: "const input = new Map([['a', 1], ['b', 2]])",
    run: `const out = []
for (const [key, value] of input) out.push(key + ':' + value)
return out`,
    choices: [
      { id: 'pairs', board: array(['a:1', 'b:2']) },
      { id: 'values', board: array(['1:a', '2:b']) },
      { id: 'keys', board: array(['a', 'b']) },
    ],
    answerId: 'pairs',
    why: 'for...of on a Map yields [key, value]. That is the reverse of the argument order in Map.forEach, which is (value, key).',
  },
  {
    id: 'for-of-values',
    topic: 'loop',
    prompt: 'What does this return?',
    before: array([2, 5]),
    code: `const out = []
for (const n of input) out.push(n * 2)
out`,
    setup: 'const input = [2, 5]',
    run: `const out = []
for (const n of input) out.push(n * 2)
return out`,
    choices: [
      { id: 'values', board: array([4, 10]) },
      { id: 'indexes', board: array([0, 1]) },
      { id: 'same', board: array([2, 5]) },
    ],
    answerId: 'values',
    why: 'for...of gives you the element. The index is not part of that loop unless you keep a counter yourself.',
  },
  {
    id: 'for-index',
    topic: 'loop',
    prompt: 'What does this return?',
    before: array(['a', 'b', 'c']),
    code: `const out = []
for (let i = 0; i < input.length; i++) out.push(i)
out`,
    setup: "const input = ['a', 'b', 'c']",
    run: `const out = []
for (let i = 0; i < input.length; i++) out.push(i)
return out`,
    choices: [
      { id: 'indexes', board: array([0, 1, 2]) },
      { id: 'values', board: array(['a', 'b', 'c']) },
      { id: 'one', board: array([1, 2, 3]) },
    ],
    answerId: 'indexes',
    why: 'This loop pushes i, the counter. input[i] would be the letter. Indexes start at 0.',
  },
  {
    id: 'while-step',
    topic: 'loop',
    prompt: 'What does this return?',
    before: array([10, 20, 30, 40]),
    code: `const out = []
let i = 0
while (i < input.length) {
  out.push(input[i])
  i += 2
}
out`,
    setup: 'const input = [10, 20, 30, 40]',
    run: `const out = []
let i = 0
while (i < input.length) {
  out.push(input[i])
  i += 2
}
return out`,
    choices: [
      { id: 'evens', board: array([10, 30]) },
      { id: 'odds', board: array([20, 40]) },
      { id: 'all', board: array([10, 20, 30, 40]) },
    ],
    answerId: 'evens',
    why: 'The while loop keeps going while i is still inside the array. i += 2 skips every other item. If you forget to move i, the loop never ends.',
  },
  {
    id: 'while-find',
    topic: 'loop',
    prompt: 'What does this return?',
    before: array([4, 5, 1, 9]),
    code: `let i = 0
while (input[i] !== 1) i += 1
i`,
    setup: 'const input = [4, 5, 1, 9]',
    run: `let i = 0
while (input[i] !== 1) i += 1
return i`,
    choices: [
      { id: 'index', board: scalar('2') },
      { id: 'value', board: scalar('1') },
      { id: 'last', board: scalar('3') },
    ],
    answerId: 'index',
    why: 'The loop stops when input[i] is 1. i is the index where that happened, which is 2. The value 1 is what you compared, not what you returned.',
  },
  {
    id: 'for-in-keys',
    topic: 'loop',
    prompt: 'What does this return?',
    before: array(['a', 'b']),
    code: `const out = []
for (const key in input) out.push(key)
out`,
    setup: "const input = ['a', 'b']",
    run: `const out = []
for (const key in input) out.push(key)
return out`,
    choices: [
      { id: 'strings', board: array(['0', '1']) },
      { id: 'numbers', board: array([0, 1]) },
      { id: 'values', board: array(['a', 'b']) },
    ],
    answerId: 'strings',
    why: "for...in walks keys, and an array's keys are the strings '0' and '1'. The quotes in the result are the tell. for...of is the loop that walks values.",
  },
  {
    id: 'which-pushes-index',
    topic: 'loop',
    prompt: 'Which snippet returns this?',
    before: array(['x', 'y', 'z']),
    after: array([0, 1, 2]),
    setup: "const input = ['x', 'y', 'z']",
    choices: [
      {
        id: 'index',
        run: `const out = []
for (let i = 0; i < input.length; i++) out.push(i)
return out`,
      },
      {
        id: 'of',
        run: `const out = []
for (const item of input) out.push(item)
return out`,
      },
      {
        id: 'each',
        run: `const out = []
input.forEach((item) => out.push(item))
return out`,
      },
    ],
    answerId: 'index',
    why: 'Only the counted for loop pushed the index. for...of and forEach both handed over the letter.',
  },
]

export const rounds: Round[] = [...coreRounds, ...extraRounds]

const patterns = loadedPatterns as Round[]

const levelBanks = import.meta.glob('./levels/*.json', { import: 'default' }) as Record<
  string,
  () => Promise<Round[]>
>

export async function roundByNumber(n: number): Promise<Round | null> {
  const spot = locateQuestion(n)
  if (!spot) return null
  if ('id' in spot) return rounds.find((round) => round.id === spot.id) ?? patterns.find((round) => round.id === spot.id) ?? null
  const load = levelBanks[`./levels/${spot.level}.json`]
  if (!load) return null
  const bank = await load()
  return bank[spot.index] ?? null
}

export async function roundsFor(topics: readonly Topic[], level = 0, pastNovice = false): Promise<Round[]> {
  const chosen = new Set(topics)
  const load = level > 0 ? levelBanks[`./levels/${level}.json`] : undefined
  const source = load ? await load() : rounds
  const picked = source.filter((round) => {
    if (!chosen.has(round.topic)) return false
    if (level === 0 && round.id.startsWith('promise-timer-')) return pastNovice
    return true
  })
  if (!chosen.has('pattern')) return picked
  return picked.concat(patterns.filter((round) => (round.level ?? 0) === level))
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    const current = copy[index]
    copy[index] = copy[swap]
    copy[swap] = current
  }
  return copy
}
