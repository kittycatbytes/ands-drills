import { ask, type Scenario } from './scenario.ts'

const scenarios: Scenario[] = []

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i
  scenarios.push(
    ask(
      `promise-then-${i}`,
      'promise',
      `const input = ${n}`,
      'return Promise.resolve(input).then((n) => n + 1)',
      ['return Promise.resolve(input)', 'return Promise.resolve(input).then((n) => n + 2)'],
      `Promise.resolve wraps ${n}. then passes that number in and adds 1, so the promise fulfills with ${n + 1}. Resolving alone fulfills with ${n}.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 3 + i
  scenarios.push(
    ask(
      `promise-chain-${i}`,
      'promise',
      `const input = ${n}`,
      'return Promise.resolve(input).then((n) => n + 1).then((n) => n * 2)',
      ['return Promise.resolve(input).then((n) => n + 1)', 'return Promise.resolve(input).then((n) => n * 2)'],
      `The first then adds 1 to ${n}. The second then doubles that result, so the promise fulfills with ${(n + 1) * 2}. Stopping after one then leaves a different number.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 4 + i
  scenarios.push(
    ask(
      `promise-catch-skip-${i}`,
      'promise',
      `const input = ${n}`,
      'return Promise.resolve(input).then((n) => n + 3).catch(() => 0)',
      ['return Promise.resolve(0)', 'return Promise.resolve(input)'],
      `The promise fulfills, so catch is skipped. then adds 3 to ${n}, and the fulfillment is ${n + 3}. catch would only run if a previous step rejected.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 1 + i
  scenarios.push(
    ask(
      `promise-catch-${i}`,
      'promise',
      `const input = ${n}`,
      'return Promise.reject(input).catch((n) => n + 4)',
      ['return Promise.reject(input).catch((n) => n)', 'return Promise.resolve(input + 1)'],
      `Promise.reject rejects with ${n}. catch receives that number and adds 4, so the chain fulfills with ${n + 4}. catch can turn a rejection into a fulfillment.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 5 + i
  scenarios.push(
    ask(
      `promise-finally-${i}`,
      'promise',
      `const input = ${n}`,
      'return Promise.resolve(input).then((n) => n + 2).finally(() => 0)',
      ['return Promise.resolve(0)', 'return Promise.resolve(input)'],
      `then adds 2 to ${n}. finally runs afterwards, but a return inside finally does not replace the fulfillment. The promise still fulfills with ${n + 2}.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i * 2
  scenarios.push(
    ask(
      `promise-all-${i}`,
      'promise',
      `const input = [${n}, ${n + 3}]`,
      'return Promise.all([Promise.resolve(input[0]), Promise.resolve(input[1])]).then((pair) => pair[0] + pair[1])',
      ['return Promise.resolve(input[0])', 'return Promise.all([Promise.resolve(input[0]), Promise.resolve(input[1])])'],
      `Promise.all waits for both promises. The pair is ${n} and ${n + 3}, and then adds them, so the fulfillment is ${n + n + 3}. all by itself fulfills with the array, not the sum.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 6 + i
  scenarios.push(
    ask(
      `promise-race-${i}`,
      'promise',
      `const input = ${n}`,
      'return Promise.race([Promise.resolve(input), Promise.resolve(input + 5)])',
      ['return Promise.resolve(input + 5)', 'return Promise.resolve(input + 1)'],
      `Both promises are already fulfilled. race keeps the first one in the list, so the fulfillment is ${n}. The later promise fulfills with ${n + 5}, and race ignores it.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i
  scenarios.push(
    ask(
      `promise-flat-${i}`,
      'promise',
      `const input = ${n}`,
      'return Promise.resolve(input).then((n) => Promise.resolve(n + 1))',
      ['return Promise.resolve(input)', 'return Promise.resolve(input).then((n) => n + 2)'],
      `then returns another promise of ${n + 1}. That inner promise is unwrapped, so the chain fulfills with ${n + 1}, not with a nested promise.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 3 + i
  scenarios.push(
    ask(
      `promise-map-${i}`,
      'promise',
      `const input = [${n}, ${n + 2}]`,
      'return Promise.all(input.map((n) => Promise.resolve(n + 1)))',
      ['return Promise.resolve(input)', 'return Promise.all(input.map((n) => Promise.resolve(n * 2)))'],
      `map builds a promise for each item, adding 1. Promise.all waits for both, so the fulfillment is [${n + 1}, ${n + 3}]. The original list and a doubled list are different.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 4 + i
  scenarios.push(
    ask(
      `promise-discard-${i}`,
      'promise',
      `const input = ${n}`,
      'Promise.resolve(input).then((n) => n + 1)\nreturn input',
      ['return Promise.resolve(input).then((n) => n + 1)', 'return Promise.resolve(0)'],
      `then builds a promise that would fulfill with ${n + 1}, and that promise is thrown away. The return is input, so the result is still ${n}.`,
      'What is input after these lines?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i
  scenarios.push(
    ask(
      `promise-async-${i}`,
      'promise',
      `const input = ${n}`,
      `return (async () => {
  const n = await Promise.resolve(input)
  return n + 1
})()`,
      [
        `return (async () => {
  const n = await Promise.resolve(input)
  return n
})()`,
        `return (async () => {
  const n = await Promise.resolve(input)
  return n + 2
})()`,
      ],
      `await unwraps the promise of ${n}, then the function adds 1, so it fulfills with ${n + 1}. Stopping at the awaited number leaves ${n}.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 1 + i
  scenarios.push(
    ask(
      `promise-async-catch-${i}`,
      'promise',
      `const input = ${n}`,
      `return (async () => {
  try {
    await Promise.reject(input)
    return 0
  } catch (n) {
    return n + 4
  }
})()`,
      ['return Promise.resolve(0)', 'return Promise.resolve(input)'],
      `await on a rejected promise throws. catch receives ${n} and adds 4, so the function fulfills with ${n + 4}. The return 0 after await does not run.`,
      'What does this fulfill with?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i
  const fulfilled = n + 5
  scenarios.push(
    ask(
      `promise-life-step-${i}`,
      'promise',
      `const input = ${n}`,
      `var before = 0
var step = before
var out = new Promise((resolve) => {
  step = 1
  resolve(input + 5)
})
var during = step
step = 2
return step`,
      ['return 1', `return ${fulfilled}`],
      `The executor runs immediately and sets step to 1, then resolve stores ${fulfilled} in out. The lines after new Promise set step to 2, and that is what is returned. out is not returned.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 3 + i
  const fulfilled = n + 5
  scenarios.push(
    ask(
      `promise-life-out-${i}`,
      'promise',
      `const input = ${n}`,
      `var before = 0
var step = before
var out = new Promise((resolve) => {
  step = 1
  resolve(input + 5)
})
var during = step
step = 2
return out`,
      ['return 2', 'return 1'],
      `The executor sets step to 1, then the following lines set step to 2. The return is out, not step. out fulfills with ${fulfilled}, the number passed to resolve.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 4 + i
  const fulfilled = n + 5
  scenarios.push(
    ask(
      `promise-life-seen-${i}`,
      'promise',
      `const input = ${n}`,
      `return (async () => {
  var before = 0
  var step = before
  var out = new Promise((resolve) => {
    step = 1
    resolve(input + 5)
  })
  var seen = step
  step = await out
  return seen
})()`,
      [`return ${fulfilled}`, 'return 0'],
      `new Promise runs the executor before the next line, so step is already 1 when seen copies it. await then sets step to ${fulfilled}. The return is seen, which is still 1.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i
  const fulfilled = n + 5
  scenarios.push(
    ask(
      `promise-life-wait-${i}`,
      'promise',
      `const input = ${n}`,
      `return (async () => {
  var before = 0
  var step = before
  var out = new Promise((resolve) => {
    step = 1
    resolve(input + 5)
  })
  await out
  return step
})()`,
      [`return ${fulfilled}`, 'return 0'],
      `await waits until out fulfills with ${fulfilled}. That number is not written into step. step is still 1 from the executor, and that is what is returned.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 1 + i
  const fulfilled = n + 5
  scenarios.push(
    ask(
      `promise-life-assign-${i}`,
      'promise',
      `const input = ${n}`,
      `return (async () => {
  var before = 0
  var step = before
  var out = new Promise((resolve) => {
    step = 1
    resolve(input + 5)
  })
  var seen = step
  step = await out
  return step
})()`,
      ['return 1', 'return 0'],
      `seen copies 1 before the promise settles. await out fulfills with ${fulfilled}, and that assignment replaces step. The return is step, so the result is ${fulfilled}.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 4 + i
  scenarios.push(
    ask(
      `promise-timer-fire-${i}`,
      'promise',
      `const input = ${n}`,
      `return (async () => {
  var step = 0
  var out = new Promise((resolve) => {
    step = 1
    const id = setTimeout(() => resolve(input + 2), 0)
    setTimeout(() => clearTimeout(id), 0)
  })
  step = 2
  return await out
})()`,
      ['return 2', 'return 1'],
      `The executor sets step to 1, then the next line sets step to 2. The return waits for out. The first setTimeout fulfills with ${n + 2}. clearTimeout is queued after that, so it does not cancel the timer.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 5 + i
  scenarios.push(
    ask(
      `promise-timer-clear-${i}`,
      'promise',
      `const input = ${n}`,
      `return (async () => {
  var step = 0
  var out = new Promise((resolve) => {
    step = 1
    const id = setTimeout(() => resolve(input + 2), 0)
    clearTimeout(id)
    resolve(input)
  })
  var seen = step
  step = await out
  return step
})()`,
      ['return 1', `return ${n + 2}`],
      `clearTimeout cancels the timer before it fires, and resolve(input) fulfills out with ${n}. seen copied 1 before await. The return is step after that assignment, so the result is ${n}.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 3 + i
  scenarios.push(
    ask(
      `promise-timer-interval-${i}`,
      'promise',
      `const input = ${n}`,
      `return (async () => {
  var step = 0
  var out = new Promise((resolve) => {
    step = 1
    let ticks = 0
    const id = setInterval(() => {
      ticks += 1
      if (ticks === 3) {
        clearInterval(id)
        resolve(input + ticks)
      }
    }, 0)
  })
  var seen = step
  step = await out
  return seen
})()`,
      [`return ${n + 3}`, 'return 0'],
      `seen copies step while it is still 1. The interval ticks 3 times, then clearInterval stops it and out fulfills with ${n + 3}. await writes that into step, but the return is seen, which is still 1.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 6 + i
  scenarios.push(
    ask(
      `promise-timer-stop-${i}`,
      'promise',
      `const input = ${n}`,
      `return (async () => {
  var step = 0
  var out = new Promise((resolve) => {
    step = 1
    const id = setInterval(() => resolve(input + 4), 0)
    clearInterval(id)
    resolve(step)
  })
  return await out
})()`,
      [`return ${n + 4}`, 'return 0'],
      `clearInterval runs before a tick, so the interval never fulfills out. resolve(step) fulfills it with 1, and that is what await returns.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i
  scenarios.push(
    ask(
      `promise-timer-step-${i}`,
      'promise',
      `const input = ${n}`,
      `var step = 0
var out = new Promise((resolve) => {
  step = 1
  const id = setTimeout(() => resolve(input + 5), 0)
  clearTimeout(id)
  resolve(input + 5)
})
step = 2
return step`,
      [`return ${n + 5}`, 'return 1'],
      `The executor sets step to 1, clears the timeout, and stores ${n + 5} in out. The line after new Promise sets step to 2, and that is what is returned. out is not returned.`,
      'What does this return?',
    ),
  )
}

export const promiseScenarios = scenarios
