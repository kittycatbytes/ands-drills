import type { Board, Cell } from './board.ts'
import { questionNumber } from './question-numbers.ts'
import type { Round } from './rounds.ts'

function cellText(cell: Cell): string {
  if (Array.isArray(cell)) return `[${cell.map(cellText).join(', ')}]`
  if (typeof cell === 'string') return `'${cell}'`
  return String(cell)
}

const captions: Record<Board['kind'], string> = {
  array: 'Array',
  matrix: 'Matrix',
  set: 'Set',
  map: 'Map',
  scalar: 'Result',
}

function boardText(board: Board): string {
  if (board.kind === 'array') return `[${board.items.map(cellText).join(', ')}]`
  if (board.kind === 'matrix') return board.rows.map((row) => `[${row.map(cellText).join(', ')}]`).join('\n')
  if (board.kind === 'set') return `new Set([${board.items.map(cellText).join(', ')}])`
  if (board.kind === 'map') {
    const entries = board.entries.map(([key, value]) => `  [${cellText(key)}, ${cellText(value)}]`).join(',\n')
    return `new Map([\n${entries}\n])`
  }
  return board.text
}

function showRun(run: string): string {
  return run.replace(/\nreturn ([^\n]+)$/, '\n$1').replace(/^return /, '')
}

export function followUpPrompt(round: Round): { problem: string; solution: string; closing: string; text: string } {
  const problemLines = [`Question ${questionNumber(round.id)}`, round.prompt]
  if (round.before) problemLines.push('', captions[round.before.kind], boardText(round.before))
  if (round.code) problemLines.push('', round.code)
  if (round.after) problemLines.push('', 'Result', boardText(round.after))
  const problem = problemLines.join('\n')

  const answer = round.choices.find((choice) => choice.id === round.answerId)
  const answerLines: string[] = []
  if (answer?.board) answerLines.push(boardText(answer.board))
  if (answer?.run) answerLines.push(showRun(answer.run))
  if (round.why) answerLines.push(round.why)
  const solution = answerLines.join('\n\n')
  const closing = 'I have a follow up question: [insert your question here]'
  return { problem, solution, closing, text: `${problem}\n\n${solution}\n\n${closing}` }
}
