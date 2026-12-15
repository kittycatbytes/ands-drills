import { em, strong } from '../phrase.ts'
import type { Drill } from '../types.ts'

const groupSolution = `function groupAnagrams(words) {
  const groups = new Map()
  for (const word of words) {
    const key = countKey(word)
    const group = groups.get(key)
    if (group) group.push(word)
    else groups.set(key, [word])
  }
  return [...groups.values()]
}

function countKey(word) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'
  const counts = Array.from({ length: alphabet.length }, () => 0)
  for (const letter of word) {
    counts[alphabet.indexOf(letter)] += 1
  }
  return counts.join('#')
}`

const trapSolution = `function trap(height) {
  let left = 0
  let right = height.length - 1
  let leftMax = 0
  let rightMax = 0
  let water = 0

  while (left < right) {
    if (height[left] <= height[right]) {
      if (height[left] >= leftMax) leftMax = height[left]
      else water += leftMax - height[left]
      left += 1
    } else if (height[right] >= rightMax) {
      rightMax = height[right]
      right -= 1
    } else {
      water += rightMax - height[right]
      right -= 1
    }
  }

  return water
}`

const windowSolution = `function minWindow(s, t) {
  if (t.length === 0 || t.length > s.length) return ''

  const need = new Map()
  for (const letter of t) need.set(letter, (need.get(letter) ?? 0) + 1)
  let missing = need.size
  let bestStart = 0
  let bestLength = Infinity
  let left = 0

  for (let right = 0; right < s.length; right++) {
    const added = s[right]
    if (need.has(added)) {
      need.set(added, need.get(added) - 1)
      if (need.get(added) === 0) missing -= 1
    }

    while (missing === 0 && left <= right) {
      const length = right - left + 1
      if (length < bestLength) {
        bestStart = left
        bestLength = length
      }
      const removed = s[left]
      if (need.has(removed)) {
        if (need.get(removed) === 0) missing += 1
        need.set(removed, need.get(removed) + 1)
      }
      left += 1
    }
  }

  if (bestLength === Infinity) return ''
  return s.slice(bestStart, bestStart + bestLength)
}`

export const lookupDrills: Drill[] = [
  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    number: 49,
    slug: 'group-anagrams',
    difficulty: 'Medium',
    prompt:
      'You get a list of words made of lowercase English letters. Group the words that use the same letters the same number of times. Order of the groups, and order inside a group, does not matter. Up to about 10^4 words, each up to 100 letters.',
    strategyId: 'hash-map',
    choices: ['two-pointers', 'hash-map', 'heap', 'sliding-window'],
    why: [
      [
        'The cue is grouping by a signature. A ',
        strong('hash map'),
        ' from that signature to the list of words is the structure. Sorting each word also makes a signature, and it costs an extra log factor on the word length. Counting the 26 letters is the linear one.',
      ],
      [
        'Two pointers and a sliding window need a range you can shrink. A heap would order values you do not need ordered. The words in a group are not required to sit next to each other in the input.',
      ],
    ],
    solution: groupSolution,
    test: `const norm = (groups) => groups.map((group) => group.slice().sort()).sort((a, b) => a.join('').localeCompare(b.join('')))
assertEqual(
  norm(groupAnagrams(['eat', 'tea', 'tan', 'ate', 'nat', 'bat'])),
  norm([['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]),
  'classic groups',
)
assertEqual(norm(groupAnagrams([''])), norm([['']]), 'one empty')
assertEqual(norm(groupAnagrams([])), [], 'no words')
const crowded = groupAnagrams(['aaaaaaaaaaab', 'abbbbbbbbbbb', 'baaaaaaaaaaa'])
assertEqual(crowded.length, 2, 'separator keeps 11,1 distinct from 1,11')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'I need to bucket words that are anagrams of each other. Same letters, ',
                strong('same counts'),
                ', any order. The buckets can come back in any order.',
              ],
            ],
            write: 'Group words that share the same letter counts.\nGroup order does not matter.',
          },
          {
            title: 'Ask the constraints',
            say: [
              [
                'I would ask whether the letters are only lowercase English, how many words, and how long a word can be. I would also ask whether the empty string can show up, and whether I may mutate the list.',
              ],
              [
                'If they say lowercase, n around ',
                strong('10^4'),
                ', and words up to ',
                strong('100'),
                ' letters, I can count with one slot per letter of the alphabet. I will write that alphabet out. I will not sort the letters unless they would rather see the shorter version.',
              ],
            ],
            write: 'lowercase a-z\nn ≤ 10^4, word length ≤ 100\nempty string is its own group\ndo not mutate the words',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'A normal case',
            say: [
              [
                'eat, tea, and ate land together. tan and nat land together. bat is alone. I write the groups before I think about the key.',
              ],
            ],
            write: `['eat', 'tea', 'tan', 'ate', 'nat', 'bat']
→ [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]`,
          },
          {
            title: 'Empty input',
            say: [
              [
                'No words means no groups. One empty string is a group of one, because the empty count matches only another empty word. Two empty strings share a group.',
              ],
            ],
            write: `[] → []
[''] → [['']]
['', ''] → [['', '']]`,
          },
          {
            title: 'Counts that look alike as text',
            say: [
              [
                'Eleven a\'s and one b is not one a and eleven b\'s. If I glue the counts together with no separator, ',
                em('11 then 1'),
                ' and ',
                em('1 then 11'),
                ' both become the digits 111. I want a case that would collide, and I want those two words in different groups.',
              ],
            ],
            write: `['aaaaaaaaaaab', 'abbbbbbbbbbb', 'baaaaaaaaaaa']
→ one group of the two 11-a words, one group of the 11-b word`,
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
                'This is a ',
                strong('hash map'),
                '. The key is the letter count. The value is the list of words with that count. I never scan the groups to find a match.',
              ],
            ],
            write: 'Pattern: hash map\nkey = 26 letter counts\nvalue = words',
          },
          {
            title: 'State the cost',
            say: [
              [
                'Each word is ',
                em('k'),
                ' letters. Counting it is O(k). Over n words that is ',
                strong('O(n · k) time'),
                '. The map stores every character of every word, so the space is ',
                strong('O(n · k)'),
                ' as well, and the output is that big anyway.',
              ],
              [
                'Sorting each word would be O(n · k log k). With k at 100 that still passes, and the count is the tighter one. It is not O(n). You have to read the letters.',
              ],
            ],
            write: 'Time: O(n · k)\nSpace: O(n · k)\nSort-each-word is O(n · k log k), looser',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'I will join the 26 counts with a separator. ',
                strong('Without one, different counts can share a key.'),
                ' The slot for a letter is ',
                em('where it sits in the alphabet I write down'),
                '. A capital, a digit, or a space is not in that string, so its count would miss the array. That is the whole reason I ask.',
              ],
            ],
            write: "key = counts.join('#')\nonly after they confirm lowercase",
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'The signature helper',
            say: [
              [
                'I pull the key into a helper so the loop reads as grouping. I write the alphabet on the board and give each letter a zero. The slot is ',
                em('indexOf'),
                ' in that string, which I can see, not a number I have to remember. Then I join the counts with ',
                strong('#'),
                '.',
              ],
            ],
            write: `function countKey(word) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'
  const counts = Array.from({ length: alphabet.length }, () => 0)
  for (const letter of word) {
    counts[alphabet.indexOf(letter)] += 1
  }
  return counts.join('#')
}`,
          },
          {
            title: 'Group in one pass',
            say: [
              [
                'One map. If the key is already there, I push the word onto that array. If not, I start a new array. I do not sort the words and I do not sort the groups.',
              ],
            ],
            write: groupSolution,
          },
          {
            title: 'Dry-run the collision case',
            minutes: '3–5 min',
            say: [
              [
                'Take aaaaaaaaaaaab. The a slot becomes 11, the b slot becomes 1, the key starts ',
                strong('11#1'),
                '. The map has one group.',
              ],
              [
                'abbbbbbbbbbb makes ',
                strong('1#11'),
                '. That key is missing, so it starts a second group. It must not join the first. baaaaaaaaaaa hits 11#1 again and gets pushed onto the first group.',
              ],
              [
                'The return is the map\'s values. Two groups. If those keys had been equal, this dry run would have caught it.',
              ],
            ],
            write: `aaaaaaaaaaab → 11#1 → group 1
abbbbbbbbbbb → 1#11 → group 2
baaaaaaaaaaa → 11#1 → push onto group 1
return two groups`,
          },
        ],
      },
    ],
  },
  {
    id: 'trapping-rain-water',
    title: 'Trapping Rain Water',
    number: 42,
    slug: 'trapping-rain-water',
    difficulty: 'Hard',
    prompt:
      'Each number is the height of a bar of width 1. Compute how much water the bars can trap after rain. Water on a bar is limited by the shorter of the tallest bars to its left and right, minus the bar itself. Aim for one pass and constant extra space. Heights are non-negative, and n can be up to about 10^4.',
    strategyId: 'two-pointers',
    choices: ['monotonic-stack', 'two-pointers', 'dp', 'sliding-window'],
    why: [
      [
        'A ',
        strong('monotonic stack'),
        ' can compute the water between a bar and the next taller bar, in linear time and linear space. The target here is ',
        strong('constant extra space'),
        ', and the height bound is monotone as you move inward, so ',
        strong('two pointers'),
        ' can decide the water at the shorter end.',
      ],
      [
        'A sliding window wants a contiguous range that stays valid. The water at one index depends on the max on each side, not on a window you shrink when a sum breaks.',
      ],
    ],
    solution: trapSolution,
    test: `assertEqual(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), 6, 'classic')
assertEqual(trap([4, 2, 0, 3, 2, 5]), 9, 'second classic')
assertEqual(trap([5, 4, 3, 2]), 0, 'descending')
assertEqual(trap([2, 0, 2]), 2, 'one pocket')
assertEqual(trap([]), 0, 'empty')
assertEqual(trap([4]), 0, 'single')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'I have bar heights. Water sits in the gaps. At each index the water is the ',
                em('minimum of the highest bar on the left and the highest bar on the right'),
                ', minus this bar\'s height, and never below zero. I add that up.',
              ],
            ],
            write: 'water[i] = min(maxLeft, maxRight) - height[i], if positive\nreturn the sum',
          },
          {
            title: 'Ask what they want bounded',
            say: [
              [
                'I ask whether heights can be negative or zero, whether n is closer to 10^4 or 10^6, and whether they want ',
                strong('O(1) extra space'),
                ' or whether an O(n) prefix of maxes is fine. I also ask if the ends can hold water. They cannot. There is no wall outside the array.',
              ],
            ],
            write: 'heights ≥ 0\nn ≤ 10^4\nO(n) time, O(1) extra space\nends hold 0',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'A pocket',
            say: [
              [
                'Heights 2, 0, 2. The middle sees 2 on both sides, so it holds 2. The ends hold nothing. Total 2.',
              ],
            ],
            write: '[2, 0, 2] → 2',
          },
          {
            title: 'Nothing to hold',
            say: [
              [
                'Empty is 0. One bar is 0. A strictly descending run is 0, because every bar\'s right side never gets taller than what is already to its left in a way that forms a bowl. I will check a descending run in the dry run so a pointer bug shows up as phantom water.',
              ],
            ],
            write: '[] → 0\n[4] → 0\n[5, 4, 3, 2] → 0',
          },
          {
            title: 'The usual picture',
            say: [
              [
                '0,1,0,2,1,0,1,3,2,1,2,1 traps ',
                strong('6'),
                '. I want that number written down before I code, plus 4,2,0,3,2,5 which traps ',
                strong('9'),
                '. The second one is the one I will trace, because the right side starts taller and the left side does the filling.',
              ],
            ],
            write: '[0,1,0,2,1,0,1,3,2,1,2,1] → 6\n[4,2,0,3,2,5] → 9',
          },
        ],
      },
      {
        title: 'Pick Pattern & Complexity Target',
        beats: [
          {
            title: 'Why the pointers move',
            say: [
              [
                'If the bar on the left is shorter than or equal to the bar on the right, the water at the left is limited by ',
                strong('leftMax'),
                '. A taller bar somewhere in the middle cannot raise that limit, because the right side is already at least as tall as the left. So I can answer the left index and move inward.',
              ],
              [
                'That is ',
                strong('two pointers'),
                ', not a stack. The stack is the linear-space cousin. I am choosing the constant-space one on purpose.',
              ],
            ],
            write: 'Pattern: two pointers\nanswer the shorter end, then move it',
          },
          {
            title: 'State the cost',
            say: [
              [
                strong('O(n) time, O(1) extra space.'),
                ' Each pointer moves at most n times. I keep four numbers: the two indexes and the two running maxes.',
              ],
              [
                'It cannot be faster than O(n) in the worst case, because a dip in the middle changes the total and you have to see every bar. The prefix-max arrays are the version that uses O(n) space. Dropping them is the point of the inward scan.',
              ],
            ],
            write: 'Time: O(n)\nExtra space: O(1)\nPrefix arrays would be O(n) space',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'I only add water when the current bar is ',
                em('strictly below'),
                ' the max on its side. If it is taller, that bar becomes the new max and holds zero. Equal heights are safe to take on the left: both ends share the same limit, so either pointer may move.',
              ],
            ],
            write: 'if height >= sideMax: update the max\nelse: add sideMax - height\nloop while left < right',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'The four numbers',
            say: [
              [
                'I name the running walls ',
                strong('leftMax'),
                ' and ',
                strong('rightMax'),
                ' before the loop, so the invariant is on the screen. They start at 0. Heights are non-negative, so the first bar on a side just raises the max.',
              ],
            ],
            write: `let left = 0
let right = height.length - 1
let leftMax = 0
let rightMax = 0
let water = 0`,
          },
          {
            title: 'Answer the shorter side',
            say: [
              [
                'While the pointers have not met, I compare the bars they point at. The smaller one is the side I can resolve. I update that side\'s max or I add the difference, then I move ',
                em('only that pointer'),
                '.',
              ],
            ],
            write: trapSolution,
          },
          {
            title: 'Dry-run 4, 2, 0, 3, 2, 5',
            minutes: '3–5 min',
            say: [
              [
                'left is 4, right is 5. 4 is smaller, leftMax becomes 4, left moves to the 2. No water yet.',
              ],
              [
                '2 is still below 5, and 2 is below leftMax, so I add ',
                strong('2'),
                '. Next bar is 0, I add ',
                strong('4'),
                '. Next is 3, I add ',
                strong('1'),
                '. Next is 2, I add ',
                strong('2'),
                '. Water is 9. left meets right on the final 5 and I stop. The 5 never needs a value. It is an end.',
              ],
              [
                'I do the descending run in my head the same way. The right pointer walks left, rightMax only climbs, and the water stays 0. If I had added water on the way up the max, this case would fail.',
              ],
            ],
            write: `[4, 2, 0, 3, 2, 5]
add 2, then 4, then 1, then 2
water = 9
[5, 4, 3, 2] adds nothing`,
          },
        ],
      },
    ],
  },
  {
    id: 'minimum-window-substring',
    title: 'Minimum Window Substring',
    number: 76,
    slug: 'minimum-window-substring',
    difficulty: 'Hard',
    prompt:
      'Given a string s and a string t, return the shortest contiguous piece of s that still contains every character of t, including duplicates. If several pieces share that shortest length, any one of them is fine. If none exists, return the empty string. s and t are made of English letters, and s can be up to about 10^5 characters.',
    strategyId: 'sliding-window',
    choices: ['hash-map', 'sliding-window', 'two-pointers', 'dp'],
    why: [
      [
        'The map is real, and it counts what t still needs. The thing that moves is a ',
        strong('contiguous window'),
        ': grow on the right until the window covers t, then shrink on the left while it still covers t. That is a ',
        strong('sliding window'),
        '.',
      ],
      [
        'Two pointers on a sorted pair throw away an end that cannot win. Here both ends move only to the right, and the window has to stay a cover of t. Dynamic programming would store subproblems you can answer in one pass.',
      ],
    ],
    solution: windowSolution,
    test: `assertEqual(minWindow('ADOBECODEBANC', 'ABC'), 'BANC', 'classic')
assertEqual(minWindow('a', 'a'), 'a', 'single')
assertEqual(minWindow('a', 'aa'), '', 'not enough')
assertEqual(minWindow('bba', 'ab'), 'ba', 'shrink')
assertEqual(minWindow('aa', 'aa'), 'aa', 'duplicates in t')
assertEqual(minWindow('', 'a'), '', 'empty s')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'I need the ',
                strong('shortest contiguous slice'),
                ' of s that covers every character in t, with duplicates. ab in t means two a\'s if t is aab. If nothing covers t, I return an empty string.',
              ],
            ],
            write: 'shortest slice of s that covers t\ncounts, not just the set of letters\n"" if impossible',
          },
          {
            title: 'Ask the bounds and the tie',
            say: [
              [
                'I ask the length of s, whether letters are only English, whether t can be empty, and what to do when two windows share the minimum length. I will assume any shortest window is acceptable, t is non-empty unless they say otherwise, and s can be ',
                strong('10^5'),
                ', so anything quadratic is out.',
              ],
            ],
            write: 's length ≤ 10^5 → need O(n)\nEnglish letters\nany minimum window is ok\nt non-empty',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'The cover that shrinks',
            say: [
              [
                's is ADOBECODEBANC and t is ABC. The first cover is ADOBEC. Later, BANC is shorter. I write ',
                strong('BANC'),
                ' as the expected answer before I touch the loop.',
              ],
            ],
            write: "s = ADOBECODEBANC, t = ABC → 'BANC'",
          },
          {
            title: 'Too small to cover',
            say: [
              [
                's is a and t is a. The answer is a. s is a and t is aa. One a cannot cover two. The answer is empty. An empty s with a non-empty t is empty.',
              ],
            ],
            write: `'a' / 'a' → 'a'
'a' / 'aa' → ''
'' / 'a' → ''`,
          },
          {
            title: 'Duplicates, and a shrink that stays valid',
            say: [
              [
                't is aa and s is aa. I need both a\'s. The answer is the whole string. Then bba against ab. The window bba covers ab, and after I drop the first b it ',
                em('still'),
                ' covers ab. The answer is ba, not bba. That shrink is the case I will dry-run.',
              ],
            ],
            write: `'aa' / 'aa' → 'aa'
'bba' / 'ab' → 'ba'`,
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
                strong('Sliding window.'),
                ' Right advances one character at a time. When the window covers t, left advances while the cover holds, and I record the shortest length I see. The map is the cover\'s counter, not the pattern itself.',
              ],
            ],
            write: 'Pattern: sliding window\nmap = how many of each letter t still needs\nmissing = how many distinct letters are still short',
          },
          {
            title: 'State the cost',
            say: [
              [
                'Each index moves left at most once and right at most once, so this is ',
                strong('O(n) time'),
                '. The map holds the distinct letters of t, so the extra space is ',
                strong('O(1)'),
                ' for a fixed alphabet, or O(distinct letters in t) if I say it that way.',
              ],
              [
                'It is not O(n²). Checking every slice would rescan, and n at 10^5 will not allow that. It is also not faster than O(n), because a letter at the end of s can be the one that completes the only cover.',
              ],
            ],
            write: 'Time: O(n)\nExtra space: O(alphabet)\nn = 10^5 rules out checking every slice',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'I track ',
                em('missing kinds'),
                ', and I only change that count when a letter\'s need hits ',
                strong('exactly zero'),
                ' or comes back up from zero. Extra copies drive the count negative. They do not make the window "more covered," and dropping them must not increment missing until the count returns to zero.',
              ],
            ],
            write: 'decrement missing only when need goes 1 → 0\nincrement missing only when need goes 0 → 1\nextras sit at a negative count',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'What t still needs',
            say: [
              [
                'If t is longer than s, I return empty immediately. Otherwise I count t. ',
                strong('missing'),
                ' starts as the number of distinct letters, not the length of t. aa is one distinct letter with a count of 2.',
              ],
            ],
            write: `if (t.length === 0 || t.length > s.length) return ''

const need = new Map()
for (const letter of t) need.set(letter, (need.get(letter) ?? 0) + 1)
let missing = need.size
let bestStart = 0
let bestLength = Infinity
let left = 0`,
          },
          {
            title: 'Grow, then shrink while it still covers',
            say: [
              [
                'I add s[right]. If that letter is in t, I reduce what I still need. When a count hits zero, one kind is satisfied.',
              ],
              [
                'Then, while missing is zero, this window is a cover. I keep it if it is shorter. I drop s[left], and if that drop breaks a count that was exactly zero, missing goes back to one and the while stops.',
              ],
            ],
            write: windowSolution,
          },
          {
            title: 'Dry-run bba against ab',
            minutes: '3–5 min',
            say: [
              [
                'need is a:1, b:1, missing is 2. The first b sets b to 0 and missing to 1. The second b sets b to -1. missing stays 1. I have an extra b, and I still need an a.',
              ],
              [
                'The a sets a to 0 and missing to 0. The window is bba, length 3. I record it. I drop the first b. Its count goes from -1 to 0, so missing ',
                em('stays 0'),
                '. The window ba has length 2. I record that. I drop the second b. Its count goes from 0 to 1, missing becomes 1, and the shrink stops.',
              ],
              [
                'bestLength is 2, bestStart points at ba. That is the answer. If I had incremented missing on the extra b, I would have kept bba.',
              ],
            ],
            write: `b → missing 1 (b at 0)
b → b at -1, missing still 1
a → missing 0, record 'bba'
drop first b → b at 0, still covered, record 'ba'
drop second b → missing 1, stop
return 'ba'`,
          },
        ],
      },
    ],
  },
]
