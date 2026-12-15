export type Cell = string | number | Cell[]

export type Board =
  | { kind: 'array'; items: Cell[] }
  | { kind: 'matrix'; rows: Cell[][] }
  | { kind: 'set'; items: Cell[] }
  | { kind: 'map'; entries: [Cell, Cell][] }
  | { kind: 'scalar'; text: string }

export function array(items: Cell[]): Board {
  return { kind: 'array', items }
}

export function matrix(rows: Cell[][]): Board {
  return { kind: 'matrix', rows }
}

export function set(items: Cell[]): Board {
  return { kind: 'set', items }
}

export function mapEntries(entries: [Cell, Cell][]): Board {
  return { kind: 'map', entries }
}

export function scalar(text: string): Board {
  return { kind: 'scalar', text }
}

function toCell(value: unknown): Cell {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (Array.isArray(value)) return value.map((item) => toCell(item))
  throw new Error(`Cannot draw ${String(value)}`)
}

export function valueToBoard(value: unknown): Board {
  if (value instanceof Set) return { kind: 'set', items: [...value].map((item) => toCell(item)) }
  if (value instanceof Map) {
    return {
      kind: 'map',
      entries: [...value.entries()].map(([key, entry]) => [toCell(key), toCell(entry)]),
    }
  }
  if (typeof value === 'undefined') return { kind: 'scalar', text: 'undefined' }
  if (typeof value === 'number' || typeof value === 'boolean') return { kind: 'scalar', text: String(value) }
  if (typeof value === 'string') return { kind: 'scalar', text: value }
  if (Array.isArray(value)) {
    if (value.length > 0 && value.every((item) => Array.isArray(item))) {
      return { kind: 'matrix', rows: value.map((row) => (row as unknown[]).map((item) => toCell(item))) }
    }
    return { kind: 'array', items: value.map((item) => toCell(item)) }
  }
  throw new Error(`Cannot draw ${String(value)}`)
}

export function sameBoard(left: Board, right: Board): boolean {
  return JSON.stringify(left) === JSON.stringify(right)
}
