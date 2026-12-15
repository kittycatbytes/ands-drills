import type { Board, Cell } from './board.ts'

function cellLabel(cell: Cell): string {
  if (typeof cell === 'string') return `'${cell}'`
  if (typeof cell === 'number') return String(cell)
  return ''
}

function Cells({ cell }: { cell: Cell }) {
  if (Array.isArray(cell)) {
    return (
      <span className="cell nest">
        {cell.map((item, index) => (
          <Cells key={index} cell={item} />
        ))}
      </span>
    )
  }
  return <span className="cell">{cellLabel(cell)}</span>
}

const captions: Record<Board['kind'], string> = {
  array: 'Array',
  matrix: 'Matrix',
  set: 'Set · insertion order',
  map: 'Map · insertion order',
  scalar: 'Result',
}

export function BoardView({ board, indexes = false }: { board: Board; indexes?: boolean }) {
  return (
    <figure className={`board board-${board.kind}`}>
      <figcaption>{captions[board.kind]}</figcaption>
      {board.kind === 'array' ? (
        <div className="cells">
          {board.items.length === 0 ? <span className="cell muted-cell">empty</span> : null}
          {board.items.map((item, index) => (
            <span key={index} className="slot">
              {indexes ? <span className="slot-index">{index}</span> : null}
              <Cells cell={item} />
            </span>
          ))}
        </div>
      ) : null}
      {board.kind === 'matrix' ? (
        <div className="matrix">
          {board.rows.map((row, rowIndex) => (
            <div key={rowIndex} className="matrix-row">
              <span className="slot-index">{rowIndex}</span>
              {row.map((item, columnIndex) => (
                <Cells key={columnIndex} cell={item} />
              ))}
            </div>
          ))}
        </div>
      ) : null}
      {board.kind === 'set' ? (
        <div className="cells">
          {board.items.length === 0 ? <span className="cell muted-cell">empty</span> : null}
          {board.items.map((item, index) => (
            <Cells key={index} cell={item} />
          ))}
        </div>
      ) : null}
      {board.kind === 'map' ? (
        <div className="pairs">
          {board.entries.length === 0 ? <span className="cell muted-cell">empty</span> : null}
          {board.entries.map(([key, value], index) => (
            <div key={index} className="pair">
              <Cells cell={key} />
              <span className="pair-arrow" aria-hidden="true">
                →
              </span>
              <Cells cell={value} />
            </div>
          ))}
        </div>
      ) : null}
      {board.kind === 'scalar' ? (
        <div className="cells">
          <span className="cell scalar-cell">{board.text}</span>
        </div>
      ) : null}
    </figure>
  )
}
