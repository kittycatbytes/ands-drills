import { sameBoard, valueToBoard } from '../src/play/board.ts'
import { after, ask, match, type Scenario } from './scenario.ts'

function draw(setup: string, run: string) {
  return valueToBoard(new Function(`${setup}\n${run}`)())
}

const problems: string[] = []

function checked(scenario: Scenario): Scenario {
  try {
    draw(scenario.setup, 'return input')
    const boards = [scenario.answer, ...scenario.wrong].map((run) => draw(scenario.setup, run))
    for (let i = 0; i < boards.length; i += 1) {
      for (let j = i + 1; j < boards.length; j += 1) {
        if (sameBoard(boards[i], boards[j])) {
          problems.push(`${scenario.id} boards ${i} and ${j} match ${JSON.stringify(boards[i])}`)
        }
      }
    }
  } catch (error) {
    problems.push(`${scenario.id} ${error instanceof Error ? error.message : String(error)}`)
  }
  return scenario
}

function grid(rows: number[][]): string {
  return `const input = ${JSON.stringify(rows)}`
}

function nums(items: number[]): string {
  return `const input = ${JSON.stringify(items)}`
}

const arrayFill: Scenario[] = [
  ask(
    'fill-a01',
    'array',
    nums([2, 5, 7]),
    'return input.map((n) => n * 3)',
    ['return input.map((n) => n + 3)', 'return input'],
    'map multiplies each item by 3 and returns a new array. Adding 3 shifts the values instead of scaling them.',
  ),
  ask(
    'fill-a02',
    'array',
    nums([4, 1, 6]),
    'return input.map((n) => n * 4)',
    ['return input.map((n) => n + 4)', 'return input.map((n) => n * 2)'],
    'Each item is multiplied by 4. Adding 4 and multiplying by 2 are different walks over the same array.',
  ),
  ask(
    'fill-a03',
    'array',
    nums([8, 8, 8]),
    'return input.map((n, i) => n + i)',
    ['return input.map((n, i) => n * i)', 'return input'],
    'The second argument is the index. 8+0, 8+1, 8+2. Multiplying by the index turns the first item into 0.',
  ),
  ask(
    'fill-a04',
    'array',
    nums([3, 1, 4]),
    'return input.map((n, i) => n + i)',
    ['return input.map((n) => n + 1)', 'return input.map((_, i) => i)'],
    'Value plus index is 3, 2, 6. Adding 1 to the value ignores the index. Returning only the index drops the values.',
  ),
  ask(
    'fill-a05',
    'array',
    nums([1, 4, 2, 8, 3]),
    'return input.filter((n) => n > 3)',
    ['return input.filter((n) => n < 3)', 'return input'],
    'filter keeps items that pass, in the order it met them. Greater than 3 keeps 4 and 8. Less than 3 keeps 1 and 2.',
  ),
  ask(
    'fill-a06',
    'array',
    nums([5, 5, 1, 9]),
    'return input.filter((n) => n > 5)',
    ['return input.filter((n) => n >= 5)', 'return input'],
    '5 is not greater than 5, so both 5s drop and 9 stays. >= would keep the 5s as well.',
  ),
  ask(
    'fill-a07',
    'array',
    nums([9, 8, 7, 6]),
    'return input.filter((_, i) => i % 2 === 0)',
    ['return input.filter((_, i) => i % 2 === 1)', 'return input'],
    'This filter looks at the index. Even indexes are 9 and 7. Odd indexes are 8 and 6.',
  ),
  ask(
    'fill-a08',
    'array',
    nums([2, 4, 6, 8, 10]),
    'return input.filter((_, i) => i % 2 === 0)',
    ['return input.filter((n) => n % 2 === 0)', 'return input.filter((_, i) => i % 2 === 1)'],
    'The callback skips the value and keeps even indexes: 2, 6, and 10. Filtering the values would keep 2, 4, 6, 8, and 10, because every item is even. Odd indexes are 4 and 8.',
  ),
  ask(
    'fill-a09',
    'array',
    nums([4, 11, 2]),
    'return input.sort((a, b) => a - b)',
    ['return input.sort((a, b) => b - a)', 'return input.sort()'],
    'a - b sorts numbers upward. b - a sorts downward. sort() with no function compares text, so "11" lands before "2".',
  ),
  ask(
    'fill-a10',
    'array',
    nums([20, 3, 10]),
    'return input.toSorted((a, b) => a - b)',
    ['return input.toSorted((a, b) => b - a)', 'return input.toSorted()'],
    'toSorted with a - b returns 3, 10, 20 and leaves input alone. The text sort puts "10" and "20" before "3".',
  ),
  ask(
    'fill-a11',
    'array',
    nums([8, 2, 5]),
    'input.toSorted((a, b) => a - b)\nreturn input',
    ['return input.toSorted((a, b) => a - b)', 'return input.slice(1)'],
    'toSorted copies. input is still 8, 2, 5. The sorted copy is a different array. The short list is 2, 5, which is 8, 2, 5 with the first item dropped.',
    after,
  ),
  ask(
    'fill-a12',
    'array',
    nums([6, 1, 4]),
    'input.toSorted((a, b) => b - a)\nreturn input',
    ['return input.toSorted((a, b) => b - a)', 'return [...input].reverse()'],
    'The descending copy is thrown away. input stays 6, 1, 4. reverse() flips that original order.',
    after,
  ),
  ask(
    'fill-a13',
    'array',
    nums([2, 4]),
    'return input.flatMap((n) => [n, n + 1])',
    ['return input.map((n) => [n, n + 1])', 'return input.map((n) => n * 10)'],
    'flatMap writes the pair and then opens it, so 2, 3, 4, 5 sit in one list. map would leave the pairs nested.',
  ),
  ask(
    'fill-a14',
    'array',
    nums([3, 6]),
    'return input.flatMap((n) => [n, n + 1])',
    ['return input.map((n) => [n, n + 1])', 'return input'],
    'Each number becomes itself and the next number, then the pairs spill into one array: 3, 4, 6, 7.',
  ),
  ask(
    'fill-a15',
    'array',
    nums([5, 6, 7, 8, 9]),
    'return input.slice(1, 4)',
    ['return input.slice(0, 3)', 'return input.slice(-2)'],
    'slice(1, 4) starts at index 1 and stops before index 4, so 6, 7, 8. The end index is not included. slice does not change input.',
  ),
  ask(
    'fill-a16',
    'array',
    nums([1, 3, 5, 7, 9]),
    'return input.slice(1, 4)',
    ['return input.slice(0, 2)', 'return input.slice(-2)'],
    'Indexes 1, 2, and 3 are 3, 5, and 7. slice(0, 2) is the head. slice(-2) is the last two.',
  ),
  ask(
    'fill-a17',
    'array',
    nums([5, 6, 7, 8]),
    'return input.at(-1)',
    ['return input.at(0)', 'return input.slice(-1)'],
    'at(-1) is the last item as one value, 8. at(0) is the first item. slice(-1) is an array that holds 8.',
  ),
  ask(
    'fill-a18',
    'array',
    nums([9, 8, 7]),
    'return input.at(-2)',
    ['return input.at(-1)', 'return input.slice(-2)'],
    'at(-2) counts back two and returns the single value 8. slice(-2) returns the array of the last two items.',
  ),
  ask(
    'fill-a19',
    'array',
    nums([3, 3, 3]),
    'return input.reduce((sum, n) => sum + n, 0)',
    ['return input.reduce((product, n) => product * n, 1)', 'return input.reduce((sum, n) => sum + n, 10)'],
    'The start value is 0, then three 3s are added: 9. Starting at 1 and multiplying gets 27. Starting the sum at 10 gets 19.',
  ),
  ask(
    'fill-a20',
    'array',
    nums([2, 2, 5]),
    'return input.reduce((sum, n) => sum + n, 0)',
    ['return input.reduce((product, n) => product * n, 1)', 'return [input.reduce((sum, n) => sum + n, 0)]'],
    '2+2+5 is the number 9. The product is 20. Wrapping the sum in brackets makes a one-item array.',
  ),
  ask(
    'fill-a21',
    'array',
    nums([2, 4, 6, 8]),
    'return input.find((n) => n > 5)',
    ['return input.findIndex((n) => n > 5)', 'return input.filter((n) => n > 5)'],
    'find returns the first passing value, 6. findIndex returns where it sits, index 2. filter returns every match, 6 and 8.',
  ),
  ask(
    'fill-a22',
    'array',
    nums([2, 4]),
    'return input.findIndex((n) => n === 7)',
    ['return input.find((n) => n === 7)', 'return input.length'],
    'Nothing equals 7, so findIndex returns -1. find returns undefined for the same miss. The length is 2, which is past the last index.',
  ),
  ask(
    'fill-a23',
    'array',
    nums([2, 4, 6]),
    'return input.every((n) => n % 2 === 0)',
    ['return input.some((n) => n % 2 === 1)', 'return input.filter((n) => n % 2 === 1)'],
    'Every item is even, so every is true. some looking for an odd is false. filter looking for odds returns an empty array.',
  ),
  ask(
    'fill-a24',
    'array',
    nums([2, 4, 5]),
    'return input.some((n) => n % 2 === 1)',
    ['return input.every((n) => n % 2 === 0)', 'return input.filter((n) => n % 2 === 1)'],
    'some is true because 5 is odd. every even is false because of that 5. filter returns the array [5], not a yes or no.',
  ),
  ask(
    'fill-a25',
    'array',
    nums([4, 5, 6]),
    'return input.includes(5)',
    ['return input.includes(9)', 'return input.indexOf(5)'],
    'includes asks whether 5 is present and answers true. 9 is absent. indexOf(5) is the index 1, not a boolean.',
  ),
  ask(
    'fill-a26',
    'array',
    nums([4, 5, 6]),
    'return input.indexOf(9)',
    ['return input.includes(9)', 'return input.indexOf(4)'],
    'indexOf returns -1 when the item is missing. includes answers false for that same miss. 4 sits at index 0.',
  ),
  ask(
    'fill-a27',
    'array',
    nums([1, 2]),
    'return input.concat([3, 4])',
    ['return input.push(3, 4)', 'return [input, [3, 4]]'],
    'concat builds a new array and opens the array you pass by one level: 1, 2, 3, 4. push returns the new length, 4. Nesting them keeps the inner arrays.',
  ),
  ask(
    'fill-a28',
    'array',
    "const input = ['a', 'bb', 'c']",
    "return input.join('')",
    ["return input.join('-')", 'return input'],
    "join with an empty separator glues the items into abbc. A dash separator writes a-bb-c. join returns a string, not the array.",
  ),
  ask(
    'fill-a29',
    'array',
    nums([2, 2]),
    'return input.push(2)',
    ['input.push(2)\nreturn input', 'return input.length'],
    'push returns the new length, 3. The array you still hold is 2, 2, 2. The length before the push was 2.',
  ),
  ask(
    'fill-a30',
    'array',
    nums([9, 8, 7]),
    'return input.pop()',
    ['input.pop()\nreturn input', 'return input'],
    'pop removes the last item and returns it, 7. input is then 9, 8.',
  ),
  ask(
    'fill-a31',
    'array',
    nums([4, 5, 6]),
    'input.reverse()\nreturn input',
    ['return input', 'return input.slice(1)'],
    'reverse rewrites input into 6, 5, 4 and returns that same array. slice copies a tail and would leave input alone.',
    after,
  ),
  ask(
    'fill-a32',
    'array',
    nums([4, 5, 6]),
    'input.toReversed()\nreturn input',
    ['return input.toReversed()', 'return input.slice(0, 2)'],
    'toReversed returns a new array. input stays 4, 5, 6. The flipped copy is 6, 5, 4.',
    after,
  ),
  ask(
    'fill-a33',
    'array',
    nums([1, 2, 3, 4]),
    'return input.with(2, 9)',
    ['return input.with(0, 9)', 'return input'],
    'with(2, 9) returns a copy with index 2 replaced by 9. Index 0 would replace the first item. input itself stays 1, 2, 3, 4.',
  ),
  ask(
    'fill-a34',
    'array',
    nums([1, 2, 3]),
    'return input.fill(5, 1)',
    ['return input.fill(5)', 'return input'],
    'fill(5, 1) writes 5 from index 1 through the end and returns that same array, so input is also 1, 5, 5. fill(5) with no start paints every slot.',
  ),
  ask(
    'fill-a35',
    'array',
    nums([2, 4]),
    'const out = []\ninput.forEach((n) => out.push(n * n))\nreturn out',
    ['return input.forEach((n) => n * n)', 'return input'],
    'forEach does not collect what the callback returns. The squares are in out because the callback pushed them. forEach itself returns undefined.',
  ),
  ask(
    'fill-a36',
    'array',
    nums([1, 2, 3]),
    'const out = []\ninput.forEach((n) => out.push(n + n))\nreturn out',
    ['return input.map((n) => n + 1)', 'return input.forEach((n) => n + n)'],
    'Pushing n + n collects 2, 4, 6. map of n + 1 would be 2, 3, 4. forEach without a separate array returns undefined.',
  ),
  ask(
    'fill-a37',
    'array',
    'const input = [1, [2], [3, [4]]]',
    'return input.flat()',
    ['return input.flat(2)', 'return input'],
    'flat() opens one level. The inner [4] is still wrapped. flat(2) opens that too.',
  ),
  ask(
    'fill-a38',
    'array',
    'const input = [1, [2, [3]], 4]',
    'return input.flat()',
    ['return input.flat(2)', 'return input'],
    'One flat opens [2, [3]] into 2 and [3], then stops. 3 is still inside an array until a second flat.',
  ),
  ask(
    'fill-a39',
    'array',
    "const input = ['p', 'q', 'r', 's']",
    'input.slice(1, 3)\nreturn input',
    ["return input.slice(1, 3)", "return input.slice(0, 1)"],
    'slice copies q, r and leaves input as all four letters.',
    after,
  ),
  ask(
    'fill-a40',
    'array',
    "const input = ['p', 'q', 'r', 's']",
    'return input.splice(1, 2)',
    ["input.splice(1, 2)\nreturn input", 'return input'],
    'splice returns the removed piece, q, r. input itself becomes p, s.',
  ),
  ask(
    'fill-a41',
    'array',
    nums([1, 3, 1, 3]),
    'return input.lastIndexOf(3)',
    ['return input.indexOf(3)', 'return input.lastIndexOf(1)'],
    'lastIndexOf walks from the end. The last 3 is at index 3. indexOf stops at the first 3, index 1. The last 1 is at index 2.',
  ),
  ask(
    'fill-a42',
    'array',
    nums([5, 1, 5, 1]),
    'return input.findLastIndex((n) => n === 5)',
    ['return input.findIndex((n) => n === 5)', 'return input.findLastIndex((n) => n === 9)'],
    'findLastIndex returns the last index where the test passes, which is 2. findIndex returns the first, 0. A miss returns -1.',
  ),
  ask(
    'fill-a43',
    'array',
    nums([10, 20, 30, 40]),
    'return Array.from({ length: input.length }, (_, i) => i)',
    ['return Array.from(input)', 'return input.map((_, i) => i + 1)'],
    'Array.from can build from a length. Here the length is 4 and the callback returns the index, so the result is 0, 1, 2, 3. Array.from(input) copies the values.',
  ),
  ask(
    'fill-a44',
    'array',
    nums([7, 8, 9]),
    'return [...input.keys()]',
    ['return [...input.values()]', 'return [...input.entries()]'],
    'keys() is the indexes 0, 1, 2. values() is 7, 8, 9. entries() is the pairs, drawn as a matrix.',
  ),
  match(
    'fill-a45',
    'array',
    nums([3, 6, 1]),
    'return input.map((n) => n * 2)',
    ['return input.forEach((n) => n * 2)', 'return input.filter((n) => n > 2)'],
    'map collects the doubles. forEach returns undefined. filter keeps 3 and 6 and does not double them.',
  ),
  match(
    'fill-a46',
    'array',
    nums([8, 1, 12]),
    'return input.toSorted((a, b) => a - b)',
    ['return input.toSorted((a, b) => b - a)', 'return input.toSorted()'],
    'Numeric ascending order is a - b: 1, 8, 12. b - a flips it. toSorted() with no function sorts the text, and "12" sits between "1" and "8".',
  ),
].map(checked)

const matrixPlus: [string, number[][], number][] = [
  ['fill-m01', [[1, 2], [3, 4]], 3],
  ['fill-m02', [[2, 5], [0, 1]], 4],
  ['fill-m03', [[6, 1, 2], [0, 3, 4]], 5],
  ['fill-m04', [[8, 2], [1, 7]], 6],
]
const matrixTimes: [string, number[][], number][] = [
  ['fill-m05', [[1, 2], [3, 4]], 3],
  ['fill-m06', [[2, 5], [0, 1]], 4],
  ['fill-m07', [[4, 1], [3, 2]], 5],
  ['fill-m08', [[1, 3, 5], [2, 4, 6]], 3],
]
const matrixFlat: [string, number[][]][] = [
  ['fill-m09', [[2, 8], [5, 1]]],
  ['fill-m10', [[9, 0], [4, 7]]],
  ['fill-m11', [[1, 2, 3], [8, 9, 0]]],
  ['fill-m12', [[6, 6], [1, 2], [3, 4]]],
]
const matrixSums: [string, number[][]][] = [
  ['fill-m13', [[1, 2], [8, 1]]],
  ['fill-m14', [[4, 0, 1], [2, 2, 2]]],
  ['fill-m15', [[5, 5], [1, 0], [2, 3]]],
  ['fill-m16', [[9, 1], [2, 2]]],
]
const matrixCols: [string, number[][]][] = [
  ['fill-m17', [[4, 7], [1, 8]]],
  ['fill-m18', [[3, 3, 1], [0, 6, 2]]],
  ['fill-m19', [[9, 2], [8, 5], [7, 4]]],
  ['fill-m20', [[1, 9], [6, 0]]],
]
const matrixSlice: [string, number[][]][] = [
  ['fill-m21', [[1, 1], [2, 2], [3, 3]]],
  ['fill-m22', [[4, 5], [6, 7], [8, 9]]],
  ['fill-m23', [[2, 0], [3, 1], [4, 2], [5, 3]]],
  ['fill-m24', [[7, 1, 1], [8, 2, 2], [9, 3, 3]]],
]
const matrixReverse: [string, number[][]][] = [
  ['fill-m25', [[1, 9], [2, 8], [3, 7]]],
  ['fill-m26', [[4, 1], [5, 2], [6, 3]]],
  ['fill-m27', [[8, 8], [1, 2]]],
  ['fill-m28', [[0, 1, 2], [3, 4, 5]]],
]
const matrixCellReverse: [string, number[][]][] = [
  ['fill-m29', [[1, 5], [2, 6]]],
  ['fill-m30', [[9, 1, 3], [4, 0, 2]]],
  ['fill-m31', [[7, 2], [8, 3]]],
  ['fill-m32', [[1, 2], [3, 5], [0, 4]]],
]
const matrixFilter: [string, number[][]][] = [
  ['fill-m33', [[1, -3], [4, 4], [-1, 2]]],
  ['fill-m34', [[8, -1], [-2, -2], [0, 5]]],
  ['fill-m35', [[3, 3], [1, -9], [2, 2]]],
  ['fill-m36', [[-4, 1], [6, 6], [2, -1]]],
]
const matrixDiag: [string, number[][]][] = [
  ['fill-m37', [[1, 0, 0], [2, 5, 0], [3, 4, 9]]],
  ['fill-m38', [[8, 1, 1], [0, 6, 1], [0, 0, 4]]],
]
const matrixColSum: [string, number[][]][] = [
  ['fill-m39', [[1, 2], [3, 4]]],
  ['fill-m40', [[2, 0, 1], [5, 1, 1]]],
  ['fill-m41', [[4, 1], [1, 1], [0, 2]]],
  ['fill-m42', [[3, 3], [2, 0]]],
]
const matrixTotal: [string, number[][]][] = [
  ['fill-m43', [[1, 1], [1, 2]]],
  ['fill-m44', [[4, 1, 1], [0, 2, 2]]],
  ['fill-m45', [[6, 1], [1, 1]]],
  ['fill-m46', [[2, 2], [2, 3]]],
]
const matrixEvery: [string, number[][], string, [string, string], string][] = [
  [
    'fill-m47',
    [[1, 2], [3, 0]],
    'return input.every((row) => row.every((n) => n > 0))',
    ['return input.some((row) => row.some((n) => n > 0))', 'return input.flat()'],
    'A 0 fails every cell being positive, so the answer is false. some is true because other cells are positive.',
  ],
  [
    'fill-m48',
    [[2, 4], [6, 8]],
    'return input.every((row) => row.every((n) => n % 2 === 0))',
    ['return input.some((row) => row.some((n) => n % 2 === 1))', 'return input.flat()'],
    'Every cell is even, so every is true. some looking for an odd is false.',
  ],
]
const matrixFlatMap: [string, number[][]][] = [
  ['fill-m49', [[8, 1, 2], [6, 3, 4]]],
  ['fill-m50', [[5, 5], [1, 9]]],
  ['fill-m51', [[2, 3], [4, 5], [6, 7]]],
  ['fill-m52', [[9, 0, 1], [8, 2, 3]]],
]
const matrixMatch: [string, number[][], string, [string, string], string][] = [
  [
    'fill-m53',
    [[1, 2], [3, 4], [5, 6]],
    'return input.toReversed()',
    ['return input.map((row) => [...row].reverse())', 'return input'],
    'toReversed swaps the row order and returns a new outer array. Reversing a copy of each row flips the cells instead.',
  ],
  [
    'fill-m54',
    [[2, 1], [4, 3]],
    'return input[0].map((_, c) => input.map((row) => row[c]))',
    ['return input', 'return input.map((row) => [...row].reverse())'],
    'For each column, this reads down the rows and makes that column a new row. That is the transpose.',
  ],
]
const matrixRead: [string, number[][]][] = [
  ['fill-m55', [[4, 5, 6], [7, 8, 9]]],
  ['fill-m56', [[1, 0], [2, 8], [3, 3]]],
]

const matrixFill: Scenario[] = [
  ...matrixPlus.map(([id, rows, k]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      `return input.map((row) => row.map((n) => n + ${k}))`,
      [`return input.flat().map((n) => n + ${k})`, 'return input'],
      `The inner map adds ${k} to every cell and keeps each row. flat() would add ${k} on one long list.`,
    ),
  ),
  ...matrixTimes.map(([id, rows, k]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      `return input.map((row) => row.map((n) => n * ${k}))`,
      [`return input.map((row) => row.map((n) => n + ${k}))`, 'return input.flat()'],
      `Each cell is multiplied by ${k}, and the rows stay rows. Adding ${k} is a different change. flat() drops the row breaks.`,
    ),
  ),
  ...matrixFlat.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'return input.flat()',
      ['return input', 'return input.map((row) => row[0])'],
      'flat() reads left to right, top to bottom, into one array. Mapping row[0] keeps only the first column.',
    ),
  ),
  ...matrixSums.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'return input.map((row) => row.reduce((sum, n) => sum + n, 0))',
      ['return input.flat().reduce((sum, n) => sum + n, 0)', 'return input.flat()'],
      'map returns one sum per row, so the matrix becomes an array of totals. Folding after flat() is a single number.',
    ),
  ),
  ...matrixCols.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'return input.map((row) => row[0])',
      ['return input.map((row) => row[1])', 'return input.flat()'],
      'row[0] collects the first cell of every row into an array. row[1] is the next column. flat() keeps every cell.',
    ),
  ),
  ...matrixSlice.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'return input.slice(0, 2)',
      ['return input.slice(1)', 'return input'],
      'slice on the outer array keeps rows. slice(0, 2) is the first two rows, and the end index is excluded. slice(1) drops the first row.',
    ),
  ),
  ...matrixReverse.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'input.reverse()\nreturn input',
      ['return input', 'return input.map((row) => [...row].reverse())'],
      'reverse() on the outer array swaps the rows and rewrites input. Reversing a copy of each row would flip the cells and leave the row order alone.',
      after,
    ),
  ),
  ...matrixCellReverse.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'return input.map((row) => [...row].reverse())',
      ['return input', 'return input.toReversed()'],
      'Spreading a row copies it before reverse(), so the cells flip and input stays as it was. toReversed() on the outer array swaps the rows instead.',
    ),
  ),
  ...matrixFilter.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'return input.filter((row) => row.some((n) => n < 0))',
      ['return input.filter((row) => row.every((n) => n < 0))', 'return input'],
      'some keeps a row when any cell is negative. every would keep a row only when every cell is negative.',
    ),
  ),
  ...matrixDiag.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'return input.map((row, i) => row[i])',
      ['return input.map((row, i) => row[row.length - 1 - i])', 'return input.flat()'],
      'row[i] on row i is the diagonal from the top left. length - 1 - i walks the other diagonal.',
    ),
  ),
  ...matrixColSum.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'const out = []\nfor (let c = 0; c < input[0].length; c++) {\n  let sum = 0\n  for (const row of input) sum += row[c]\n  out.push(sum)\n}\nreturn out',
      [
        'return input.map((row) => row.reduce((sum, n) => sum + n, 0))',
        'return input.flat()',
      ],
      'The outer loop picks a column and the inner loop adds down the rows. That list is the column totals, not the row totals.',
    ),
  ),
  ...matrixTotal.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'return input.flat().reduce((sum, n) => sum + n, 0)',
      [
        'return input.map((row) => row.reduce((sum, n) => sum + n, 0))',
        'return [input.flat().reduce((sum, n) => sum + n, 0)]',
      ],
      'flat() makes one list and reduce folds it into a single number. Mapping reduce keeps one number per row. Brackets would wrap the total in an array.',
    ),
  ),
  ...matrixEvery.map(([id, rows, answer, wrong, why]) => ask(id, 'matrix', grid(rows), answer, wrong, why)),
  ...matrixFlatMap.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'return input.flatMap((row) => [row[0]])',
      ['return input.map((row) => row.slice(0, 1))', 'return input.flat()'],
      'flatMap wraps the first cell and then unwraps it, so the first column becomes a plain list. map leaves those one-cell rows nested.',
    ),
  ),
  ...matrixMatch.map(([id, rows, answer, wrong, why]) => match(id, 'matrix', grid(rows), answer, wrong, why)),
  ...matrixRead.map(([id, rows]) =>
    ask(
      id,
      'matrix',
      grid(rows),
      'const out = []\nfor (const row of input) out.push(row[row.length - 1])\nreturn out',
      ['const out = []\nfor (const row of input) out.push(row[0])\nreturn out', 'return input[0]'],
      'The loop pushes the last cell of each row, so you get the last column. row[0] is the first column. input[0] is the entire first row.',
    ),
  ),
].map(checked)

const setWords = ['book', 'moon', 'letter', 'cheese'] as const
const setDupes: [string, number[]][] = [
  ['fill-s01', [4, 4, 1, 4, 2]],
  ['fill-s02', [8, 3, 3, 8, 5]],
  ['fill-s03', [1, 9, 1, 9, 7]],
  ['fill-s04', [6, 2, 6, 2, 6]],
  ['fill-s05', [5, 5, 4, 5, 3]],
  ['fill-s06', [2, 7, 2, 7, 1]],
]
const setAdd: [string, number[], number][] = [
  ['fill-s11', [1, 4], 9],
  ['fill-s12', [2, 2], 5],
  ['fill-s13', [8, 1], 3],
  ['fill-s14', [6], 1],
]
const setDelete: [string, number[], number, number][] = [
  ['fill-s15', [1, 2, 3], 2, 9],
  ['fill-s16', [4, 5], 4, 1],
  ['fill-s17', [8, 7, 6], 7, 2],
  ['fill-s18', [3, 9], 9, 4],
]
const setHas: [string, number[], number, number][] = [
  ['fill-s19', [1, 2], 2, 5],
  ['fill-s20', [4, 8, 1], 3, 8],
  ['fill-s21', [9], 9, 1],
  ['fill-s22', [2, 6], 6, 4],
]
const setSize: [string, number[]][] = [
  ['fill-s23', [1, 1, 1, 2]],
  ['fill-s24', [4, 4, 5, 5, 6]],
  ['fill-s25', [8, 8, 8]],
  ['fill-s26', [1, 2, 1, 3, 2]],
]
const setUnion: [string, number[], number[]][] = [
  ['fill-s27', [1, 2], [2, 4]],
  ['fill-s28', [3, 5], [5, 9]],
  ['fill-s29', [1, 3], [1, 2]],
  ['fill-s30', [4, 7], [1]],
]
const setInter: [string, number[], number[]][] = [
  ['fill-s31', [1, 2, 3], [3, 2, 4]],
  ['fill-s32', [5, 6, 7], [7, 6, 1]],
  ['fill-s33', [2, 4, 6], [4, 6, 8]],
  ['fill-s34', [1, 8, 3], [8, 3, 5]],
]
const setDiff: [string, number[], number[]][] = [
  ['fill-s35', [1, 2, 3], [2, 4]],
  ['fill-s36', [5, 6, 7], [6, 1]],
  ['fill-s37', [2, 4, 8], [4, 9]],
  ['fill-s38', [1, 3, 5], [1, 5]],
]
const setMap: [string, number[], number][] = [
  ['fill-s39', [1, 4, 6], 2],
  ['fill-s40', [3, 3], 5],
  ['fill-s41', [2, 8], 1],
  ['fill-s42', [10, 1, 4], 3],
]
const setFilter: [string, number[]][] = [
  ['fill-s43', [1, 2, 3, 4, 5]],
  ['fill-s44', [2, 5, 8, 9]],
  ['fill-s45', [1, 1, 2, 3]],
  ['fill-s46', [4, 7, 10]],
]
const setReadd: [string, number[], number][] = [
  ['fill-s47', [1, 2, 3], 1],
  ['fill-s48', [4, 5, 6, 7], 5],
  ['fill-s49', [8, 2, 9], 8],
  ['fill-s50', [3, 1, 4], 3],
]
const setWalk: [string, number[]][] = [
  ['fill-s51', [9, 2, 4]],
  ['fill-s52', [1, 8, 3, 5]],
  ['fill-s53', [6, 6, 1, 4]],
  ['fill-s54', [2, 9, 2, 7]],
]

const setFill: Scenario[] = [
  ...setDupes.map(([id, items]) =>
    ask(
      id,
      'set',
      nums(items),
      'return new Set(input)',
      ['return input', `return new Set(${JSON.stringify([...items].sort((a, b) => a - b))})`],
      'A Set keeps the first sighting of each value. The array still has the repeats. Building the set from a sorted copy would change the order.',
    ),
  ),
  ...setWords.map((word, index) =>
    ask(
      `fill-s0${index + 7}`,
      'set',
      `const input = ${JSON.stringify(word)}`,
      'return new Set(input)',
      ["return input.split('')", 'return [...new Set(input)].sort()'],
      'A string walks one character at a time, and a repeated character is stored once. split keeps every character. Sorting the set reorders the survivors.',
    ),
  ),
  ...setAdd.map(([id, items, extra]) =>
    ask(
      id,
      'set',
      `const input = new Set(${JSON.stringify(items)})`,
      `input.add(${extra})\nreturn input`,
      [`return [${[...items, extra].join(', ')}]`, `return new Set([${extra}])`],
      extra + ' is added at the end when it is new. If it is already in the set, add leaves the set as it is. A Set cannot store the same value twice.',
      after,
    ),
  ),
  ...setDelete.map(([id, items, hit, miss]) =>
    ask(
      id,
      'set',
      `const input = new Set(${JSON.stringify(items)})`,
      `return input.delete(${hit})`,
      [`input.delete(${hit})\nreturn input`, `return input.delete(${miss})`],
      `delete returns true when ${hit} was in the set. The set afterward no longer has it. Deleting ${miss} returns false because it was never stored.`,
    ),
  ),
  ...setHas.map(([id, items, yes, no]) =>
    ask(
      id,
      'set',
      `const input = new Set(${JSON.stringify(items)})`,
      `return input.has(${no})`,
      [`return input.has(${yes})`, 'return input'],
      `has answers yes or no. ${no} is not in the set, so the answer is false. has(${yes}) is true.`,
    ),
  ),
  ...setSize.map(([id, items]) =>
    ask(
      id,
      'set',
      nums(items),
      'return new Set(input).size',
      ['return input.length', 'return new Set(input)'],
      'size counts values after duplicates collapse. length still counts every slot in the array. The set itself is not the count.',
    ),
  ),
  ...setUnion.map(([id, left, right]) =>
    ask(
      id,
      'set',
      `const input = new Set(${JSON.stringify(left)})`,
      `return input.union(new Set(${JSON.stringify(right)}))`,
      ['return input', `return input.intersection(new Set(${JSON.stringify(right)}))`],
      'union returns a new set containing every value from either side, and a value that is already present is not repeated. intersection keeps only the overlap.',
    ),
  ),
  ...setInter.map(([id, left, right]) =>
    ask(
      id,
      'set',
      `const input = new Set(${JSON.stringify(left)})`,
      `return input.intersection(new Set(${JSON.stringify(right)}))`,
      [
        `return input.union(new Set(${JSON.stringify(right)}))`,
        `return input.difference(new Set(${JSON.stringify(right)}))`,
      ],
      'These two sets are the same size, so intersection walks this set and keeps the values that also appear on the right. union keeps the extras. difference keeps only this set’s leftovers.',
    ),
  ),
  ...setDiff.map(([id, left, right]) =>
    ask(
      id,
      'set',
      `const input = new Set(${JSON.stringify(left)})`,
      `return input.difference(new Set(${JSON.stringify(right)}))`,
      [
        `return input.intersection(new Set(${JSON.stringify(right)}))`,
        `return new Set(${JSON.stringify(right)}).difference(input)`,
      ],
      'difference keeps values from this set that the other set does not have. intersection is the overlap. Calling difference the other way keeps values that only the other set had.',
    ),
  ),
  ...setMap.map(([id, items, k]) =>
    ask(
      id,
      'set',
      `const input = new Set(${JSON.stringify([...new Set(items)])})`,
      `return [...input].map((n) => n + ${k})`,
      ['return input', `return [...input].filter((n) => n > ${k})`],
      `Spread the set into an array, then map. Each value grows by ${k}. The set itself is unchanged. filter would drop values instead of shifting them.`,
    ),
  ),
  ...setFilter.map(([id, items]) =>
    ask(
      id,
      'set',
      `const input = new Set(${JSON.stringify(items)})`,
      'return [...input].filter((n) => n % 2 === 0)',
      ['return [...input].map((n) => n * 2)', 'return [...input].filter((n) => n % 2 === 1)'],
      'Spread, then filter. Evens stay in insertion order. map would double every value. The other filter keeps the odds.',
    ),
  ),
  ...setReadd.map(([id, items, value]) =>
    ask(
      id,
      'set',
      `const input = new Set(${JSON.stringify(items)})`,
      `input.delete(${value})\ninput.add(${value})\nreturn input`,
      ['return input', `input.delete(${value})\nreturn input`],
      `delete removes ${value}. add puts it back at the end, because a new add is the latest insertion. Deleting without the add leaves it out.`,
      after,
    ),
  ),
  ...setWalk.map(([id, items]) =>
    ask(
      id,
      'set',
      `const input = new Set(${JSON.stringify(items)})`,
      'const out = []\nfor (const n of input) out.push(n)\nreturn out',
      ['return [...input].sort((a, b) => a - b)', 'return [...input].reverse()'],
      'for...of follows insertion order. sort() reorders the copy. reverse() flips it.',
    ),
  ),
  ask(
    'fill-s55',
    'set',
    'const input = new Set([1, 2, 3, 4])',
    'input.clear()\nreturn input',
    ['return input', 'return input.clear()'],
    'clear removes every value and leaves that same set empty. The call itself returns undefined.',
    after,
  ),
  ask(
    'fill-s56',
    'set',
    'const input = new Set([2, 5, 8])',
    'return new Set([2, 8]).isSubsetOf(input)',
    ['return input.isSubsetOf(new Set([2, 8]))', 'return [...input]'],
    'isSubsetOf asks whether every value of the set you call it on is inside the argument. 2 and 8 are inside input. input has 5, so it is not a subset of the smaller set.',
  ),
].map(checked)

const mapGets: [string, [string, number][], string, string][] = [
  ['fill-p01', [['a', 4], ['b', 7]], 'b', 'a'],
  ['fill-p02', [['x', 1], ['y', 3], ['z', 8]], 'z', 'x'],
  ['fill-p03', [['q', 10], ['r', 2]], 'q', 'r'],
  ['fill-p04', [['m', 5], ['n', 6]], 'n', 'm'],
]
const mapMissing: [string, [string, number][], string][] = [
  ['fill-p05', [['a', 1]], 'b'],
  ['fill-p06', [['x', 4], ['y', 5]], 'z'],
  ['fill-p07', [['k', 9]], 'a'],
  ['fill-p08', [['b', 2], ['c', 3]], 'a'],
]
const mapHas: [string, [string, number][], string, string][] = [
  ['fill-p09', [['a', 1], ['b', 2]], 'z', 'a'],
  ['fill-p10', [['x', 3]], 'y', 'x'],
  ['fill-p11', [['m', 4], ['n', 8]], 'q', 'n'],
  ['fill-p12', [['c', 1], ['d', 1]], 'a', 'd'],
]
const mapSet: [string, [string, number][], string, number][] = [
  ['fill-p13', [['a', 1]], 'b', 4],
  ['fill-p14', [['x', 2], ['y', 3]], 'z', 9],
  ['fill-p15', [['m', 5]], 'n', 1],
  ['fill-p16', [['b', 8], ['a', 2]], 'c', 6],
]
const mapDel: [string, [string, number][], string, string][] = [
  ['fill-p17', [['a', 1], ['b', 2]], 'a', 'z'],
  ['fill-p18', [['x', 3], ['y', 4], ['z', 5]], 'y', 'q'],
  ['fill-p19', [['m', 1]], 'm', 'n'],
  ['fill-p20', [['c', 2], ['d', 3]], 'd', 'a'],
]
const mapSize: [string, [string, number][], number][] = [
  ['fill-p21', [['a', 1], ['b', 2], ['a', 9]], 3],
  ['fill-p22', [['x', 1], ['x', 4]], 2],
  ['fill-p23', [['m', 1], ['n', 2], ['m', 3], ['n', 4]], 4],
  ['fill-p24', [['a', 5], ['b', 5], ['c', 5], ['b', 1]], 4],
]
const mapKeys: [string, [string, number][]][] = [
  ['fill-p25', [['b', 1], ['a', 2]]],
  ['fill-p26', [['z', 3], ['m', 1], ['a', 4]]],
  ['fill-p27', [['q', 8], ['b', 2]]],
  ['fill-p28', [['d', 1], ['c', 2], ['a', 3]]],
]
const mapValues: [string, [string, number][]][] = [
  ['fill-p29', [['a', 4], ['b', 9]]],
  ['fill-p30', [['x', 1], ['y', 2], ['z', 3]]],
  ['fill-p31', [['m', 8], ['n', 0]]],
  ['fill-p32', [['c', 5], ['a', 5]]],
]
const mapEntries: [string, [string, number][]][] = [
  ['fill-p33', [['a', 4], ['b', 9]]],
  ['fill-p34', [['x', 1], ['y', 2]]],
  ['fill-p35', [['m', 7], ['n', 1], ['o', 2]]],
  ['fill-p36', [['q', 3], ['r', 6]]],
]
const mapUpdate: [string, string, number, string, number, number][] = [
  ['fill-p37', 'a', 1, 'b', 2, 9],
  ['fill-p38', 'x', 3, 'y', 4, 8],
  ['fill-p39', 'm', 1, 'n', 5, 2],
  ['fill-p40', 'c', 4, 'd', 6, 1],
]
const mapMove: [string, [string, number][], string, number][] = [
  ['fill-p41', [['a', 1], ['b', 2], ['c', 3]], 'a', 7],
  ['fill-p42', [['x', 1], ['y', 2], ['z', 3]], 'y', 9],
  ['fill-p43', [['m', 4], ['n', 5], ['o', 6]], 'm', 1],
  ['fill-p44', [['b', 2], ['a', 3], ['c', 4]], 'b', 8],
]
const mapEach: [string, [string, number][]][] = [
  ['fill-p45', [['a', 3], ['b', 6]]],
  ['fill-p46', [['x', 1], ['y', 4], ['z', 5]]],
  ['fill-p47', [['m', 2], ['n', 2]]],
  ['fill-p48', [['q', 9], ['r', 0]]],
]
const mapPair: [string, [string, number][]][] = [
  ['fill-p49', [['a', 1], ['b', 2]]],
  ['fill-p50', [['x', 4], ['y', 5]]],
  ['fill-p51', [['m', 3], ['n', 8]]],
  ['fill-p52', [['c', 2], ['d', 6]]],
]

function mapSetup(entries: [string, number][]): string {
  return `const input = new Map(${JSON.stringify(entries)})`
}

const mapFill: Scenario[] = [
  ...mapGets.map(([id, entries, key, other]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      `return input.get(${JSON.stringify(key)})`,
      [`return input.get(${JSON.stringify(other)})`, 'return input'],
      `get returns the value stored under ${key}. get of ${other} is a different value. get does not return the map.`,
    ),
  ),
  ...mapMissing.map(([id, entries, key]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      `return input.get(${JSON.stringify(key)})`,
      ['return input.get(' + JSON.stringify(entries[0][0]) + ')', 'return 0'],
      `There is no key ${key}, so get returns undefined. It is not 0, and it is not the value of a key that does exist. ?? is how you supply a fallback.`,
    ),
  ),
  ...mapHas.map(([id, entries, missing, present]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      `return input.has(${JSON.stringify(missing)})`,
      [`return input.has(${JSON.stringify(present)})`, `return input.get(${JSON.stringify(present)})`],
      `has(${JSON.stringify(missing)}) is false because that key was never set. has of ${present} is true. get of ${present} is the stored value, not a boolean.`,
    ),
  ),
  ...mapSet.map(([id, entries, key, value]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      `return input.set(${JSON.stringify(key)}, ${value})`,
      [`input.set(${JSON.stringify(key)}, ${value})\nreturn input.size`, 'return true'],
      `set returns the map, with ${key} at the end because it is new. The size is a number. set does not return true.`,
    ),
  ),
  ...mapDel.map(([id, entries, hit, miss]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      `return input.delete(${JSON.stringify(hit)})`,
      [`input.delete(${JSON.stringify(hit)})\nreturn input`, `return input.delete(${JSON.stringify(miss)})`],
      `delete returns true when it removes ${hit}. The map afterward no longer has that key. A missing key returns false.`,
    ),
  ),
  ...mapSize.map(([id, entries, literal]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      'return input.size',
      [`return ${literal}`, 'return [...input.keys()]'],
      'A repeated key in the constructor replaces the value and does not add a second slot. size is the number of keys, which is smaller than the pair list. keys() is the array of those keys.',
    ),
  ),
  ...mapKeys.map(([id, entries]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      'return [...input.keys()]',
      ['return [...input.values()]', 'return [...input.keys()].sort()'],
      'keys() follows insertion order. values() is the stored numbers. sort() alphabetizes a copy of the keys.',
    ),
  ),
  ...mapValues.map(([id, entries]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      'return [...input.values()]',
      ['return [...input.keys()]', 'return [...input.entries()]'],
      'values() is the stored numbers in insertion order. keys() is the letters. entries() is the pairs, drawn as a matrix.',
    ),
  ),
  ...mapEntries.map(([id, entries]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      'return [...input.entries()]',
      ['return [...input.values()]', 'return [...input.keys()]'],
      'Spreading entries gives one [key, value] row per slot. That draws as a matrix. values() and keys() each drop half of the pair.',
    ),
  ),
  ...mapUpdate.map(([id, first, firstValue, second, secondValue, next]) =>
    ask(
      id,
      'map',
      'const input = new Map()',
      `input.set(${JSON.stringify(first)}, ${firstValue})\ninput.set(${JSON.stringify(second)}, ${secondValue})\ninput.set(${JSON.stringify(first)}, ${next})\nreturn input`,
      [
        `input.set(${JSON.stringify(second)}, ${secondValue})\ninput.set(${JSON.stringify(first)}, ${next})\nreturn input`,
        `return new Map([[${JSON.stringify(first)}, ${firstValue}], [${JSON.stringify(second)}, ${secondValue}]])`,
      ],
      `Setting ${first} again replaces ${firstValue} with ${next} and leaves ${first} where it was first inserted. Setting ${second} first would put ${second} in front. Stopping before the update would leave the old value.`,
      after,
    ),
  ),
  ...mapMove.map(([id, entries, key, value]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      `input.delete(${JSON.stringify(key)})\ninput.set(${JSON.stringify(key)}, ${value})\nreturn input`,
      [`input.set(${JSON.stringify(key)}, ${value})\nreturn input`, 'return input'],
      `delete removes ${key}. set inserts it again at the end. A set on a key that is still there would update the value and leave the key in place.`,
      after,
    ),
  ),
  ...mapEach.map(([id, entries]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      'const out = []\ninput.forEach((first) => out.push(first))\nreturn out',
      ['const out = []\ninput.forEach((_, key) => out.push(key))\nreturn out', 'return input.forEach((first) => first)'],
      'Map forEach calls you with (value, key). The first argument is the value. The key is the second argument. forEach returns undefined.',
    ),
  ),
  ...mapPair.map(([id, entries]) =>
    ask(
      id,
      'map',
      mapSetup(entries),
      "const out = []\nfor (const [key, value] of input) out.push(key + ':' + value)\nreturn out",
      [
        "const out = []\ninput.forEach((value, key) => out.push(value + ':' + key))\nreturn out",
        'const out = []\nfor (const key of input.keys()) out.push(key)\nreturn out',
      ],
      'for...of yields [key, value], so the string starts with the key. forEach hands you the value first, and using that order writes the number first.',
    ),
  ),
  ask(
    'fill-p53',
    'map',
    "const input = new Map([[1, 'n'], ['1', 's']])",
    'return input.get(1)',
    ["return input.get('1')", 'return input.size'],
    'The number 1 and the string "1" are different keys. get(1) is n. size is 2 because both keys are stored.',
  ),
  ask(
    'fill-p54',
    'map',
    "const input = new Map([[1, 'n'], ['1', 's']])",
    "return input.get('1')",
    ['return input.get(1)', 'return input.size'],
    'get of the string "1" is s. get of the number 1 is n. The quotes on the key are the difference.',
  ),
  ask(
    'fill-p55',
    'map',
    "const input = ['b', 'a', 'b', 'b']",
    'const counts = new Map()\nfor (const letter of input) counts.set(letter, (counts.get(letter) ?? 0) + 1)\nreturn counts',
    ["return new Map([['b', 2], ['a', 1]])", "return new Map([['a', 1], ['b', 3]])"],
    'The first time a letter is seen it is inserted. Later hits replace the count and leave the key where it was. b comes first with 3. a has 1.',
  ),
  ask(
    'fill-p56',
    'map',
    "const input = ['x', 'y', 'x']",
    'const counts = new Map()\nfor (const letter of input) counts.set(letter, (counts.get(letter) ?? 0) + 1)\nreturn counts',
    ["return new Map([['y', 1], ['x', 2]])", "return new Map([['x', 1], ['y', 1]])"],
    'x is inserted first and then updated to 2. y stays after it with 1. A missing get starts at 0 because of ??.',
  ),
].map(checked)

const loopLists: number[][] = [
  [2, 5, 8],
  [4, 1, 7, 3],
  [9, 0, 6],
  [1, 1, 4, 3],
]
const loopWords = ['map', 'set', 'loop', 'row'] as const

const loopFill: Scenario[] = [
  ...loopLists.map((items, index) =>
    ask(
      `fill-l${String(index + 1).padStart(2, '0')}`,
      'loop',
      nums(items),
      'const out = []\nfor (let i = 0; i < input.length; i++) out.push(input[i])\nreturn out',
      [
        'const out = []\nfor (let i = 0; i < input.length; i++) out.push(i)\nreturn out',
        'const out = []\nfor (let i = 0; i < input.length; i++) out.push(i + 1)\nreturn out',
      ],
      'input[i] is the value. i is the index starting at 0. i + 1 is that count starting at 1.',
    ),
  ),
  ...loopWords.map((word, index) =>
    ask(
      `fill-l${String(index + 5).padStart(2, '0')}`,
      'loop',
      `const input = ${JSON.stringify(word.split(''))}`,
      'const out = []\nfor (let i = 0; i < input.length; i++) out.push(i)\nreturn out',
      [
        'return input',
        'const out = []\nfor (let i = 0; i < input.length; i++) out.push(i + 1)\nreturn out',
      ],
      'The loop pushes the counter, not the letter. Indexes start at 0 and stop before length.',
    ),
  ),
  ...loopWords.map((word, index) =>
    ask(
      `fill-l${String(index + 9).padStart(2, '0')}`,
      'loop',
      `const input = ${JSON.stringify(word.split(''))}`,
      'const out = []\nfor (let i = 0; i < input.length; i++) out.push(i + 1)\nreturn out',
      [
        'const out = []\nfor (let i = 0; i < input.length; i++) out.push(i)\nreturn out',
        'return input',
      ],
      'Adding 1 to the index makes a one-based count. The letters are never pushed.',
    ),
  ),
  ...loopLists.map((items, index) =>
    ask(
      `fill-l${String(index + 13).padStart(2, '0')}`,
      'loop',
      nums(items),
      'const out = []\nfor (let i = input.length - 1; i >= 0; i--) out.push(input[i])\nreturn out',
      [
        'const out = []\nfor (let i = 0; i < input.length; i++) out.push(input[i])\nreturn out',
        'const out = []\nfor (let i = input.length - 1; i >= 0; i--) out.push(i)\nreturn out',
      ],
      'Start at the last index and step down with i--. Pushing input[i] walks the values backwards. Pushing i walks the indexes.',
    ),
  ),
  ...[
    [10, 20, 30, 40, 50],
    [1, 3, 5, 7, 9],
    [8, 6, 4, 2],
    [2, 3, 4, 5, 6, 7],
  ].map((items, index) =>
    ask(
      `fill-l${String(index + 17).padStart(2, '0')}`,
      'loop',
      nums(items),
      'const out = []\nfor (let i = 0; i < input.length; i += 2) out.push(input[i])\nreturn out',
      [
        'const out = []\nfor (let i = 1; i < input.length; i += 2) out.push(input[i])\nreturn out',
        'return input',
      ],
      'i += 2 keeps every other index. Starting at 0 and starting at 1 read opposite columns.',
    ),
  ),
  ...loopLists.map((items, index) =>
    ask(
      `fill-l${String(index + 21).padStart(2, '0')}`,
      'loop',
      nums(items),
      'const out = []\nfor (let i = 1; i < input.length; i++) out.push(input[i])\nreturn out',
      ['return input', 'const out = []\nout.push(input[0])\nreturn out'],
      'The counter starts at 1, so index 0 is never visited. Pushing only input[0] is the opposite slice.',
    ),
  ),
  ...loopLists.map((items, index) =>
    ask(
      `fill-l${String(index + 25).padStart(2, '0')}`,
      'loop',
      nums(items),
      'const out = []\nfor (let i = 0; i < input.length - 1; i++) out.push(input[i])\nreturn out',
      [
        'return input',
        'const out = []\nfor (let i = 1; i < input.length; i++) out.push(input[i])\nreturn out',
      ],
      'length - 1 stops one item early, so the last value is left out. Starting at 1 drops the first value instead.',
    ),
  ),
  ...loopLists.map((items, index) =>
    ask(
      `fill-l${String(index + 29).padStart(2, '0')}`,
      'loop',
      nums(items),
      'let sum = 0\nlet i = 0\nwhile (i < input.length) {\n  sum += input[i]\n  i += 1\n}\nreturn sum',
      [
        'let product = 1\nlet i = 0\nwhile (i < input.length) {\n  product *= input[i]\n  i += 1\n}\nreturn product',
        'return input',
      ],
      'Each pass adds the current value and then moves i. The other loop multiplies. Forgetting to move i would never end.',
    ),
  ),
  ...[
    [2, 5],
    [3, 1, 4],
    [6],
    [2, 2, 3],
  ].map((items, index) =>
    ask(
      `fill-l${String(index + 33).padStart(2, '0')}`,
      'loop',
      nums(items),
      'const out = []\nfor (const n of input) out.push(n * 3)\nreturn out',
      [
        'const out = []\nfor (let i = 0; i < input.length; i++) out.push(i)\nreturn out',
        'return input',
      ],
      'for...of gives you the value, then this loop multiplies by 3. The index loop never sees those values.',
    ),
  ),
  ...loopWords.map((word, index) =>
    ask(
      `fill-l${String(index + 37).padStart(2, '0')}`,
      'loop',
      `const input = ${JSON.stringify(word.split(''))}`,
      'const out = []\nfor (const key in input) out.push(key)\nreturn out',
      [
        'const out = []\nfor (let i = 0; i < input.length; i++) out.push(i)\nreturn out',
        'return input',
      ],
      'for...in walks keys. An array’s keys are the strings "0", "1", and so on. A counted loop that pushes i stores numbers. The quotes are the tell.',
    ),
  ),
  ...[
    [1, 2, 3, 9],
    [4, 8, 2, 1],
    [5, 5, 0, 3],
    [7, 1, 2, 6],
  ].map((items, index) =>
    ask(
      `fill-l${String(index + 41).padStart(2, '0')}`,
      'loop',
      nums(items),
      'const out = []\nfor (const n of input) {\n  if (n === input[2]) break\n  out.push(n)\n}\nreturn out',
      [
        'const out = []\nfor (const n of input) {\n  if (n === input[2]) continue\n  out.push(n)\n}\nreturn out',
        'return input',
      ],
      'break leaves the loop when it reaches the item at index 2, and later items are never seen. continue skips that one item and keeps going.',
    ),
  ),
  ...[
    [1, 2, 3, 4, 5],
    [2, 3, 4, 5, 6],
    [1, 1, 2, 3],
    [8, 1, 4, 7],
  ].map((items, index) =>
    ask(
      `fill-l${String(index + 45).padStart(2, '0')}`,
      'loop',
      nums(items),
      'const out = []\nfor (const n of input) {\n  if (n % 2 === 0) continue\n  out.push(n)\n}\nreturn out',
      [
        'const out = []\nfor (const n of input) {\n  if (n % 2 === 1) continue\n  out.push(n)\n}\nreturn out',
        'const out = []\nfor (const n of input) {\n  if (n % 2 === 0) break\n  out.push(n)\n}\nreturn out',
      ],
      'continue jumps to the next value. Skipping evens keeps the odds. Skipping odds keeps the evens. break on the first even stops the loop there.',
    ),
  ),
  ask(
    'fill-l49',
    'loop',
    'const input = [5]',
    'const out = []\nlet n = input[0]\ndo {\n  out.push(n)\n  n += 1\n} while (n < input[0])\nreturn out',
    [
      'const out = []\nlet n = input[0]\nwhile (n < input[0]) {\n  out.push(n)\n  n += 1\n}\nreturn out',
      'const out = []\nlet n = input[0]\ndo {\n  out.push(n)\n  n += 1\n} while (n < input[0] + 2)\nreturn out',
    ],
    'do runs the body before it checks. 5 is pushed, then the check fails. A while checks first and pushes nothing. A wider check lets do push again.',
  ),
  ask(
    'fill-l50',
    'loop',
    'const input = [8]',
    'const out = []\nlet n = input[0]\ndo {\n  out.push(n)\n  n += 1\n} while (n < input[0])\nreturn out',
    [
      'const out = []\nlet n = input[0]\nwhile (n < input[0]) {\n  out.push(n)\n  n += 1\n}\nreturn out',
      'const out = []\nlet n = input[0]\ndo {\n  out.push(n)\n  n += 1\n} while (n < input[0] + 2)\nreturn out',
    ],
    'The body pushes 8 once, then 9 < 8 is false. while never enters. The wider do check pushes one more value.',
  ),
  ...loopWords.map((word, index) =>
    ask(
      `fill-l${String(index + 51).padStart(2, '0')}`,
      'loop',
      `const input = ${JSON.stringify(word.split(''))}`,
      "const out = []\nfor (const [i, n] of input.entries()) out.push(i + ':' + n)\nreturn out",
      [
        "const out = []\nfor (const [i, n] of input.entries()) out.push(n + ':' + i)\nreturn out",
        'return input',
      ],
      'entries() yields [index, value], index first. Putting the letter first writes the pair the other way around.',
    ),
  ),
].map(checked)

function expectCount(items: Scenario[], count: number, label: string) {
  if (items.length !== count) {
    throw new Error(`${label} has ${items.length}, expected ${count}`)
  }
}

if (problems.length > 0) {
  throw new Error(problems.join('\n'))
}

expectCount(arrayFill, 46, 'array fill')
expectCount(matrixFill, 56, 'matrix fill')
expectCount(setFill, 56, 'set fill')
expectCount(mapFill, 56, 'map fill')
expectCount(loopFill, 54, 'loop fill')

export const fillScenarios: Scenario[] = [
  ...arrayFill,
  ...matrixFill,
  ...setFill,
  ...mapFill,
  ...loopFill,
]
