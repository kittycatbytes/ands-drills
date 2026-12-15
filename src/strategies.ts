import type { Strategy, StrategyId } from './types.ts'

export const originalStrategyIds: StrategyId[] = [
  'hash-map',
  'two-pointers',
  'sliding-window',
  'monotonic-stack',
  'bfs',
  'dfs',
  'heap',
  'dp',
  'union-find',
]

export const strategies: Strategy[] = [
  {
    id: 'hash-map',
    label: 'Hash Map / Hash Set',
    added: false,
    cue: 'Two-sum style pairing, a frequency count, a seen-or-unseen lookup, or grouping items that share a signature, including anagrams.',
    why: 'A map turns a repeated scan into an average O(1) lookup. You pay memory so the second time you meet a value, you already know where its partner is, or which group it belongs to.',
    tradeoff: 'Average O(1) lookups assume a decent hash. The map holds the keys you might see again, so space grows with the number of distinct keys, not with a constant.',
    sample: `function twoSum(nums, target) {
  const seen = new Map()
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i]
    if (seen.has(need)) return [seen.get(need), i]
    seen.set(nums[i], i)
  }
  return []
}`,
    sampleNote:
      'Record the index when you pass a number. The partner, if it exists, is already in the map, so you never scan backward.',
    sampleTest: `assertEqual(twoSum([2, 7, 11, 15], 9), [0, 1], 'two sum')
assertEqual(twoSum([3, 3], 6), [0, 1], 'duplicate values')
assertEqual(twoSum([1], 2), [], 'no pair')`,
  },
  {
    id: 'two-pointers',
    label: 'Two Pointers',
    added: false,
    cue: 'A sorted array or string, or a pair or inward partition with a monotone property: moving one side only makes the value larger or only smaller.',
    why: 'Each step throws away a region that cannot contain the answer. You shrink the search from both ends and you do not allocate a second structure to remember the past.',
    tradeoff: 'This needs a direction you can trust. If moving the left pointer could help and hurt at the same time, you cannot discard that side, and the pattern does not apply.',
    sample: `function pairWithSum(nums, target) {
  let left = 0
  let right = nums.length - 1
  while (left < right) {
    const sum = nums[left] + nums[right]
    if (sum === target) return [left, right]
    if (sum < target) left += 1
    else right -= 1
  }
  return []
}`,
    sampleNote:
      'The array is sorted ascending. A sum that is too small can only be fixed by moving left. A sum that is too large can only be fixed by moving right.',
    sampleTest: `assertEqual(pairWithSum([1, 2, 4, 7, 11], 13), [1, 4], 'pair')
assertEqual(pairWithSum([1, 2, 3], 10), [], 'none')`,
  },
  {
    id: 'sliding-window',
    label: 'Sliding Window',
    added: false,
    cue: 'A contiguous subarray or substring, usually the longest, the shortest, or the one that stays valid under a budget such as "at most K".',
    why: 'The window is the valid range. The right edge grows it, the left edge repairs it, and each index enters and leaves at most once, so the scan is linear.',
    tradeoff: 'The property has to be contiguous and repairable by shrinking. A subsequence that can skip elements is a different problem.',
    sample: `function longestUnique(text) {
  const last = new Map()
  let left = 0
  let best = 0
  for (let right = 0; right < text.length; right++) {
    const letter = text[right]
    if (last.has(letter) && last.get(letter) >= left) left = last.get(letter) + 1
    last.set(letter, right)
    best = Math.max(best, right - left + 1)
  }
  return best
}`,
    sampleNote:
      'The map stores the previous index of each letter. When a repeat falls inside the window, the left edge jumps past it.',
    sampleTest: `assertEqual(longestUnique('abcabcbb'), 3, 'abc')
assertEqual(longestUnique('bbbbb'), 1, 'one letter')
assertEqual(longestUnique(''), 0, 'empty')`,
  },
  {
    id: 'monotonic-stack',
    label: 'Monotonic Stack / Stack',
    added: false,
    cue: 'Next greater or next smaller, a range that stays sorted until a boundary arrives, or nesting such as parentheses.',
    why: 'Items you cannot resolve yet sit on the stack. When a boundary arrives, you answer every stacked item it finishes, each of them once.',
    tradeoff: 'The stack holds unresolved indexes, so the extra space is O(n) in the worst case, a descending run that never finds its answer until the end.',
    sample: `function nextGreater(nums) {
  const answer = Array(nums.length).fill(-1)
  const stack = []
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[i] > nums[stack[stack.length - 1]]) {
      answer[stack.pop()] = nums[i]
    }
    stack.push(i)
  }
  return answer
}`,
    sampleNote:
      'The stack keeps indexes of a decreasing run. A taller value is the next greater for every index it pops.',
    sampleTest: `assertEqual(nextGreater([2, 1, 2, 4, 3]), [4, 2, 4, -1, -1], 'next greater')
assertEqual(nextGreater([]), [], 'empty')`,
  },
  {
    id: 'bfs',
    label: 'BFS + Queue',
    added: false,
    cue: 'Shortest path in an unweighted graph or grid, or any question that wants the first time you reach a node, level by level.',
    why: 'A queue explores every node at distance d before any node at distance d + 1. The first time you reach the target, that distance is shortest.',
    tradeoff: 'The queue and the visited set are O(n). A weighted edge breaks the "first arrival is shortest" claim. That needs Dijkstra or another cost-aware search.',
    sample: `function shortestPath(n, edges, start, goal) {
  const next = Array.from({ length: n }, () => [])
  for (const [a, b] of edges) {
    next[a].push(b)
    next[b].push(a)
  }
  const seen = new Set([start])
  const queue = [[start, 0]]
  let head = 0
  while (head < queue.length) {
    const [node, dist] = queue[head]
    head += 1
    if (node === goal) return dist
    for (const neighbor of next[node]) {
      if (seen.has(neighbor)) continue
      seen.add(neighbor)
      queue.push([neighbor, dist + 1])
    }
  }
  return -1
}`,
    sampleNote:
      'Mark a node when you enqueue it, not when you dequeue it. Otherwise the same node can sit in the queue many times.',
    sampleTest: `assertEqual(shortestPath(4, [[0, 1], [1, 2], [0, 3], [3, 2]], 0, 2), 2, 'two hops')
assertEqual(shortestPath(2, [], 0, 1), -1, 'disconnected')`,
  },
  {
    id: 'dfs',
    label: 'DFS + Recursion / Backtracking',
    added: false,
    cue: 'Exhaustive paths, combinations, permutations, or a tree or grid where the call stack should remember the choices so far.',
    why: 'Each call holds one choice. Returning undoes it. You prune a branch the moment it is illegal, instead of building a structure that stores every path at once.',
    tradeoff: 'The time is the size of the search tree, often exponential. Recursion depth is the length of one path. Use it when the constraint is small, often n ≤ 15 or 20, or when pruning kills most branches.',
    sample: `function subsets(nums) {
  const result = []
  const path = []
  const walk = (start) => {
    result.push(path.slice())
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i])
      walk(i + 1)
      path.pop()
    }
  }
  walk(0)
  return result
}`,
    sampleNote:
      'push before the call, pop after it. The copy you save is a snapshot. The path array itself is reused.',
    sampleTest: `assertEqual(subsets([1, 2]).map((row) => row.join(',')).sort(), ['', '1', '1,2', '2'], 'subsets')`,
  },
  {
    id: 'heap',
    label: 'Heap (Priority Queue)',
    added: false,
    cue: 'Top K, a streaming median, or any loop that repeatedly needs the current minimum or maximum.',
    why: 'A heap keeps the best element at the root. Insert and remove are O(log k) for a heap of size k, which beats sorting the whole input every time you ask.',
    tradeoff: 'JavaScript has no heap in the standard library. You write a binary heap, or you say you are using a priority queue and implement the few operations you need. A heap is not sorted. Only the root is in order.',
    sample: `class MinHeap {
  constructor() { this.data = [] }
  get size() { return this.data.length }
  peek() { return this.data[0] }
  push(value) {
    this.data.push(value)
    let i = this.data.length - 1
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      if (this.data[parent] <= this.data[i]) break
      ;[this.data[parent], this.data[i]] = [this.data[i], this.data[parent]]
      i = parent
    }
  }
  pop() {
    const top = this.data[0]
    const last = this.data.pop()
    if (this.data.length) {
      this.data[0] = last
      let i = 0
      while (true) {
        let best = i
        const left = i * 2 + 1
        const right = left + 1
        if (left < this.data.length && this.data[left] < this.data[best]) best = left
        if (right < this.data.length && this.data[right] < this.data[best]) best = right
        if (best === i) break
        ;[this.data[i], this.data[best]] = [this.data[best], this.data[i]]
        i = best
      }
    }
    return top
  }
}

function kthLargest(nums, k) {
  const heap = new MinHeap()
  for (const num of nums) {
    heap.push(num)
    if (heap.size > k) heap.pop()
  }
  return heap.peek()
}`,
    sampleNote:
      'Keep a min-heap of the k largest values seen so far. The root is the smallest of those k, which is the kth largest overall.',
    sampleTest: `assertEqual(kthLargest([3, 2, 1, 5, 6, 4], 2), 5, 'kth')
assertEqual(kthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4), 4, 'duplicates')`,
  },
  {
    id: 'dp',
    label: 'Dynamic Programming',
    added: false,
    cue: 'Overlapping subproblems plus optimal substructure, or a count of the ways to build a result from smaller results.',
    why: 'The same state would be solved over and over in a recursion tree. A table stores that answer. Each state is computed once from states you already know.',
    tradeoff: 'You need a state you can order, so when you fill a cell its dependencies are already filled. The time is the number of states times the work to combine them. If that product is above about 10^7 or 10^8, say so before you code it.',
    sample: `function coinChange(coins, amount) {
  const fewest = Array(amount + 1).fill(Infinity)
  fewest[0] = 0
  for (const coin of coins) {
    for (let sum = coin; sum <= amount; sum++) {
      fewest[sum] = Math.min(fewest[sum], fewest[sum - coin] + 1)
    }
  }
  return fewest[amount] === Infinity ? -1 : fewest[amount]
}`,
    sampleNote:
      'fewest[sum] is the fewest coins that make that sum. A coin extends every sum you can already make. Infinity means you have not reached it.',
    sampleTest: `assertEqual(coinChange([1, 3, 4], 6), 2, 'not greedy')
assertEqual(coinChange([2], 3), -1, 'impossible')
assertEqual(coinChange([1], 0), 0, 'zero amount')`,
  },
  {
    id: 'union-find',
    label: 'Union-Find (Disjoint Set)',
    added: false,
    cue: 'Disjoint groups, dynamic connectivity, or cycle detection on an undirected graph as edges arrive.',
    why: 'Each node starts in its own set. Union merges two sets. Find tells you whether two nodes are already connected. With path compression and union by rank, both are nearly O(1).',
    tradeoff: 'This is for undirected connectivity. A directed edge, or a need for the actual path, is the wrong shape. A directed cycle is topological sort or a colored search, not this.',
    sample: `function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i)
  const rank = Array(n).fill(0)
  const find = (x) => {
    if (parent[x] !== x) parent[x] = find(parent[x])
    return parent[x]
  }
  let components = n
  for (const [a, b] of edges) {
    const pa = find(a)
    const pb = find(b)
    if (pa === pb) continue
    if (rank[pa] < rank[pb]) parent[pa] = pb
    else if (rank[pa] > rank[pb]) parent[pb] = pa
    else {
      parent[pb] = pa
      rank[pa] += 1
    }
    components -= 1
  }
  return components
}`,
    sampleNote:
      'An edge whose ends already share a parent does not merge anything. Every successful merge reduces the component count by one.',
    sampleTest: `assertEqual(countComponents(5, [[0, 1], [1, 2], [3, 4]]), 2, 'two components')
assertEqual(countComponents(3, [[0, 1], [1, 0]]), 2, 'duplicate edge')`,
  },
  {
    id: 'binary-search',
    label: 'Binary Search',
    added: true,
    cue: 'A sorted range, or a yes-no predicate that flips once, including a rotated sorted array where one of the two halves is still sorted.',
    why: 'You keep an inclusive range and discard half of it on every check. The answer is an index or a boundary, not a pair you walk in from the ends.',
    tradeoff: 'The predicate has to be monotone. If both halves can hide the target and you cannot tell which half is ordered, you cannot cut. Also the range must shrink on every iteration, or the loop never ends.',
    sample: `function lowerBound(nums, target) {
  let left = 0
  let right = nums.length
  while (left < right) {
    const mid = left + Math.floor((right - left) / 2)
    if (nums[mid] < target) left = mid + 1
    else right = mid
  }
  return left
}`,
    sampleNote:
      'right starts one past the end. The loop uses left < right, and the midpoint step is left = mid + 1 or right = mid, never left = mid in a loop that does not otherwise move.',
    sampleTest: `assertEqual(lowerBound([1, 2, 2, 4], 2), 1, 'first two')
assertEqual(lowerBound([1, 2, 4], 3), 2, 'gap')
assertEqual(lowerBound([1, 2, 4], 0), 0, 'before')
assertEqual(lowerBound([], 1), 0, 'empty')`,
  },
  {
    id: 'intervals',
    label: 'Interval Sweep',
    added: true,
    cue: 'Ranges with a start and an end. Merge overlaps, insert a range, or sweep a line of events from left to right.',
    why: 'Sort by the start. After that, only the interval you just finished can overlap the next one, so one forward pass merges the whole set.',
    tradeoff: 'The sort is the cost, O(n log n). A linear pass after that cannot beat the sort. If the ranges arrive already sorted, the merge itself is O(n).',
    sample: `function mergeIntervals(intervals) {
  if (intervals.length === 0) return []
  const sorted = intervals.map((interval) => interval.slice()).sort((a, b) => a[0] - b[0])
  const merged = [sorted[0]]
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1]
    const [start, end] = sorted[i]
    if (start <= last[1]) last[1] = Math.max(last[1], end)
    else merged.push([start, end])
  }
  return merged
}`,
    sampleNote:
      'Touching ends overlap when both ends are inclusive, so start <= last end merges them. A contained interval must not shrink the end you already have.',
    sampleTest: `assertEqual(mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]]), [[1, 6], [8, 10], [15, 18]], 'merge')
assertEqual(mergeIntervals([[1, 4], [4, 5]]), [[1, 5]], 'touching')
assertEqual(mergeIntervals([[1, 10], [2, 3]]), [[1, 10]], 'contained')
assertEqual(mergeIntervals([]), [], 'empty')`,
  },
  {
    id: 'topological-sort',
    label: 'Topological Sort',
    added: true,
    cue: 'Prerequisites, a course order, or "is there a cycle?" on a directed graph. You need an order where every edge points forward.',
    why: 'A node is ready when every incoming edge has been satisfied. Kahn\'s algorithm puts those nodes in a queue. If you can take every node, the graph has no cycle.',
    tradeoff: 'The queue makes this look like breadth-first search. It is not a shortest path. The queue holds nodes with indegree zero, not the next distance layer. A colored depth-first search is the other way to write the same check.',
    sample: `function canFinish(numCourses, prerequisites) {
  const indegree = Array(numCourses).fill(0)
  const next = Array.from({ length: numCourses }, () => [])
  for (const [course, prior] of prerequisites) {
    next[prior].push(course)
    indegree[course] += 1
  }
  const queue = []
  for (let course = 0; course < numCourses; course++) {
    if (indegree[course] === 0) queue.push(course)
  }
  let head = 0
  let taken = 0
  while (head < queue.length) {
    const course = queue[head]
    head += 1
    taken += 1
    for (const after of next[course]) {
      indegree[after] -= 1
      if (indegree[after] === 0) queue.push(after)
    }
  }
  return taken === numCourses
}`,
    sampleNote:
      'Build the adjacency lists with a factory, not fill([]), or every course would share one array. An index into the queue keeps dequeue at O(1). shift() on an array is linear.',
    sampleTest: `assertEqual(canFinish(2, [[1, 0]]), true, 'one edge')
assertEqual(canFinish(2, [[1, 0], [0, 1]]), false, 'cycle')
assertEqual(canFinish(1, [[0, 0]]), false, 'self loop')`,
  },
  {
    id: 'linked-hash',
    label: 'Hash Map + Linked List',
    added: true,
    cue: 'O(1) get and update where order matters: the most recent item, the oldest item, or an eviction policy such as least recently used.',
    why: 'The map finds a node by key. The list keeps recency, with the newest node next to a sentinel head and the oldest node next to a sentinel tail. Moving a node is a few pointer writes.',
    tradeoff: 'A hash map alone finds the key and does not know which key is oldest, unless the language map remembers insertion order. JavaScript Map does. Delete-and-set is an LRU in JavaScript. The list is the structure you build when you want that order visible, and when the map does not provide it.',
    sample: `class Node {
  constructor(key, value) {
    this.key = key
    this.value = value
    this.prev = null
    this.next = null
  }
}

class LRUCache {
  constructor(capacity) {
    this.capacity = capacity
    this.map = new Map()
    this.head = new Node(0, 0)
    this.tail = new Node(0, 0)
    this.head.next = this.tail
    this.tail.prev = this.head
  }

  remove(node) {
    node.prev.next = node.next
    node.next.prev = node.prev
  }

  insert(node) {
    node.next = this.head.next
    node.prev = this.head
    this.head.next.prev = node
    this.head.next = node
  }

  get(key) {
    const node = this.map.get(key)
    if (!node) return -1
    this.remove(node)
    this.insert(node)
    return node.value
  }

  put(key, value) {
    const existing = this.map.get(key)
    if (existing) {
      existing.value = value
      this.remove(existing)
      this.insert(existing)
      return
    }
    const node = new Node(key, value)
    this.map.set(key, node)
    this.insert(node)
    if (this.map.size > this.capacity) {
      const oldest = this.tail.prev
      this.remove(oldest)
      this.map.delete(oldest.key)
    }
  }
}`,
    sampleNote:
      'head.next is the newest real node. tail.prev is the oldest. Sentinels mean you never unlink the ends themselves.',
    sampleTest: `const cache = new LRUCache(2)
cache.put(1, 1)
cache.put(2, 2)
assertEqual(cache.get(1), 1, 'touch 1')
cache.put(3, 3)
assertEqual(cache.get(2), -1, 'evicted 2')
cache.put(4, 4)
assertEqual(cache.get(1), -1, 'evicted 1')
assertEqual(cache.get(3), 3, 'kept 3')
assertEqual(cache.get(4), 4, 'kept 4')`,
  },
]

export const strategiesById: Record<StrategyId, Strategy> = Object.fromEntries(
  strategies.map((strategy) => [strategy.id, strategy]),
) as Record<StrategyId, Strategy>

export const loopSteps = [
  {
    title: 'Restate and clarify',
    minutes: '1–2 min',
    text: 'Say the problem back in your own words. Ask about input size, allowed values, duplicates, empty inputs, whether you may mutate the input, and the exact tie-break or return format.',
  },
  {
    title: 'Trace small and tricky examples',
    minutes: '2 min',
    text: 'Walk a normal case, a minimal case (empty or one element), and a tricky case (duplicates, unsorted input, negatives, a cycle). Write the expected output before you write code.',
  },
  {
    title: 'Pick a pattern and a complexity target',
    minutes: '2 min',
    text: 'Treat the cue as a hypothesis. Name the data structure and the time and space you are aiming at. Check that the constraints allow it.',
  },
  {
    title: 'Write clean, modular code',
    minutes: '15–20 min',
    text: 'Narrate the invariant as you write. Use names and helpers that say what they guard. Keep immediate returns, the structures you keep, and the loop in separate stretches of the function.',
  },
  {
    title: 'Dry-run and stress the edges',
    minutes: '3–5 min',
    text: 'Trace the code you actually wrote on an example that forces a state change or a boundary. Do this line by line. Reading the code and calling it done is the step people skip.',
  },
]

export const boundaries = [
  {
    title: 'Empty and degenerate inputs',
    text: 'null, an empty array, string, tree, or graph, a single element, every element identical, and input that is already sorted or sorted backward. Decide the return value out loud before the loop.',
    sample: `if (nums.length === 0) return []
if (nums.length === 1) return nums[0]`,
  },
  {
    title: 'Index and pointer bounds',
    text: 'left < right versus left <= right changes whether the last cell is checked. i + 1 < n versus i < n - 1 is the same idea. Read the length before you index, and short-circuit before a child or a neighbor access.',
    sample: `while (left <= right) {
  const mid = left + Math.floor((right - left) / 2)
  if (nums[mid] < target) left = mid + 1
  else right = mid - 1
}`,
  },
  {
    title: 'Division, null, and empty structures',
    text: 'Do not divide or modulo by zero. Do not read a child of a null node. Do not pop a stack, queue, or heap that is empty. Check the size, then pop.',
    sample: `if (stack.length === 0) break
const top = stack.pop()
if (node !== null && node.left !== null) visit(node.left)`,
  },
  {
    title: 'Loops that must move',
    text: 'A binary search that sets left = mid, when mid can equal left, never finishes. The range has to shrink. In JavaScript the midpoint formula is still worth writing as left + floor((right - left) / 2), so the step is obvious and the habit survives in languages where left + right can overflow.',
    sample: `const mid = left + Math.floor((right - left) / 2)
if (ok(mid)) right = mid
else left = mid + 1`,
  },
  {
    title: 'Graphs and recursion',
    text: 'Mark a graph node when you enqueue or recurse into it, not when you finish it, or the same neighbor gets scheduled many times. A visited set that starts empty still has to handle a graph with more than one component. Watch self-loops, cycles, and a recursion depth that follows a long path.',
    sample: `if (seen.has(neighbor)) continue
seen.add(neighbor)
queue.push(neighbor)`,
  },
]

export const constraintNote =
  'If n can be 10^5 or 10^6, an O(n²) scan will usually time out. Aim for O(n) or O(n log n). If n is tiny, about 15 or 20, exponential backtracking or a bitmask is often the intended tool. Cues are hypotheses. Confirm the constraint allows the tradeoff before you commit.'
