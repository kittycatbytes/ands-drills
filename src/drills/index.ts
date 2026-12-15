import { lookupDrills } from './lookup.ts'
import { orderDrills } from './order.ts'
import { shapeDrills } from './shapes.ts'
import { stackGraphDrills } from './stack-graph.ts'
import type { Drill } from '../types.ts'

export const drills: Drill[] = [
  ...lookupDrills,
  ...stackGraphDrills,
  ...orderDrills,
  ...shapeDrills,
]

export const drillsById: Record<string, Drill> = Object.fromEntries(
  drills.map((drill) => [drill.id, drill]),
)
