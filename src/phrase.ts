import type { Phrase } from './types.ts'

export function strong(text: string): Phrase {
  return { text, mark: 'strong' }
}

export function em(text: string): Phrase {
  return { text, mark: 'em' }
}
