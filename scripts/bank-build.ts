import { sameBoard, valueToBoard } from '../src/play/board.ts'
import { after, ask, match, type Scenario } from './scenario.ts'

const problems: string[] = []

function checked(scenario: Scenario): Scenario {
  try {
    valueToBoard(new Function(`${scenario.setup}\nreturn input`)())
    const boards = [scenario.answer, ...scenario.wrong].map((run) =>
      valueToBoard(new Function(`${scenario.setup}\n${run}`)()),
    )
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

export const buildScenarios: Scenario[] = [
  ask(
    'bank-b01',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `const row = new Array(input[0].length).fill(0)
const built = new Array(input.length).fill(row)
built[0][1] = 8
return built`,
    [
      `const built = Array.from({ length: input.length }, () => new Array(input[0].length).fill(0))
built[0][1] = 8
return built`,
      'return input',
    ],
    'fill was given one row array, so both rows are that same array. Writing built[0][1] shows up in every row. A function passed to Array.from builds a new row each time.',
  ),
  ask(
    'bank-b02',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `const built = Array.from({ length: input.length }, () => new Array(input[0].length).fill(0))
built[0][1] = 8
return built`,
    [
      `const row = new Array(input[0].length).fill(0)
const built = new Array(input.length).fill(row)
built[0][1] = 8
return built`,
      'return input',
    ],
    'The arrow function runs once per row, so each row is its own array. built[0][1] = 8 changes only the first row.',
  ),
  ask(
    'bank-b03',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6]]',
    'return Array.from({ length: input.length }, () => new Array(input[0].length).fill(5))',
    ['input[0].fill(5)\nreturn input', 'return input'],
    'Array.from walks the two rows and fill(5) paints each new row. input[0].fill(5) paints only the first row of the matrix you already have.',
  ),
  ask(
    'bank-b04',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6]]',
    'return new Array(input[0].length).fill(0)',
    [
      'return Array.from({ length: input.length }, () => new Array(input[0].length).fill(0))',
      'return input',
    ],
    'new Array(3).fill(0) is one array of three zeros, a single row. It does not make a row for each row of input. Array.from over input.length does that.',
  ),
  ask(
    'bank-b05',
    'build',
    'const input = [[9, 8], [7, 6], [5, 4]]',
    'return Array.from({ length: input.length }, (_, i) => new Array(input[0].length).fill(i))',
    [
      'return Array.from({ length: input.length }, () => Array.from({ length: input[0].length }, (_, j) => j))',
      'return input',
    ],
    'i is the row index. fill(i) writes that index into every column of the row, so the rows are 0, 0 then 1, 1 then 2, 2. The other expression writes the column index j across each row.',
  ),
  ask(
    'bank-b06',
    'build',
    'const input = [[4, 5, 6], [1, 2, 3]]',
    'return Array.from({ length: input.length }, () => Array.from({ length: input[0].length }, (_, j) => j))',
    [
      'return Array.from({ length: input.length }, (_, i) => new Array(input[0].length).fill(i))',
      'return input',
    ],
    'j is the column index. Each row becomes 0, 1, 2. Filling with i would paint the whole row with the row index instead.',
  ),
  ask(
    'bank-b07',
    'build',
    'const input = [[1, 1, 1], [1, 1, 1]]',
    'return Array.from({ length: input.length }, (_, i) => Array.from({ length: input[0].length }, (_, j) => i + j))',
    [
      'return Array.from({ length: input.length }, (_, i) => Array.from({ length: input[0].length }, (_, j) => i * j))',
      'return Array.from({ length: input.length }, () => Array.from({ length: input[0].length }, (_, j) => j))',
    ],
    'i is the row and j is the column. The top row is 0+0, 0+1, 0+2. The next row starts at 1. Multiplying i and j is a different table, and j alone ignores the row.',
  ),
  ask(
    'bank-b08',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6]]',
    'input[0].fill(9)\nreturn input',
    ['input.forEach((row) => row.fill(9))\nreturn input', 'return input'],
    'fill on one row rewrites that row only. The first row becomes 9, 9, 9 and the second row stays. forEach would hand fill to every row.',
    after,
  ),
  ask(
    'bank-b09',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `const built = new Array(input.length).fill(0).map(() => new Array(input[0].length).fill(4))
built[1][0] = 1
return built`,
    [
      `const row = new Array(input[0].length).fill(4)
const built = new Array(input.length).fill(row)
built[1][0] = 1
return built`,
      'return input',
    ],
    'map runs a function per slot, and that function builds a new row, so the rows are separate. fill(row) stores the same row twice, and the write shows up in both.',
  ),
  ask(
    'bank-b10',
    'build',
    'const input = [[2, 2, 2], [3, 3, 3], [4, 4, 4]]',
    `const built = Array.from({ length: input.length }, () => new Array(input[0].length).fill(0))
for (let i = 0; i < built.length; i++) built[i][0] = 1
return built`,
    [
      `const built = Array.from({ length: input.length }, () => new Array(input[0].length).fill(0))
for (let j = 0; j < built[0].length; j++) built[0][j] = 1
return built`,
      `return Array.from({ length: input.length }, () => new Array(input[0].length).fill(1))`,
    ],
    'built[i][0] walks down column 0. built[0][j] walks across the first row. fill(1) paints every cell.',
  ),
  match(
    'bank-b11',
    'build',
    'const input = [[5, 6], [7, 8]]',
    `const built = Array.from({ length: input.length }, () => new Array(input[0].length).fill(0))
built[0][1] = 7
return built`,
    [
      `const row = new Array(input[0].length).fill(0)
const built = new Array(input.length).fill(row)
built[0][1] = 7
return built`,
      'input[0][1] = 7\nreturn input',
    ],
    'The fresh matrix has its own rows, then one cell is set to 7. Filling every row with the same array copies that write into both rows. Writing into input changes the matrix you started with, which still holds 5, 6, 7, 8 around that cell.',
  ),
  ask(
    'bank-b12',
    'build',
    'const input = [[5, 6], [7, 8]]',
    `for (let i = 0; i < input.length; i++) {
  for (let j = 0; j < input[0].length; j++) input[i][j] = i * 10 + j
}
return input`,
    [
      `for (let i = 0; i < input.length; i++) {
  for (let j = 0; j < input[0].length; j++) input[i][j] = j * 10 + i
}
return input`,
      'return input',
    ],
    'The outer index i is the row and j is the column, so input[i][j] walks row then column. i * 10 + j writes 0, 1 on the first row and 10, 11 on the second. Swapping to j * 10 + i swaps which index supplies the tens.',
  ),
  ask(
    'bank-b13',
    'build',
    'const input = [[8, 3], [4, 6]]',
    `const row = 0
const col = 1
return input[row][col]`,
    ['const row = 0\nconst col = 1\nreturn input[col][row]', 'const row = 0\nconst col = 1\nreturn input[row][0]'],
    'The first bracket is the row and the second is the column. Row 0, column 1 is 3. input[col][row] swaps them and reads row 1, column 0, which is 4.',
  ),
  ask(
    'bank-b14',
    'build',
    'const input = [[8, 3], [4, 6]]',
    `const row = 0
const col = 1
return input[col][row]`,
    ['const row = 0\nconst col = 1\nreturn input[row][col]', 'const row = 0\nconst col = 1\nreturn input[1][1]'],
    'input[col][row] uses the column as the row index. Column 1, then row 0, lands on 4. The usual order input[row][col] is 3. The bottom-right cell is 6.',
  ),
  ask(
    'bank-b15',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]',
    `const i = 1
const j = 2
return input[i][j]`,
    ['const i = 1\nconst j = 2\nreturn input[j][i]', 'const i = 1\nconst j = 2\nreturn input[i][i]'],
    'i picks the row and j picks the column. Row 1, column 2 is 6. input[j][i] is row 2, column 1, which is 8. input[i][i] is the diagonal cell 5.',
  ),
  ask(
    'bank-b16',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]',
    `const i = 1
const j = 2
return input[j][i]`,
    ['const i = 1\nconst j = 2\nreturn input[i][j]', 'const i = 1\nconst j = 2\nreturn input[j][j]'],
    'j is used as the row and i as the column, so this reads row 2, column 1, which is 8. input[i][j] is 6. input[j][j] is the corner 9.',
  ),
  ask(
    'bank-b17',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6]]',
    `const row = 1
const col = 0
return input[row][col]`,
    ['const row = 1\nconst col = 0\nreturn input[col][row]', 'const row = 1\nconst col = 0\nreturn input[row][2]'],
    'Row 1, column 0 is the 4 at the start of the second row. Swapping the brackets reads row 0, column 1, which is 2. Column 2 of that row is 6.',
  ),
  ask(
    'bank-b18',
    'build',
    'const input = [[9, 8, 7], [6, 5, 4]]',
    `const i = 0
const j = 1
return input[i][j]`,
    ['const i = 0\nconst j = 1\nreturn input[j][i]', 'const i = 0\nconst j = 1\nreturn input[i][i]'],
    'i is the row and j is the column, so row 0, column 1 is 8. Using j first reads row 1, column 0, which is 6.',
  ),
  ask(
    'bank-b19',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `const row = 1
const col = 0
input[row][col] = 0
return input`,
    ['const row = 1\nconst col = 0\ninput[col][row] = 0\nreturn input', 'return input'],
    'input[row][col] writes row 1, column 0, so 3 becomes 0. input[col][row] writes row 0, column 1, so 2 becomes 0.',
    after,
  ),
  ask(
    'bank-b20',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `const i = 0
const j = 1
input[j][i] = 9
return input`,
    ['const i = 0\nconst j = 1\ninput[i][j] = 9\nreturn input', 'return input'],
    'input[j][i] writes row 1, column 0, so 3 becomes 9. input[i][j] would write row 0, column 1, and turn the 2 into 9.',
    after,
  ),
  match(
    'bank-b21',
    'build',
    'const input = [[2, 5], [7, 1]]',
    `const row = 0
const col = 1
return input[row][col]`,
    ['const row = 0\nconst col = 1\nreturn input[col][row]', 'const row = 0\nconst col = 1\nreturn input[row][row]'],
    'Row 0, column 1 is 5. Swapping the brackets reads row 1, column 0, which is 7. Using row for both brackets reads 2.',
  ),
  ask(
    'bank-b22',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]',
    `const row = 2
const col = 0
return input[row][col]`,
    ['const row = 2\nconst col = 0\nreturn input[col][row]', 'const row = 2\nconst col = 0\nreturn input[row][row]'],
    'Row 2, column 0 is 7, the start of the last row. input[col][row] is row 0, column 2, which is 3. input[row][row] is the corner 9.',
  ),
  ask(
    'bank-b23',
    'build',
    'const input = [[1, 2], [3, 4]]',
    'input.push([5, 6])\nreturn input',
    ['input.unshift([5, 6])\nreturn input', 'return input'],
    'push adds a row after the last row. unshift adds that same row at the top. The new row has to be its own array, with one value per column.',
    after,
  ),
  ask(
    'bank-b24',
    'build',
    'const input = [[1, 2], [3, 4]]',
    'input.unshift([0, 0])\nreturn input',
    ['input.push([0, 0])\nreturn input', 'return input'],
    'unshift inserts the new row at index 0, so the old rows slide down. push would leave them where they are and append.',
    after,
  ),
  ask(
    'bank-b25',
    'build',
    'const input = [[1, 2], [3, 4], [5, 6]]',
    'for (const row of input) row.push(9)\nreturn input',
    ['input.push([9, 9])\nreturn input', 'return input'],
    'push on each row adds a column. push on input adds a whole row. The new column is the 9 at the end of every row.',
    after,
  ),
  ask(
    'bank-b26',
    'build',
    'const input = [[1, 2], [3, 4]]',
    'for (let i = 0; i < input.length; i++) input[i].unshift(1)\nreturn input',
    ['for (let i = 0; i < input.length; i++) input[i].push(1)\nreturn input', 'return input'],
    'unshift on each row inserts a column at the left. push on each row would add that column at the right.',
    after,
  ),
  ask(
    'bank-b27',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6]]',
    `const row = 0
const col = 1
input[row][col] = 9
return input`,
    ['const row = 0\nconst col = 1\ninput[col][row] = 9\nreturn input', 'return input'],
    'input[row][col] replaces row 0, column 1, so 2 becomes 9. input[col][row] replaces row 1, column 0, so 4 becomes 9.',
    after,
  ),
  ask(
    'bank-b28',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `const i = 0
const j = 1
input[j][i] = 9
return input[i][j]`,
    ['const i = 0\nconst j = 1\ninput[j][i] = 9\nreturn input[j][i]', 'const i = 0\nconst j = 1\ninput[j][i] = 9\nreturn input[1][1]'],
    'The write uses j then i, so it changes row 1, column 0. The return uses i then j, which is a different cell, still 2. Reading input[j][i] after the write is 9. The bottom-right cell is still 4.',
  ),
  ask(
    'bank-b29',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6]]',
    'input.push(new Array(input[0].length).fill(7))\nreturn input',
    ['input[input.length - 1].fill(7)\nreturn input', 'input.push([7])\nreturn input'],
    'new Array(columns).fill(7) builds a full row of 7s, and push adds it at the bottom. fill on the last existing row overwrites 4, 5, 6. push([7]) adds a row that is only one cell wide.',
    after,
  ),
  ask(
    'bank-b30',
    'build',
    'const input = [[1, 2], [4, 5]]',
    `const row = 1
input[row].fill(3)
return input`,
    ['const col = 0\ninput[col].fill(3)\nreturn input', 'input.forEach((row) => row.fill(3))\nreturn input'],
    'input[row] is the whole second row, and fill rewrites every column of it. input[col] with col 0 is the first row. forEach fills every row.',
    after,
  ),
  ask(
    'bank-b31',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `const row = 1
input.splice(row, 0, [8, 9])
return input`,
    ['const row = 1\ninput.splice(0, 0, [8, 9])\nreturn input', 'input.push([8, 9])\nreturn input'],
    'splice(row, 0, rowArray) inserts a row at that index and deletes nothing. Index 1 puts the new row between the old ones. Index 0 puts it first. push puts it last.',
    after,
  ),
  ask(
    'bank-b32',
    'build',
    'const input = [[1, 2], [3, 4], [5, 6]]',
    `const row = 0
input.splice(row, 1)
return input`,
    ['const row = 0\ninput.splice(1, 1)\nreturn input', 'return input'],
    'splice(row, 1) deletes one row at that index. Row 0 takes the first row away. splice(1, 1) takes the middle row instead.',
    after,
  ),
  ask(
    'bank-b33',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6]]',
    `const col = 1
for (let row = 0; row < input.length; row++) input[row][col] = 0
return input`,
    ['const col = 1\ninput[col].fill(0)\nreturn input', 'return input'],
    'The loop keeps the column fixed and walks the rows, so column 1 becomes 0 in every row. input[col].fill(0) treats 1 as a row index and paints the whole second row.',
    after,
  ),
  ask(
    'bank-b34',
    'build',
    'const input = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]',
    `for (let i = 0; i < input.length; i++) input[i][i] = 0
return input`,
    [
      'for (let i = 0; i < input.length; i++) input[i][input.length - 1 - i] = 0\nreturn input',
      'return input',
    ],
    'input[i][i] is the diagonal from the top left. input[i][length - 1 - i] is the other diagonal, from the top right.',
    after,
  ),
  match(
    'bank-b35',
    'build',
    'const input = [[1, 2], [3, 4]]',
    'for (const row of input) row.push(0)\nreturn input',
    ['input.push([0, 0])\nreturn input', 'for (const row of input) row.unshift(0)\nreturn input'],
    'push on each row adds a column of zeros on the right. push on input adds a new row. unshift on each row adds the column on the left.',
  ),
  ask(
    'bank-b36',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `for (const row of input) row.push(8)
const row = 0
const col = 2
return input[row][col]`,
    ['for (const row of input) row.push(8)\nconst row = 0\nconst col = 2\nreturn input[row][1]', 'for (const row of input) row.push(8)\nreturn input[1][0]'],
    'The new column is index 2. Row 0, column 2 is the 8 that was just pushed. Column 1 is still the old 2. Row 1, column 0 is still 3.',
  ),
  ask(
    'bank-b37',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `const built = Array.from({ length: input.length }, () => new Array(input[0].length).fill(1))
const i = 1
const j = 0
built[i][j] = 5
return built[j][i]`,
    [
      'const built = Array.from({ length: input.length }, () => new Array(input[0].length).fill(1))\nconst i = 1\nconst j = 0\nbuilt[i][j] = 5\nreturn built[i][j]',
      'const built = Array.from({ length: input.length }, () => new Array(input[0].length).fill(1))\nconst i = 1\nconst j = 0\nbuilt[i][j] = 5\nreturn built',
    ],
    'The write is row 1, column 0. The return is built[j][i], row 0, column 1, which is still 1. built[i][j] is the cell that was set to 5. Returning built is the whole matrix.',
  ),
  match(
    'bank-b38',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `const row = 1
const col = 0
input[row][col] = 9
return input`,
    ['const row = 1\nconst col = 0\ninput[row].fill(9)\nreturn input', 'const row = 1\nconst col = 0\ninput[col][row] = 9\nreturn input'],
    'input[row][col] replaces one cell: row 1, column 0. fill replaces every column of that row. input[col][row] swaps the indexes and replaces row 0, column 1.',
  ),
  ask(
    'bank-b39',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `const extra = new Array(input.length).fill(4)
for (let i = 0; i < input.length; i++) input[i].push(extra[i])
return input`,
    ['const extra = new Array(input.length).fill(4)\ninput.push(extra)\nreturn input', 'return input'],
    'extra is a list of column values, one per row. Pushing extra[i] onto row i adds a column of 4s. Pushing extra itself adds a new row.',
    after,
  ),
  ask(
    'bank-b40',
    'build',
    'const input = [[1, 2], [3, 4]]',
    `input.push([7, 8])
const row = 2
const col = 1
return input[row][col]`,
    ['input.push([7, 8])\nconst row = 2\nconst col = 1\nreturn input[row][0]', 'input.push([7, 8])\nconst row = 2\nconst col = 1\nreturn input[0][col]'],
    'The pushed row is index 2. Column 1 of that row is 8. Column 0 is 7. Row 0, column 1 is the original 2.',
  ),
].map(checked)

if (problems.length > 0) throw new Error(problems.join('\n'))
if (buildScenarios.length !== 40) {
  throw new Error(`build has ${buildScenarios.length}, expected 40`)
}
