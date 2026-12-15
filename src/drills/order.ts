import { em, strong } from '../phrase.ts'
import type { Drill } from '../types.ts'

const medianSolution = `class Heap {
  constructor(before) {
    this.before = before
    this.data = []
  }

  get size() {
    return this.data.length
  }

  peek() {
    return this.data[0]
  }

  push(value) {
    this.data.push(value)
    this.rise(this.data.length - 1)
  }

  pop() {
    const top = this.data[0]
    const last = this.data.pop()
    if (this.data.length > 0) {
      this.data[0] = last
      this.sink(0)
    }
    return top
  }

  rise(index) {
    let i = index
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      if (!this.before(this.data[i], this.data[parent])) break
      ;[this.data[i], this.data[parent]] = [this.data[parent], this.data[i]]
      i = parent
    }
  }

  sink(index) {
    let i = index
    const n = this.data.length
    while (true) {
      let best = i
      const left = i * 2 + 1
      const right = left + 1
      if (left < n && this.before(this.data[left], this.data[best])) best = left
      if (right < n && this.before(this.data[right], this.data[best])) best = right
      if (best === i) break
      ;[this.data[i], this.data[best]] = [this.data[best], this.data[i]]
      i = best
    }
  }
}

class MedianFinder {
  constructor() {
    this.low = new Heap((child, parent) => child > parent)
    this.high = new Heap((child, parent) => child < parent)
  }

  addNum(num) {
    if (this.low.size === 0 || num <= this.low.peek()) this.low.push(num)
    else this.high.push(num)

    if (this.low.size > this.high.size + 1) this.high.push(this.low.pop())
    else if (this.high.size > this.low.size) this.low.push(this.high.pop())
  }

  findMedian() {
    if (this.low.size > this.high.size) return this.low.peek()
    return (this.low.peek() + this.high.peek()) / 2
  }
}`

const coinSolution = `function coinChange(coins, amount) {
  const fewest = Array(amount + 1).fill(Infinity)
  fewest[0] = 0

  for (const coin of coins) {
    for (let sum = coin; sum <= amount; sum++) {
      fewest[sum] = Math.min(fewest[sum], fewest[sum - coin] + 1)
    }
  }

  return fewest[amount] === Infinity ? -1 : fewest[amount]
}`

const redundantSolution = `function findRedundantConnection(edges) {
  const parent = []

  const find = (node) => {
    if (parent[node] === undefined) parent[node] = node
    if (parent[node] !== node) parent[node] = find(parent[node])
    return parent[node]
  }

  for (const [a, b] of edges) {
    const rootA = find(a)
    const rootB = find(b)
    if (rootA === rootB) return [a, b]
    parent[rootA] = rootB
  }

  return []
}`

const searchSolution = `function search(nums, target) {
  let left = 0
  let right = nums.length - 1

  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2)
    if (nums[mid] === target) return mid

    if (nums[left] <= nums[mid]) {
      if (nums[left] <= target && target < nums[mid]) right = mid - 1
      else left = mid + 1
    } else if (nums[mid] < target && target <= nums[right]) {
      left = mid + 1
    } else {
      right = mid - 1
    }
  }

  return -1
}`

export const orderDrills: Drill[] = [
  {
    id: 'find-median-from-data-stream',
    title: 'Find Median from Data Stream',
    number: 295,
    slug: 'find-median-from-data-stream',
    difficulty: 'Hard',
    prompt:
      'Design a structure that accepts integers one at a time, including negatives and duplicates. findMedian returns the middle value after an odd count, or the average of the two middle values after an even count. A call to findMedian happens only after at least one number. You may be asked for the median after every insertion, and the stream can grow long.',
    strategyId: 'heap',
    choices: ['binary-search', 'heap', 'dp', 'sliding-window'],
    why: [
      [
        'You repeatedly need the middle of a growing list. Two ',
        strong('heaps'),
        ' keep the smaller half and the larger half, with the middle sitting on a root. Each insert is O(log n), and the median is O(1).',
      ],
      [
        'Sorting on every query is correct and too slow if they ask after every insert. Binary search finds a rank in a sorted array. It does not keep that array sorted as numbers arrive in the middle.',
      ],
    ],
    solution: medianSolution,
    test: `const finder = new MedianFinder()
finder.addNum(1)
finder.addNum(2)
assertEqual(finder.findMedian(), 1.5, 'even')
finder.addNum(3)
assertEqual(finder.findMedian(), 2, 'odd')
const negatives = new MedianFinder()
negatives.addNum(-1)
negatives.addNum(-2)
assertEqual(negatives.findMedian(), -1.5, 'negatives')
negatives.addNum(-2)
assertEqual(negatives.findMedian(), -2, 'duplicate')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'Numbers arrive one by one. After an odd count, the median is the middle number. After an even count, it is the ',
                strong('average of the two middle numbers'),
                ', so 1 and 2 give 1.5, not 1. I need both add and findMedian, not a function over a finished array.',
              ],
            ],
            write: 'odd count → middle value\neven count → average of the two middles\nquery after every add is allowed',
          },
          {
            title: 'Ask what the language gives you',
            say: [
              [
                'I ask whether negatives and duplicates show up, and whether findMedian can be called on an empty stream. I will assume it cannot. I also say out loud that ',
                em('JavaScript has no heap'),
                '. I will write a binary heap. If they offer a priority queue, I use it and keep the same invariant.',
              ],
            ],
            write: 'negatives and duplicates allowed\nno query on empty\nI build the heap myself',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'Even, then odd',
            say: [
              [
                'Add 1, add 2. The two middles are 1 and 2, so the median is ',
                strong('1.5'),
                '. Add 3. The middle of 1, 2, 3 is ',
                strong('2'),
                '.',
              ],
            ],
            write: 'add 1, add 2 → 1.5\nadd 3 → 2',
          },
          {
            title: 'Negatives',
            say: [
              [
                'Add -1, then -2. Sorted order is -2, -1. The average is ',
                strong('-1.5'),
                '. A bug that assumes the newest number is larger will put -2 on the wrong side.',
              ],
            ],
            write: 'add -1, add -2 → -1.5',
          },
          {
            title: 'A duplicate in the middle',
            say: [
              [
                'From -2, -1, add another -2. Sorted order is -2, -2, -1. The median is ',
                strong('-2'),
                '. Both copies have to be able to live in the smaller half.',
              ],
            ],
            write: 'then add -2 → -2',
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
                strong('Two heaps.'),
                ' low is a max-heap of the smaller half. high is a min-heap of the larger half. Their sizes differ by at most one, and low is the bigger half when the count is odd. The median is low\'s root, or the average of the two roots.',
              ],
            ],
            write: 'Pattern: heap\nlow = max-heap, smaller half\nhigh = min-heap, larger half\nlow.size === high.size or low.size === high.size + 1',
          },
          {
            title: 'State the cost',
            say: [
              [
                'Each add pushes and maybe moves one value across, so ',
                strong('O(log n) per add'),
                '. findMedian only reads a root, so ',
                strong('O(1)'),
                '. The heaps store every number, ',
                strong('O(n) space'),
                '.',
              ],
              [
                'Sorting at query time is O(n log n) per query, or you pay O(n) to insert into a sorted list. The heaps are tighter because only the boundary between the halves has to be in order. A heap is not a fully sorted array, and I do not need one.',
              ],
            ],
            write: 'add: O(log n)\nfindMedian: O(1)\nspace: O(n)',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'I rebalance ',
                em('after every insert'),
                ', and I never pop an empty heap. The order of the two size checks matters: if low is more than one ahead, I move its root to high. If high gets ahead at all, I move its root to low, so the odd middle stays on low. I also compare with ',
                strong('<='),
                ' when I choose a side, so a duplicate of the current middle joins the smaller half.',
              ],
            ],
            write: 'do not pop empty\nlow may be one larger, never smaller\nduplicate of the middle goes to low',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'A heap with the order I pass in',
            say: [
              [
                'I write one heap. ',
                strong('before(child, parent)'),
                ' means the child should sit above the parent. For the max-heap that is child > parent. For the min-heap it is child < parent. rise and sink are the usual swaps. pop on one element just returns it and leaves the array empty.',
              ],
            ],
            write: `low  = max-heap of the smaller half
high = min-heap of the larger half
before(child, parent) is true when child should sit above parent
max-heap: child > parent
min-heap: child < parent`,
          },
          {
            title: 'Keep the halves honest',
            say: [
              [
                'On add, if the number is less than or equal to low\'s root, it belongs to the smaller half. Otherwise it belongs to the larger half. Then I fix the sizes. On findMedian, a larger low means the root of low is the middle. Equal sizes mean I average the two roots.',
              ],
            ],
            write: medianSolution,
          },
          {
            title: 'Dry-run 1, then 2, then 3',
            minutes: '3–5 min',
            say: [
              [
                'Add 1. low is empty, so 1 goes to low. Sizes 1 and 0. Median would be 1.',
              ],
              [
                'Add 2. 2 is greater than low\'s root, so it goes to high. Sizes 1 and 1. Neither rebalance runs. Median is ',
                strong('(1 + 2) / 2 = 1.5'),
                '.',
              ],
              [
                'Add 3. It goes to high. high now has two values and low has one, so I move high\'s root, which is 2, over to low. low is a max-heap of 1 and 2, root 2. high is 3. Median is ',
                strong('2'),
                '. If I had averaged here, the even-count rule would have leaked into the odd count.',
              ],
            ],
            write: `add 1 → low [1], high []
add 2 → low [1], high [2] → 1.5
add 3 → high would be [2, 3]
move 2 to low → low root 2, high root 3 → 2`,
          },
        ],
      },
    ],
  },
  {
    id: 'coin-change',
    title: 'Coin Change',
    number: 322,
    slug: 'coin-change',
    difficulty: 'Medium',
    prompt:
      'You have coin denominations and an amount. You may use each denomination any number of times. Return the fewest coins that sum to the amount. If it cannot be made, return -1. Amount 0 takes 0 coins. Amount can be up to about 10^4, and there are only a handful of denominations.',
    strategyId: 'dp',
    choices: ['heap', 'hash-map', 'two-pointers', 'dp'],
    why: [
      [
        'The fewest coins for an amount is 1 plus the fewest coins for amount minus some coin, and those smaller amounts repeat. That is ',
        strong('dynamic programming'),
        ' over the amount.',
      ],
      [
        'A heap would order coins by size. Taking the biggest coin first is greedy, and greedy fails when a slightly smaller coin avoids a pile of ones. Two pointers do not apply. There is no sorted pair to close.',
      ],
    ],
    solution: coinSolution,
    test: `assertEqual(coinChange([1, 2, 5], 11), 3, '11')
assertEqual(coinChange([1, 3, 4], 6), 2, 'beats greedy')
assertEqual(coinChange([2], 3), -1, 'impossible')
assertEqual(coinChange([1], 0), 0, 'zero')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'I need the ',
                strong('fewest'),
                ' coins that add up to the amount. I can reuse a denomination. If no combination works, I return -1. Zero amount is already done, so it costs 0 coins.',
              ],
            ],
            write: 'fewest coins, unlimited reuse\n-1 if impossible\n0 amount → 0',
          },
          {
            title: 'Ask the sizes',
            say: [
              [
                'I ask how large the amount is and how many coin types there are. Amount around ',
                strong('10^4'),
                ' and a dozen coins means an amount-by-coin table is about 10^5 updates, which is comfortable. If the amount were 10^12, this table would not fit, and I would say that before writing it.',
              ],
            ],
            write: 'amount ≤ 10^4\ncoins are positive\nreuse allowed\norder of coins does not matter',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'A normal amount',
            say: [
              ['Coins 1, 2, and 5, amount 11. Five plus five plus one is three coins. I write 3. Two fives beat a pile of ones.'],
            ],
            write: 'coins [1, 2, 5], amount 11 → 3',
          },
          {
            title: 'Zero and impossible',
            say: [
              [
                'Amount 0 returns ',
                strong('0'),
                ', even if the only coin is 1. Coin 2 and amount 3 cannot be made. I return ',
                strong('-1'),
                ', not infinity and not 0.',
              ],
            ],
            write: 'amount 0 → 0\ncoins [2], amount 3 → -1',
          },
          {
            title: 'Greedy picks the wrong coin',
            say: [
              [
                'Coins 1, 3, and 4, amount 6. The greedy grab takes 4, then two 1s, which is ',
                em('three'),
                ' coins. Two 3s are ',
                strong('two'),
                ' coins. I write 2, and I will not sort the coins and take the largest that fits.',
              ],
            ],
            write: 'coins [1, 3, 4], amount 6 → 2\ngreedy 4+1+1 is worse',
          },
        ],
      },
      {
        title: 'Pick Pattern & Complexity Target',
        beats: [
          {
            title: 'Name the state',
            say: [
              [
                'Let fewest[sum] be the fewest coins that make that sum. fewest[0] is 0. Every other sum starts unreachable. A coin extends a sum I can already make. That is ',
                strong('dynamic programming'),
                '. The same sum is asked by many larger sums, so I store it instead of recomputing it.',
              ],
            ],
            write: 'Pattern: DP\nfewest[sum] = fewest coins to make sum\nfewest[0] = 0',
          },
          {
            title: 'State the cost',
            say: [
              [
                'I fill an array of length amount + 1, and for each coin I walk the sums from that coin up to the amount. Time is ',
                strong('O(amount · coins)'),
                '. Space is ',
                strong('O(amount)'),
                '.',
              ],
              [
                'It is not O(amount) by itself, because each sum can be reached by every coin, and skipping a coin is how the greedy answer goes wrong. With these constraints the product stays small. A recursion that tries every coin from every sum, without a table, repeats the same sum exponentially.',
              ],
            ],
            write: 'Time: O(amount · coin count)\nSpace: O(amount)\nrecursion without a table repeats sums',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'I initialize with ',
                em('Infinity'),
                ', not zero. Zero would look like "already solved." I only start the inner loop at ',
                strong('sum = coin'),
                ', so sum - coin never goes negative. And I return -1 when the amount is still Infinity. Amount 0 never enters the coin loops and stays 0.',
              ],
            ],
            write: 'Infinity means unreachable\ninner loop starts at the coin\ntranslate Infinity to -1 only at the return',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'The table',
            say: [
              [
                'One array, amount + 1 slots, filled with Infinity, then slot 0 set to 0. I say the invariant: fewest[sum] is the best count I have found so far, or Infinity if I have not reached it.',
              ],
            ],
            write: `const fewest = Array(amount + 1).fill(Infinity)
fewest[0] = 0`,
          },
          {
            title: 'Each coin extends the sums it can reach',
            say: [
              [
                'Coins on the outside, sums on the inside, walking upward. That order is what allows reuse: the same coin can extend a sum I just built with that coin. Walking downward would use each coin once.',
              ],
              [
                'fewest[sum] becomes the min of what it already is and fewest[sum - coin] + 1. If the smaller sum is Infinity, adding one still loses to any real count.',
              ],
            ],
            write: coinSolution,
          },
          {
            title: 'Dry-run amount 6 with coins 1, 3, 4',
            minutes: '3–5 min',
            say: [
              [
                'After the 1-coin, fewest is 0,1,2,3,4,5,6. Every sum is that many ones.',
              ],
              [
                'The 3-coin updates sum 3 to min(3, 0+1) = 1. Sum 6 becomes min(6, fewest[3] + 1). fewest[3] is already 1, so sum 6 becomes ',
                strong('2'),
                '. That is the two 3s.',
              ],
              [
                'The 4-coin sets sum 4 to 1. Sum 6 looks at fewest[2] + 1, which is 3, and 3 is worse than 2, so it stays ',
                strong('2'),
                '. The greedy path never gets a chance to overwrite the better one. I return 2, not Infinity, so not -1.',
              ],
            ],
            write: `after 1s: [0, 1, 2, 3, 4, 5, 6]
after 3s: sum 3 = 1, sum 6 = 2
after 4s: sum 4 = 1, sum 6 stays 2
return 2`,
          },
        ],
      },
    ],
  },
  {
    id: 'redundant-connection',
    title: 'Redundant Connection',
    number: 684,
    slug: 'redundant-connection',
    difficulty: 'Medium',
    prompt:
      'A tree of n nodes, labeled 1 through n, gained one extra undirected edge. The input is the list of edges, n of them, in the order they were added. Return the edge that can be removed so the graph is a tree again. If more than one edge would do, return the one that appears last in the input.',
    strategyId: 'union-find',
    choices: ['topological-sort', 'bfs', 'heap', 'union-find'],
    why: [
      [
        'This is an ',
        em('undirected'),
        ' graph that should be a tree, plus one extra edge. As the edges arrive, ',
        strong('union-find'),
        ' tells you the first time two nodes are already connected. That edge is the one that closes a cycle, and because you scan in input order, it is the latest such edge.',
      ],
      [
        'Topological sort is for directed prerequisites. A breadth-first search can explore a component, and it does not, by itself, name the latest input edge that closed the cycle. A heap has nothing to order.',
      ],
    ],
    solution: redundantSolution,
    test: `assertEqual(findRedundantConnection([[1, 2], [1, 3], [2, 3]]), [2, 3], 'triangle')
assertEqual(findRedundantConnection([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]), [1, 4], 'later edge')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'I start from a tree, so n nodes and n - 1 edges, and someone added one extra undirected edge. The list has ',
                strong('n edges'),
                '. I return the edge which, if removed, leaves a tree. If several edges lie on the cycle, I return the one ',
                em('latest in the input'),
                '.',
              ],
            ],
            write: 'undirected, nodes 1..n\nn edges, one extra\nreturn the latest edge that closes a cycle',
          },
          {
            title: 'Ask what is guaranteed',
            say: [
              [
                'I ask whether the graph is connected aside from that cycle, whether edges are unique, and whether a self-loop can appear. I will assume one extra edge, no self-loops, and nodes labeled from 1. The problem promises an answer, so if my loop finishes with nothing I have a bug, and I still return an empty pair rather than undefined.',
              ],
            ],
            write: 'nodes labeled 1..n\nno self-loops\nexactly one answer in the input order',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'A triangle',
            say: [
              [
                'Edges [1,2], [1,3], [2,3]. The third edge connects two nodes that are already linked through 1. I return ',
                strong('[2, 3]'),
                '.',
              ],
            ],
            write: '[[1, 2], [1, 3], [2, 3]] → [2, 3]',
          },
          {
            title: 'The extra edge is not the last line',
            say: [
              [
                '[1,2], [2,3], [3,4], [1,4], [1,5]. The edge [1,4] closes the cycle. [1,5] comes later and only adds a leaf. I must return ',
                strong('[1, 4]'),
                ', not the last row of the input.',
              ],
            ],
            write: '[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]] → [1, 4]',
          },
          {
            title: 'A single edge would not be this problem',
            say: [
              [
                'I say the smallest real case out loud: three nodes, three edges, the triangle above. Two nodes and one edge would be a tree and would not be in the input. I am not coding a special case for n under 3.',
              ],
            ],
            write: 'smallest input is a 3-cycle\ndo not special-case n < 3',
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
                strong('Union-find.'),
                ' Each node starts as its own parent. For each edge I find both roots. The same root means this edge is redundant, and I return it immediately. Different roots means I link them.',
              ],
              [
                'A depth-first search can also mark a cycle. Union-find matches the input order without rebuilding the graph, and the edge I am holding is exactly the one I would return.',
              ],
            ],
            write: 'Pattern: union-find\nsame root → this edge is the answer\ndifferent roots → link them',
          },
          {
            title: 'State the cost',
            say: [
              [
                'With path compression, each find is nearly constant. Over n edges the whole scan is ',
                strong('nearly O(n)'),
                '. The parent array is ',
                strong('O(n) space'),
                '.',
              ],
              [
                'Re-walking the graph from scratch after every edge would be O(n) per edge, O(n²) total. n is the number of nodes and there are n edges, so that quadratic pass is the one to avoid once n is large. Compression is what keeps find from walking a long chain every time.',
              ],
            ],
            write: 'Time: nearly O(n) with path compression\nSpace: O(n)\nre-searching after each edge is O(n²)',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'Nodes are ',
                em('1-indexed'),
                '. I will not allocate parent as a dense array of zeros and then treat 0 as a real parent of an unseen node. I initialize a node the first time I see it. I compress on find: after the recursive find, parent[node] becomes the root, so the next lookup is short.',
              ],
            ],
            write: 'labels start at 1\ninit parent on first sight\ncompress: parent[node] = find(parent[node])',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'Find, with compression',
            say: [
              [
                'find sets a missing parent to itself, then follows the chain and points the node at the root on the way out. I say that sentence as I write it, so I do not leave a chain of parents that makes the next edge slow and, worse, easy to get wrong when I compare roots.',
              ],
            ],
            write: `const find = (node) => {
  if (parent[node] === undefined) parent[node] = node
  if (parent[node] !== node) parent[node] = find(parent[node])
  return parent[node]
}`,
          },
          {
            title: 'The first edge that does not merge',
            say: [
              [
                'I walk the edges in order. Equal roots: return that pair, unchanged, so the order inside the pair matches the input. Unequal roots: point one root at the other. I do not keep scanning after I return.',
              ],
            ],
            write: redundantSolution,
          },
          {
            title: 'Dry-run the leaf after the cycle',
            minutes: '3–5 min',
            say: [
              [
                '[1,2] links 1 and 2. [2,3] links that root to 3. [3,4] links 4 onto the same component. Now the component is 1-2-3-4.',
              ],
              [
                '[1,4] finds the same root for 1 and 4. I return ',
                strong('[1, 4]'),
                ' immediately. I never look at [1,5]. If I returned the last edge in the file, I would hand back [1,5], and removing that leaf would leave the cycle.',
              ],
            ],
            write: `[1, 2] merge
[2, 3] merge
[3, 4] merge
[1, 4] same root → return [1, 4]
[1, 5] is not read`,
          },
        ],
      },
    ],
  },
  {
    id: 'search-in-rotated-sorted-array',
    title: 'Search in Rotated Sorted Array',
    number: 33,
    slug: 'search-in-rotated-sorted-array',
    difficulty: 'Medium',
    prompt:
      'An array of distinct integers was sorted ascending, then rotated some number of steps. For example, [0,1,2,4,5,6,7] might become [4,5,6,7,0,1,2]. Return the index of a target, or -1 if it is absent. n can be up to about 10^4, and you want better than a linear scan.',
    strategyId: 'binary-search',
    choices: ['two-pointers', 'binary-search', 'hash-map', 'heap'],
    why: [
      [
        'One half of any range is still sorted, because the values are distinct and there is a single rotation. You compare the target to that sorted half and throw the other half away. That is ',
        strong('binary search'),
        ', not a walk from both ends.',
      ],
      [
        'Two pointers fit a pair or a partition with a monotone sum. Here you want one index, and moving the left end inward by one does not discard half the array. A hash map would find the value in linear time and linear space, which misses the log target.',
      ],
    ],
    solution: searchSolution,
    test: `assertEqual(search([4, 5, 6, 7, 0, 1, 2], 0), 4, 'rotated hit')
assertEqual(search([4, 5, 6, 7, 0, 1, 2], 3), -1, 'missing')
assertEqual(search([1], 0), -1, 'single miss')
assertEqual(search([1], 1), 0, 'single hit')
assertEqual(search([1, 3], 3), 1, 'not rotated')
assertEqual(search([3, 1], 1), 1, 'two-element rotation')
assertEqual(search([], 1), -1, 'empty')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'The array was sorted, then cut and swapped as a block. Values are ',
                strong('distinct'),
                '. I return the index of the target, or -1. I do not return the value.',
              ],
            ],
            write: 'rotated sorted, distinct values\nreturn index or -1',
          },
          {
            title: 'Ask about duplicates and the empty array',
            say: [
              [
                'I ask whether duplicates are allowed. If they are, a run of equal values can hide which half is sorted, and the log guarantee breaks. This problem says distinct, so I can trust the half. I also ask for empty input. I return -1. n around 10^4 still wants ',
                strong('O(log n)'),
                ', even though a linear scan would pass a loose time limit. I will aim at the log.',
              ],
            ],
            write: 'distinct → one half is sorted\nempty → -1\naim at O(log n), O(1) space',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'A normal rotation',
            say: [
              [
                '[4, 5, 6, 7, 0, 1, 2], target 0. The 0 sits at index ',
                strong('4'),
                '. Target 3 is not there. I write -1 next to it so a wrong half does not get a free pass.',
              ],
            ],
            write: '[4, 5, 6, 7, 0, 1, 2]\n0 → 4\n3 → -1',
          },
          {
            title: 'One element, and not rotated',
            say: [
              [
                'A single 1 against target 1 is index 0. Against 0 it is -1. [1, 3] is sorted and not really rotated. Target 3 is index 1. The same loop has to work when the cut is at the start.',
              ],
            ],
            write: '[1], target 1 → 0\n[1], target 0 → -1\n[1, 3], target 3 → 1\n[] → -1',
          },
          {
            title: 'Two elements, cut in the middle',
            say: [
              [
                '[3, 1], target 1. The midpoint lands on 3. The right half is the sorted piece that holds 1. I write index ',
                strong('1'),
                '. This is the case that infinite-loops if I set left = mid.',
              ],
            ],
            write: '[3, 1], target 1 → 1\nmid can equal left, so left must become mid + 1',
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
                strong('Binary search'),
                ' on an inclusive range. At each mid I check which side is sorted by comparing nums[left] with nums[mid]. The ',
                em('<='),
                ' matters when mid equals left, which is a one-element sorted side. If the target sits inside that sorted side, I keep it. Otherwise I keep the other side.',
              ],
            ],
            write: 'Pattern: binary search\nnums[left] <= nums[mid] means the left side is sorted\ninclusive range, left <= right',
          },
          {
            title: 'State the cost',
            say: [
              [
                strong('O(log n) time, O(1) space.'),
                ' The range halves. I store three indexes.',
              ],
              [
                'A linear scan is O(n) and uses no extra memory either. It is looser than the bound this shape allows. A map of value to index is O(n) time and O(n) space to answer one lookup. Nothing beats the log here in the comparison model, because each probe has two possible answers and you may need to distinguish n indexes.',
              ],
            ],
            write: 'Time: O(log n)\nSpace: O(1)\nlinear scan is correct and looser',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'The midpoint is ',
                strong('left + floor((right - left) / 2)'),
                '. I never write left = mid in this loop. When the target is not in the sorted half I set left = mid + 1 or right = mid - 1, so the range shrinks even when the array has two items. I also use an inclusive right, so the loop condition is ',
                em('left <= right'),
                '. An empty array never enters the loop.',
              ],
            ],
            write: 'mid = left + floor((right - left) / 2)\nleft = mid + 1, never left = mid\nwhile left <= right',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'The inclusive range',
            say: [
              [
                'left starts at 0, right at n - 1. I say "inclusive" as I write the while condition, so I do not mix it with the half-open form where right starts at n and the loop is left < right.',
              ],
            ],
            write: `let left = 0
let right = nums.length - 1
while (left <= right) {
  const mid = left + Math.floor((right - left) / 2)
}`,
          },
          {
            title: 'Keep the half that could hold the target',
            say: [
              [
                'Equal to nums[mid], return mid. If the left side is sorted and the target lies in it, move right to mid - 1. Otherwise the target is in the right side, and left becomes mid + 1. The branch for a sorted right side is the mirror.',
              ],
            ],
            write: searchSolution,
          },
          {
            title: 'Dry-run [3, 1] looking for 1',
            minutes: '3–5 min',
            say: [
              [
                'left 0, right 1. mid is 0 + floor(1/2) = 0. nums[0] is 3, not 1. nums[left] <= nums[mid] is 3 <= 3, so the left side is the sorted one. Target 1 is not inside [3, 3). left becomes ',
                strong('1'),
                '.',
              ],
              [
                'left and right are both 1. mid is 1. nums[1] is 1. I return ',
                strong('1'),
                '. If the assignment had been left = mid, left would have stayed 0 and this loop would not end.',
              ],
            ],
            write: `[3, 1], target 1
mid 0, value 3, left side looks sorted, target is not in it
left = 1
mid 1, value 1, return 1`,
          },
        ],
      },
    ],
  },
]
