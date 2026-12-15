import { ask, type Scenario } from './scenario.ts'

const scenarios: Scenario[] = []

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i
  scenarios.push(
    ask(
      `fn-declare-${i}`,
      'function',
      `const input = ${n}`,
      `function add(n) {
  return n + 1
}
return add(input)`,
      ['return input', `return ${n + 2}`],
      `add is a function declaration. Calling add(input) returns ${n} + 1, so the result is ${n + 1}. input itself is not changed.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 3 + i
  scenarios.push(
    ask(
      `fn-var-${i}`,
      'function',
      `const input = ${n}`,
      `var add = function (n) {
  return n + 2
}
return add(input)`,
      ['return input', `return ${n + 1}`],
      `The function is saved in the variable add. Calling that variable runs it. add(input) returns ${n + 2}.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 4 + i
  scenarios.push(
    ask(
      `fn-arrow-${i}`,
      'function',
      `const input = ${n}`,
      `var add = (n) => n + 1
return add(input)`,
      ['return input', `return ${n + 3}`],
      `This arrow has no braces, so it returns the expression n + 1. add(input) is ${n + 1}.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i
  scenarios.push(
    ask(
      `fn-arrow-block-${i}`,
      'function',
      `const input = ${n}`,
      `var add = (n) => {
  return n + 3
}
return add(input)`,
      [
        `var add = (n) => {
  n + 3
}
return add(input)`,
        'return input',
      ],
      `Braces on an arrow do not return the expression unless you write return. This arrow returns ${n + 3}. Without return, the call would be undefined.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 5 + i
  scenarios.push(
    ask(
      `fn-iife-${i}`,
      'function',
      `const input = ${n}`,
      `return (function (n) {
  return n + 4
})(input)`,
      [`return ${n}`, `return ${n + 1}`],
      `The parentheses after the function call it immediately with input. The result is ${n + 4}.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 4 + i
  scenarios.push(
    ask(
      `fn-bind-${i}`,
      'function',
      `const input = ${n}`,
      `var box = { n: input, read: function () { return this.n + 1 } }
var read = box.read.bind(box)
return read()`,
      [
        `var box = { n: input, read: function () { return this.n + 1 } }
var read = box.read
return read()`,
        'return input',
      ],
      `bind locks this to box. read() then sees box.n, which is ${n}, and adds 1. Copying box.read without bind does not keep box as this.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i
  scenarios.push(
    ask(
      `fn-apply-${i}`,
      'function',
      `const input = ${n}`,
      `function join(a, b) {
  return a + b
}
return join.apply(null, [input, 5])`,
      ['return input', `return ${n + 1}`],
      `apply calls join with the list [input, 5] as its arguments. ${n} + 5 is ${n + 5}. null is this, and join does not use this.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 6 + i
  scenarios.push(
    ask(
      `fn-call-${i}`,
      'function',
      `const input = ${n}`,
      `var box = { n: input }
function read(extra) {
  return this.n + extra
}
return read.call(box, 2)`,
      ['return input', 'return 2'],
      `call runs read with this set to box and 2 as extra. box.n is ${n}, so the result is ${n + 2}.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 3 + i
  const sum = (n * (n + 1)) / 2
  scenarios.push(
    ask(
      `fn-recur-${i}`,
      'function',
      `const input = ${n}`,
      `function down(n) {
  if (n === 0) return 0
  return n + down(n - 1)
}
return down(input)`,
      ['return input', `return ${n + 1}`],
      `down calls itself with n - 1 until it reaches 0. Each call adds the current n. down(${n}) is ${sum}.`,
      'What does this return?',
    ),
  )
}

for (let i = 0; i < 10; i += 1) {
  const n = 2 + i
  scenarios.push(
    ask(
      `fn-close-${i}`,
      'function',
      `const input = ${n}`,
      `function make(start) {
  return function (extra) {
    return start + extra
  }
}
var add = make(input)
return add(3)`,
      ['return input', 'return 0'],
      `make saves start in the function it returns. add is that function, and add(3) adds 3 to the saved ${n}. The result is ${n + 3}.`,
      'What does this return?',
    ),
  )
}

export const functionScenarios = scenarios
