import { em, strong } from '../phrase.ts'
import type { Drill } from '../types.ts'

const temperaturesSolution = `function dailyTemperatures(temperatures) {
  const wait = Array(temperatures.length).fill(0)
  const stack = []

  for (let day = 0; day < temperatures.length; day++) {
    while (
      stack.length > 0 &&
      temperatures[day] > temperatures[stack[stack.length - 1]]
    ) {
      const earlier = stack.pop()
      wait[earlier] = day - earlier
    }
    stack.push(day)
  }

  return wait
}`

const ladderSolution = `function ladderLength(beginWord, endWord, wordList) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'
  const dict = new Set(wordList)
  if (!dict.has(endWord)) return 0
  dict.delete(beginWord)

  let frontier = [beginWord]
  let steps = 1

  while (frontier.length > 0) {
    const next = []
    for (const word of frontier) {
      const chars = [...word]
      for (let i = 0; i < chars.length; i++) {
        const saved = chars[i]
        for (const letter of alphabet) {
          chars[i] = letter
          const candidate = chars.join('')
          if (!dict.has(candidate)) continue
          if (candidate === endWord) return steps + 1
          dict.delete(candidate)
          next.push(candidate)
        }
        chars[i] = saved
      }
    }
    frontier = next
    steps += 1
  }

  return 0
}`

const existSolution = `function exist(board, word) {
  if (word.length === 0) return true
  const rows = board.length
  if (rows === 0) return false
  const cols = board[0].length

  const visit = (row, col, index) => {
    if (index === word.length) return true
    if (row < 0 || col < 0 || row >= rows || col >= cols) return false
    if (board[row][col] !== word[index]) return false

    const saved = board[row][col]
    board[row][col] = '#'
    const found =
      visit(row + 1, col, index + 1) ||
      visit(row - 1, col, index + 1) ||
      visit(row, col + 1, index + 1) ||
      visit(row, col - 1, index + 1)
    board[row][col] = saved
    return found
  }

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (visit(row, col, 0)) return true
    }
  }
  return false
}`

export const stackGraphDrills: Drill[] = [
  {
    id: 'daily-temperatures',
    title: 'Daily Temperatures',
    number: 739,
    slug: 'daily-temperatures',
    difficulty: 'Medium',
    prompt:
      'Given a list of daily temperatures, return an array where each position is how many days you wait until a warmer temperature. If no warmer day comes, that position is 0. There can be about 10^5 days.',
    strategyId: 'monotonic-stack',
    choices: ['heap', 'monotonic-stack', 'dp', 'sliding-window'],
    why: [
      [
        'For each day you need the ',
        em('next warmer'),
        ' day. Days you have not resolved yet stay on a ',
        strong('decreasing stack of indexes'),
        '. A warmer day answers every stacked day it beats, each index once.',
      ],
      [
        'A heap can find the next warmer day too, and it costs a log factor per day. With n at 10^5 the linear stack is the one that matches the cue. A window would need a fixed span. This span is "until it gets warmer," which is not a fixed length.',
      ],
    ],
    solution: temperaturesSolution,
    test: `assertEqual(dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73]), [1, 1, 4, 2, 1, 1, 0, 0], 'classic')
assertEqual(dailyTemperatures([30, 40, 50, 60]), [1, 1, 1, 0], 'rising')
assertEqual(dailyTemperatures([30, 60, 90]), [1, 1, 0], 'strict rise')
assertEqual(dailyTemperatures([30, 30]), [0, 0], 'equal is not warmer')
assertEqual(dailyTemperatures([]), [], 'empty')
assertEqual(dailyTemperatures([70]), [0], 'one day')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'For each day I want the distance to the next ',
                strong('strictly warmer'),
                ' day. If the future never gets warmer, I write 0. I return one number per day, in the same order.',
              ],
            ],
            write: 'wait[i] = days until a temperature > temperatures[i]\n0 if none',
          },
          {
            title: 'Ask about ties and size',
            say: [
              [
                'I ask whether an equal temperature counts. It should not. Warmer means greater, not greater-or-equal. I ask the length. At ',
                strong('10^5'),
                ' I do not want an O(n²) scan that, for each day, walks forward until it finds a warmer one.',
              ],
            ],
            write: 'equal does not count\nn ≤ 10^5 → O(n) or O(n log n)\nanswer length === input length',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'A rising run',
            say: [
              ['30, 40, 50, 60. Each day waits one day, and the last day waits zero. That is [1, 1, 1, 0].'],
            ],
            write: '[30, 40, 50, 60] → [1, 1, 1, 0]',
          },
          {
            title: 'Ties and a single day',
            say: [
              [
                '30 then 30 is [0, 0]. Equal is not warmer. One temperature is [0]. Empty is empty. I write those so I do not pop on a tie.',
              ],
            ],
            write: '[30, 30] → [0, 0]\n[70] → [0]\n[] → []',
          },
          {
            title: 'A dip that resolves late',
            say: [
              [
                '73, 74, 75, 71, 69, 72, 76, 73. The 71 waits for 72, two days later. The 75 waits four days, until 76. The last two days have nothing warmer after them. The answer is ',
                strong('[1, 1, 4, 2, 1, 1, 0, 0]'),
                '.',
              ],
            ],
            write: '[73, 74, 75, 71, 69, 72, 76, 73]\n→ [1, 1, 4, 2, 1, 1, 0, 0]',
          },
        ],
      },
      {
        title: 'Pick Pattern & Complexity Target',
        beats: [
          {
            title: 'Name the pattern',
            say: [
              [
                'I keep a stack of indexes whose temperatures are ',
                em('still waiting'),
                ', and I keep them in decreasing temperature order. When today is warmer than the top, today is the answer for that day, and maybe for several days under it. That is a ',
                strong('monotonic stack'),
                '.',
              ],
            ],
            write: 'Pattern: monotonic stack of indexes\ndecreasing temperatures, bottom to top',
          },
          {
            title: 'State the cost',
            say: [
              [
                'Each index is pushed once and popped once, so the whiles across the whole loop are ',
                strong('O(n) time'),
                '. The stack and the answer are ',
                strong('O(n) space'),
                '. A heap of future days would be O(n log n). The stack is tighter because the only order I need is "colder than what is already waiting."',
              ],
            ],
            write: 'Time: O(n)\nSpace: O(n)\nHeap would add a log',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'I store ',
                strong('indexes, not temperatures'),
                ', because the answer is a distance. I compare with ',
                em('strictly greater'),
                '. I check ',
                strong('stack.length before I read the top'),
                '. Days left on the stack at the end stay 0, which the array already holds.',
              ],
            ],
            write: 'pop only while stack is non-empty\n> not >=\nwait starts as zeros',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'The answer and the stack',
            say: [
              [
                'The answer starts as zeros, so a day I never pop is already correct. The stack starts empty. I will push indexes.',
              ],
            ],
            write: `const wait = Array(temperatures.length).fill(0)
const stack = []`,
          },
          {
            title: 'Resolve, then push',
            say: [
              [
                'For each day, while the stack has a colder day on top, I pop it and write ',
                strong('today minus that index'),
                '. Then I push today. The invariant: from the bottom of the stack to the top, temperatures decrease.',
              ],
            ],
            write: temperaturesSolution,
          },
          {
            title: 'Dry-run the dip',
            minutes: '3–5 min',
            say: [
              [
                '73 pushes 0. 74 is warmer, so index 0 gets 1, and 74 pushes. 75 resolves index 1 with distance 1. Stack is [2].',
              ],
              [
                '71 is colder, push. 69 is colder, push. Stack indexes are 2, 3, 4, temperatures 75, 71, 69. Then 72 pops 69 (distance 1) and pops 71 (distance 2). It does ',
                em('not'),
                ' pop 75, because 72 is not warmer than 75. Stack is [2, 5].',
              ],
              [
                '76 pops 72 with distance 1, then pops 75 with distance 4. 73 at the end is colder than 76, so it stays on the stack and its answer remains 0. That matches [1, 1, 4, 2, 1, 1, 0, 0].',
              ],
            ],
            write: `after 75: stack [2]
after 69: stack [2, 3, 4]
72 pops 4 and 3, stops at 75
76 pops 5 and 2
last 73 stays, answer 0
→ [1, 1, 4, 2, 1, 1, 0, 0]`,
          },
        ],
      },
    ],
  },
  {
    id: 'word-ladder',
    title: 'Word Ladder',
    number: 127,
    slug: 'word-ladder',
    difficulty: 'Hard',
    prompt:
      'Begin word and end word are the same length. Each step you may change one letter. Every intermediate word has to be in the given word list. Return the number of words in the shortest transformation from begin to end, counting both. If end is not reachable, return 0. The list can hold a few thousand words, and words are short, around 10 lowercase letters.',
    strategyId: 'bfs',
    choices: ['dfs', 'bfs', 'dp', 'union-find'],
    why: [
      [
        'Every edge has length 1, and you want the ',
        strong('shortest'),
        ' ladder. ',
        strong('Breadth-first search'),
        ' reaches words in order of distance. The first time you make the end word, that step count is the answer.',
      ],
      [
        'Depth-first search can find a ladder and miss a shorter one, unless you add cost tracking that turns it back into a shortest-path search. Union-find would say whether a path exists. It would not say how long the shortest one is.',
      ],
    ],
    solution: ladderSolution,
    test: `assertEqual(ladderLength('hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']), 5, 'length 5')
assertEqual(ladderLength('hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']), 0, 'missing end')
assertEqual(ladderLength('a', 'c', ['a', 'b', 'c']), 2, 'one step')
assertEqual(ladderLength('hot', 'dog', ['hot', 'dog']), 0, 'two letters differ')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'I change one letter at a time. Every word I land on, except I should confirm the begin word, has to be in the list. I need the ',
                em('number of words'),
                ' on the shortest ladder, not the number of changes. hit to cog in four changes is ',
                strong('5'),
                ' words. If I cannot reach the end, I return 0.',
              ],
            ],
            write: 'shortest word count, both ends included\n0 if unreachable\none letter changes per step',
          },
          {
            title: 'Ask the awkward cases',
            say: [
              [
                'I ask whether begin and end can be equal, whether begin is in the list, and whether the list can contain duplicates. I will assume begin and end differ, words are lowercase and the same length, and a few thousand words means I cannot try every permutation. Generating 26 neighbors per position is fine because the words are short.',
              ],
            ],
            write: 'begin !== end\nwords share one length\nlist up to a few thousand\nlowercase',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'The ladder of five',
            say: [
              [
                'hit → hot → dot → dog → cog. That is five words. hot → lot → log → cog is the same length. I write 5, not 4. People count the edges and return 4.',
              ],
            ],
            write: "hit → hot → dot → dog → cog\nanswer 5, not 4",
          },
          {
            title: 'End missing, and a one-letter jump',
            say: [
              [
                'If cog is not in the list, the answer is 0 even when every other word is there. a to c with the list a, b, c is a single change, so the ladder length is ',
                strong('2'),
                '.',
              ],
            ],
            write: "end absent → 0\n'a' → 'c' → 2",
          },
          {
            title: 'Two letters at once is illegal',
            say: [
              [
                'hot to dog differs in two places, and if those are the only words, there is no legal step. The answer is 0. A search that changes two letters would be wrong.',
              ],
            ],
            write: "['hot', 'dog'], begin hot, end dog → 0",
          },
        ],
      },
      {
        title: 'Pick Pattern & Complexity Target',
        beats: [
          {
            title: 'Name the pattern',
            say: [
              [
                'Unweighted edges, first time I reach the end wins. That is ',
                strong('BFS'),
                '. I put the begin word in the queue at distance 1, meaning the ladder already contains one word.',
              ],
            ],
            write: 'Pattern: BFS\ndistance = words in the ladder so far',
          },
          {
            title: 'State the cost',
            say: [
              [
                'Let n be the list length and L the word length. Each word tries ',
                em('L × 26'),
                ' neighbors, and building each neighbor is O(L). A word is enqueued at most once, so the time is ',
                strong('O(n · L² · 26)'),
                ', which is fine for a few thousand short words. The queue and the set are ',
                strong('O(n · L)'),
                ' space.',
              ],
              [
                'It is not a good fit for Dijkstra. The weights are all 1. Adding a heap would pay a log for no shorter path.',
              ],
            ],
            write: 'Time: O(n · L² · 26)\nSpace: O(n · L)\nweights are 1, so no heap',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'I ',
                strong('delete a word from the set when I enqueue it'),
                ', not when I pop it. If I wait, the same word gets pushed from several parents and the queue blows up. I also return ',
                em('steps + 1'),
                ' at the moment I generate the end word, because that generation is the next step.',
              ],
            ],
            write: 'mark on enqueue: dict.delete(candidate)\nmissing end → 0 before the search\nrestore the letter after the 26 tries',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'The set and the first level',
            say: [
              [
                'If the end word is not in the list, I return 0 before any search. I remove the begin word too, so a later neighbor cannot walk back into it. The frontier starts as just the begin word, and the ladder length starts at 1.',
              ],
            ],
            write: `const dict = new Set(wordList)
if (!dict.has(endWord)) return 0
dict.delete(beginWord)

let frontier = [beginWord]
let steps = 1`,
          },
          {
            title: 'One level, one letter',
            say: [
              [
                'I build the next frontier from this one. For each position I try a through z. If the candidate is the end word and it is still in the set, I return ',
                strong('steps + 1'),
                '. If it is some other listed word, I delete it and push it. Then I throw this frontier away and add one to steps.',
              ],
              [
                'I put the saved letter back before I move to the next position. Forgetting that makes every later position start from a word that was never in the list.',
              ],
            ],
            write: ladderSolution,
          },
          {
            title: 'Dry-run hit to cog',
            minutes: '3–5 min',
            say: [
              [
                'steps is 1, frontier is hit. Neighbors in the list: hot. cog is not a neighbor yet. I delete hot as I push it.',
              ],
              [
                'steps is 2, frontier is hot. I reach dot and lot. steps is 3, those reach dog and log. steps is 4, dog generates cog, cog is in the set, and I return ',
                strong('5'),
                '.',
              ],
              [
                'If I had returned steps instead of steps + 1, this trace would say 4. The ladder I just named has five words. That is the check.',
              ],
            ],
            write: `steps 1: hit → hot
steps 2: hot → dot, lot
steps 3: dot, lot → dog, log
steps 4: dog generates cog → return 5`,
          },
        ],
      },
    ],
  },
  {
    id: 'word-search',
    title: 'Word Search',
    number: 79,
    slug: 'word-search',
    difficulty: 'Medium',
    prompt:
      'A grid of letters and a word. You may start anywhere and move up, down, left, or right. You may not reuse a cell in the same path. Return whether the word appears. The grid is small, about 6 by 6, and the word is at most about 15 letters.',
    strategyId: 'dfs',
    choices: ['bfs', 'dfs', 'sliding-window', 'dp'],
    why: [
      [
        'You are searching paths, and each path has to remember which cells it already used. The call stack does that if you mark a cell, recurse, and unmark it. That is ',
        strong('depth-first search with backtracking'),
        '.',
      ],
      [
        'Breadth-first search is for the shortest path when every step costs the same and you do not need the path\'s history. Here two paths can reach the same cell with different used-sets, so the first visit is not the only visit that matters. A window would require the word to sit in a straight contiguous slice.',
      ],
    ],
    solution: existSolution,
    test: `const board = [['A','B','C','E'],['S','F','C','S'],['A','D','E','E']]
assertEqual(exist(board.map((row) => row.slice()), 'ABCCED'), true, 'ABCCED')
assertEqual(exist(board.map((row) => row.slice()), 'SEE'), true, 'SEE')
assertEqual(exist(board.map((row) => row.slice()), 'ABCB'), false, 'no reuse')
assertEqual(exist([['A']], 'A'), true, 'one cell')
assertEqual(exist([['A']], 'B'), false, 'miss')
assertEqual(exist([['A']], ''), true, 'empty word')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'I need a path through adjacent cells that spells the word. Diagonal does not count. A cell ',
                strong('cannot be reused on that path'),
                '. I return true or false, not the path.',
              ],
            ],
            write: '4 directions, no diagonals\nno reused cell on one path\ntrue or false',
          },
          {
            title: 'Ask about mutation and size',
            say: [
              [
                'I ask whether I may mark cells on the board and put the letters back. If yes, I use the board as the visited set. If no, I keep a set of coordinates. I also ask the size. A ',
                em('6×6 board and a word of length 15'),
                ' is small enough that a branching search is the intended tool. I would not offer this on a 200×200 grid.',
              ],
            ],
            write: 'may mark and restore the board\nrows, cols ≤ 6\nword length ≤ 15',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'A path that turns',
            say: [
              [
                'Row 0 is A B C E, row 1 is S F C S, row 2 is A D E E. ABCCED is A, B, C across the top, down to C, down to E, left to D. SEE is the S on the right, down to E, left to E. Both exist. I write true before I code.',
              ],
            ],
            write: `A B C E
S F C S
A D E E
ABCCED → true
SEE → true`,
          },
          {
            title: 'One cell',
            say: [
              [
                'A board of just A and the word A is true. The word B is false. An empty word is true: I have already matched it, before any move. I will ask that, and I will code the empty word as true so the base case is honest.',
              ],
            ],
            write: `[['A']] / 'A' → true
[['A']] / 'B' → false
[['A']] / '' → true`,
          },
          {
            title: 'The reuse trap',
            say: [
              [
                'ABCB looks possible if the path goes A-B-C and then back to B. That reuses B. The answer is ',
                strong('false'),
                '. This is the case that fails if I forget to mark the cell, or if I mark it and never put the letter back for a different start.',
              ],
            ],
            write: 'ABCB → false\nthe B cannot be used twice',
          },
        ],
      },
      {
        title: 'Pick Pattern & Complexity Target',
        beats: [
          {
            title: 'Name the pattern',
            say: [
              [
                strong('DFS / backtracking.'),
                ' From each cell I try to match word[0], then each neighbor matches the next character. When a branch dies I restore the cell so another path can use it.',
              ],
            ],
            write: 'Pattern: DFS + backtracking\nmark, recurse four ways, restore',
          },
          {
            title: 'State the cost, and why it is allowed',
            say: [
              [
                'From a cell I branch up to 4 ways, along a word of length L, and I try every start. A loose bound is ',
                strong('O(rows · cols · 4^L)'),
                ' time. The recursion depth is ',
                strong('O(L)'),
                ' space, plus the board I am marking in place.',
              ],
              [
                'That is exponential, and it is still the right target. The board is at most 6 by 6 and L is at most 15, and most branches die on the first mismatched letter. A polynomial guarantee is not available: a wrong turn near the end has to be undone and tried another way. On a large grid I would say this bound and stop.',
              ],
            ],
            write: 'Time: O(rows · cols · 4^L)\nSpace: O(L) recursion\nacceptable because the grid is tiny',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'I check the bounds and the letter ',
                em('before'),
                ' I index a neighbor that walked off the board. I restore the letter ',
                strong('after'),
                ' the four calls, on the way back, including when one of them already returned true. And I do not treat a later visit to the same cell as free. The mark is what makes ABCB false.',
              ],
            ],
            write: 'bounds check before board[row][col]\nmark with a character the word cannot be\nrestore on the way out',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'Immediate returns and the helper',
            say: [
              [
                'An empty word is already matched. An empty board cannot match a non-empty word. The helper takes the next index in the word. If the index is past the end, this path succeeded.',
              ],
            ],
            write: `if (word.length === 0) return true
if (board.length === 0) return false

const visit = (row, col, index) => {
  if (index === word.length) return true
  if (row < 0 || col < 0 || row >= rows || col >= cols) return false
  if (board[row][col] !== word[index]) return false
}`,
          },
          {
            title: 'Mark, branch, restore',
            say: [
              [
                'I stash the letter, write a mark the word will not equal, and try four neighbors at index + 1. I put the letter back before I return. The outer loops only choose the start.',
              ],
            ],
            write: existSolution,
          },
          {
            title: 'Dry-run ABCB',
            minutes: '3–5 min',
            say: [
              [
                'Start at A, row 0 col 0. Mark it. The next letter is B, to the right. Mark that. The next letter is C, to the right. Mark that. The letter I still need is B. The only B on the board is the one this path already marked, so the cell check fails. The other neighbors are E and the C below, and neither is B.',
              ],
              [
                'I restore C, then B, then A. Other starts do not spell A-B-C-B either. The function returns ',
                strong('false'),
                '. If the mark had been missing, the path would have stepped back onto B and returned true.',
              ],
            ],
            write: `path A(0,0) → B(0,1) → C(0,2)
next letter B, and B(0,1) is marked '#'
restore C, B, A
no other start works
return false`,
          },
        ],
      },
    ],
  },
]
