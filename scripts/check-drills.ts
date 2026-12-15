import { drills } from '../src/drills/index.ts'
import { originalStrategyIds, strategies } from '../src/strategies.ts'
import { sectionTitles, type StrategyId } from '../src/types.ts'

let failed = 0

function fail(message: string) {
  failed += 1
  console.error(message)
}

function run(code: string, test: string, label: string) {
  const source = `"use strict";
function assertEqual(actual, expected, name) {
  const left = JSON.stringify(actual)
  const right = JSON.stringify(expected)
  if (left !== right) {
    throw new Error(name + '\\n' + left + '\\nexpected ' + right)
  }
}
${code}
${test}
`
  try {
    new Function(source)()
  } catch (error) {
    fail(`${label}\n${error instanceof Error ? error.stack : String(error)}`)
  }
}

const ids = new Set<string>()
const seenStrategies = new Set<StrategyId>()

for (const drill of drills) {
  if (ids.has(drill.id)) fail(`duplicate id ${drill.id}`)
  ids.add(drill.id)
  seenStrategies.add(drill.strategyId)

  if (!strategies.some((strategy) => strategy.id === drill.strategyId)) {
    fail(`${drill.id} uses an unknown strategy`)
  }
  if (drill.choices.length !== 4) fail(`${drill.id} needs 4 quiz choices`)
  if (new Set(drill.choices).size !== drill.choices.length) fail(`${drill.id} repeats a choice`)
  if (!drill.choices.includes(drill.strategyId)) fail(`${drill.id} hides the answer`)
  if (drill.difficulty !== 'Medium' && drill.difficulty !== 'Hard') {
    fail(`${drill.id} is not medium or hard`)
  }

  if (drill.sections.length !== sectionTitles.length) fail(`${drill.id} is missing a section`)
  drill.sections.forEach((section, index) => {
    if (section.title !== sectionTitles[index]) fail(`${drill.id} section ${index} is ${section.title}`)
    if (section.beats.length === 0) fail(`${drill.id} ${section.title} is empty`)
    for (const beat of section.beats) {
      if (!beat.title.trim()) fail(`${drill.id} has a blank beat`)
      if (beat.say.length === 0 || beat.say.some((paragraph) => paragraph.length === 0)) {
        fail(`${drill.id} / ${beat.title} has empty speech`)
      }
    }
  })

  const writes = drill.sections.flatMap((section) => section.beats.map((beat) => beat.write))
  if (!writes.includes(drill.solution)) fail(`${drill.id} solution is not one of the written steps`)

  run(drill.solution, drill.test, `${drill.id} solution`)
}

for (const strategy of strategies) {
  const added = !originalStrategyIds.includes(strategy.id)
  if (strategy.added !== added) fail(`${strategy.id} added flag should be ${added}`)
  if (!seenStrategies.has(strategy.id)) fail(`${strategy.id} has no drill`)
  run(strategy.sample, strategy.sampleTest, `${strategy.id} sample`)
}

for (const id of originalStrategyIds) {
  if (!strategies.some((strategy) => strategy.id === id)) fail(`missing original strategy ${id}`)
}

if (!drills.some((drill) => drill.difficulty === 'Hard')) fail('no hard drills')
if (!drills.some((drill) => drill.difficulty === 'Medium')) fail('no medium drills')

if (failed > 0) {
  console.error(`${failed} check(s) failed`)
  process.exit(1)
}

console.log(`${drills.length} drills and ${strategies.length} strategy samples pass`)
