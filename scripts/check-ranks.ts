import assert from 'node:assert/strict'
import { openDatabase } from '../server/scoreboard.ts'
import {
  bankLevel,
  beltFor,
  boardWindow,
  checkpointIndex,
  checkpointTitle,
  crossedCheckpoint,
  firstMark,
  PERFECT_BONUS,
  pointsUntilCheckpoint,
  speedBonus,
  rankFor,
  rankProgress,
  threshold,
} from '../src/play/ranks.ts'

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
assert.equal(PERFECT_BONUS, 500)
assert.deepEqual(speedBonus('array', 3_999), { label: 'SUPER SPEEDY!', points: 500 })
assert.deepEqual(speedBonus('matrix', 0), { label: 'SUPER SPEEDY!', points: 500 })
assert.deepEqual(speedBonus('set', 4_000), { label: 'SPEEDY!', points: 250 })
assert.deepEqual(speedBonus('map', 5_999), { label: 'SPEEDY!', points: 250 })
assert.equal(speedBonus('array', 6_000), null)
assert.equal(speedBonus('loop', 100), null)
assert.equal(speedBonus('build', 100), null)
assert.equal(speedBonus('promise', 100), null)
assert.equal(speedBonus('function', 100), null)
assert.equal(speedBonus('pattern', 100), null)
assert.equal(checkpointIndex(1499), 0)
assert.equal(checkpointIndex(1500), 1)
assert.equal(checkpointIndex(3000), 2)
assert.equal(checkpointTitle(1), 'Spark')
assert.equal(checkpointTitle(2), 'Pulse')
assert.equal(checkpointTitle(13), 'Spark')
assert.equal(crossedCheckpoint(1400, 1499), null)
assert.equal(crossedCheckpoint(1400, 1500), 1)
assert.equal(pointsUntilCheckpoint(0), 1500)
assert.equal(pointsUntilCheckpoint(1500), 1500)
assert.equal(pointsUntilCheckpoint(1400), 100)
assert.equal(beltFor(0).label, 'Starter')
assert.equal(beltFor(7).label, 'Starter')
assert.equal(beltFor(8).label, 'Solid')
assert.equal(beltFor(8).next, 'Steady')
assert.equal(beltFor(8).remaining, 12)
assert.equal(beltFor(140).next, null)
assert.equal(beltFor(140).remaining, 0)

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

const above = await db.query<{ display_name: string; score: number }>(
  `select display_name, score from players
   where display_name is not null and score > $1
   order by score asc, display_name asc
   limit 1`,
  [988],
)
assert.equal(above[0]?.display_name, 'Player 11')
assert.equal(Number(above[0]?.score), 989)
const leader = await db.query<{ display_name: string }>(
  `select display_name from players
   where display_name is not null and score > $1
   order by score asc, display_name asc
   limit 1`,
  [1000],
)
assert.equal(leader.length, 0)

const unnamed = await db.query(`insert into players (id, email) values ('bare', 'bare@example.com') returning display_name`)
assert.equal(unnamed[0]?.display_name ?? null, null)

console.log('ranks and scoreboard queries pass')
