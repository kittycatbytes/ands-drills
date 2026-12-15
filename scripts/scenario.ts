export type Scenario = {
  id: string
  topic: 'array' | 'matrix' | 'set' | 'map' | 'loop' | 'build' | 'promise' | 'function'
  prompt: string
  setup: string
  answer: string
  wrong: [string, string]
  why: string
  mode: 'predict' | 'match'
}

export const after = 'What is input after these lines?'

export function ask(
  id: string,
  topic: Scenario['topic'],
  setup: string,
  answer: string,
  wrong: [string, string],
  why: string,
  prompt = 'What does this return?',
): Scenario {
  return { id, topic, prompt, setup, answer, wrong, why, mode: 'predict' }
}

export function match(
  id: string,
  topic: Scenario['topic'],
  setup: string,
  answer: string,
  wrong: [string, string],
  why: string,
  prompt = 'Which snippet returns this?',
): Scenario {
  return { id, topic, prompt, setup, answer, wrong, why, mode: 'match' }
}
