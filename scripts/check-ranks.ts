import assert from 'node:assert/strict'
import { openDatabase } from '../server/scoreboard.ts'
import { bankLevel, boardWindow, firstMark, rankFor, rankProgress, threshold } from '../src/play/ranks.ts'

assert.equal(threshold(0), 0)
assert.equal(threshold(1), 3_000)
assert.equal(threshold(14), 300_000)
for (let index = 2; index <= 14; index += 1) {
  const previous = threshold(index) - threshold(index - 1)
  const before = threshold(index - 1) - threshold(index - 2)
  assert.ok(previous > before, `band ${index} should be wider than band ${index - 1}`)
}
assert.equal(rankFor(0, 0), null)
assert.equal(rankFor(0, 1)?.label, 'Apprentice I')
assert.equal(rankFor(2_999, 1)?.label, 'Apprentice I')
assert.equal(rankFor(3_000, 1)?.label, 'Apprentice II')
assert.equal(rankFor(299_999, 3)?.label, 'Grandmaster II')
assert.equal(rankFor(300_000, 3)?.label, 'Grandmaster III')
assert.equal(bankLevel(null), 0)
assert.equal(bankLevel(rankFor(0, 1)), 0)
assert.equal(bankLevel(rankFor(3_000, 1)), 0)
assert.equal(bankLevel(rankFor(8_835, 1)), 0)
assert.equal(bankLevel(rankFor(17_505, 1)), 3)
assert.equal(bankLevel(rankFor(300_000, 1)), 14)
assert.deepEqual(rankProgress(0, 0), { percent: 0, label: 'next Apprentice I' })
assert.deepEqual(rankProgress(0, 1), { percent: 0, label: 'next Apprentice II' })
assert.deepEqual(rankProgress(3_000, 1), { percent: 0, label: 'next Apprentice III' })
assert.deepEqual(rankProgress(3_000 + Math.round((8_835 - 3_000) * 0.25), 1), { percent: 25, label: 'next Apprentice III' })
assert.deepEqual(rankProgress(300_000, 3), { percent: 100, label: 'Grandmaster III' })
assert.equal(firstMark(6, 10), 'novice')
assert.equal(firstMark(7, 10), 'gifted')

const hidden = boardWindow(20, 3)
assert.equal(hidden.canPage, false)
assert.equal(hidden.page, 0)
assert.equal(hidden.offset, 0)

const paged = boardWindow(21, 2)
assert.equal(paged.canPage, true)
assert.equal(paged.pages, 3)
assert.equal(paged.offset, 20)

const db = await openDatabase()
for (let i = 0; i < 25; i += 1) {
  await db.query(
    `insert into players (id, email, display_name, score, rounds_played) values ($1, $2, $3, $4, 1)`,
    [`p${i}`, `p${i}@example.com`, `Player ${String(i).padStart(2, '0')}`, 1000 - i],
  )
}
const counts = await db.query<{ total: number }>(
  `select count(*)::int as total from players where display_name is not null`,
)
assert.equal(Number(counts[0]?.total), 25)
const window = boardWindow(25, 1)
const rows = await db.query<{ display_name: string }>(
  `select display_name from players where display_name is not null
   order by score desc, display_name asc limit $1 offset $2`,
  [window.pageSize, window.offset],
)
assert.equal(rows.length, 10)
assert.equal(rows[0]?.display_name, 'Player 10')

const unnamed = await db.query(`insert into players (id, email) values ('bare', 'bare@example.com') returning display_name`)
assert.equal(unnamed[0]?.display_name ?? null, null)

console.log('ranks and scoreboard queries pass')
