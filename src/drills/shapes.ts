import { em, strong } from '../phrase.ts'
import type { Drill } from '../types.ts'

const mergeSolution = `function merge(intervals) {
  if (intervals.length === 0) return []

  const sorted = intervals.map((interval) => interval.slice()).sort((a, b) => a[0] - b[0])
  const merged = [sorted[0]]

  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1]
    const start = sorted[i][0]
    const end = sorted[i][1]
    if (start <= last[1]) last[1] = Math.max(last[1], end)
    else merged.push([start, end])
  }

  return merged
}`

const courseSolution = `function canFinish(numCourses, prerequisites) {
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
}`

const lruSolution = `class Node {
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
}`

export const shapeDrills: Drill[] = [
  {
    id: 'merge-intervals',
    title: 'Merge Intervals',
    number: 56,
    slug: 'merge-intervals',
    difficulty: 'Medium',
    prompt:
      'You get intervals as [start, end] pairs, ends inclusive. Merge every pair that overlaps or touches, and return the merged intervals sorted by start. The input is not sorted. There can be about 10^4 intervals, and the numbers can be negative.',
    strategyId: 'intervals',
    choices: ['two-pointers', 'intervals', 'heap', 'dp'],
    why: [
      [
        'After you sort by start, only the interval you just kept can overlap the next one. One forward pass merges them. That is an ',
        strong('interval sweep'),
        ', and it is not one of the nine cues.',
      ],
      [
        'Two pointers would walk inward from both ends of a sorted array of values. Here the items are ranges, and the right end of the array is not a partner you compare against the left. A heap would help if you were streaming by end time. A full sort already gives you the order you need.',
      ],
    ],
    solution: mergeSolution,
    test: `assertEqual(merge([[1, 3], [2, 6], [8, 10], [15, 18]]), [[1, 6], [8, 10], [15, 18]], 'overlaps')
assertEqual(merge([[1, 4], [4, 5]]), [[1, 5]], 'touching')
assertEqual(merge([[1, 10], [2, 3]]), [[1, 10]], 'contained')
assertEqual(merge([[4, 5], [1, 4]]), [[1, 5]], 'unsorted')
assertEqual(merge([]), [], 'empty')
assertEqual(merge([[1, 4]]), [[1, 4]], 'single')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'Each interval includes both ends. If the next start is less than or equal to the current end, they are one interval, and the end is the ',
                strong('later'),
                ' of the two ends. I return the merged list ordered by start.',
              ],
            ],
            write: 'inclusive ends, so touching merges\noutput sorted by start\na range inside another range does not shrink the end',
          },
          {
            title: 'Ask about order and mutation',
            say: [
              [
                'I ask whether the input is sorted, whether I may sort it in place, and whether starts can exceed ends. I will assume each interval is well formed, numbers can be negative, and I will ',
                em('copy before I sort'),
                ' unless they say I may mutate. n around 10^4 means an O(n log n) sort is the expected cost.',
              ],
            ],
            write: 'input is not sorted\ncopy, then sort\nn ≤ 10^4\nnegatives allowed',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'Overlaps and a gap',
            say: [
              [
                '[1,3] and [2,6] become [1,6]. [8,10] stays. [15,18] stays. I write three intervals, not one.',
              ],
            ],
            write: '[[1, 3], [2, 6], [8, 10], [15, 18]]\n→ [[1, 6], [8, 10], [15, 18]]',
          },
          {
            title: 'Empty, one interval, touching',
            say: [
              [
                'Empty returns empty. One interval returns a copy of that interval. [1,4] and [4,5] touch at 4, and inclusive ends mean they become ',
                strong('[1, 5]'),
                '. If I had used start < end, I would have left them split.',
              ],
            ],
            write: '[] → []\n[[1, 4]] → [[1, 4]]\n[[1, 4], [4, 5]] → [[1, 5]]',
          },
          {
            title: 'Contained, and unsorted',
            say: [
              [
                '[1,10] then [2,3]. The merge end stays ',
                strong('10'),
                '. Taking the new end blindly would shrink it to 3. And [4,5] before [1,4] has to sort first, or a single forward pass on the raw input misses the overlap.',
              ],
            ],
            write: '[[1, 10], [2, 3]] → [[1, 10]]\n[[4, 5], [1, 4]] → [[1, 5]]',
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
                'This is an ',
                strong('interval sweep'),
                '. Sort by start. Walk forward. Compare each interval only with the last one I have already merged. The nine cues do not name this. Two pointers is the lookalike, and it is the wrong shape.',
              ],
            ],
            write: 'Pattern: interval sweep\nsort by start, then one forward merge\nnot two pointers',
          },
          {
            title: 'State the cost',
            say: [
              [
                'The sort is ',
                strong('O(n log n)'),
                '. The merge is O(n). Together that is O(n log n) time. The output can be n intervals, and the copy I sort is another n, so space is ',
                strong('O(n)'),
                ' beyond the input if I do not sort in place.',
              ],
              [
                'It cannot be O(n) in the comparison model while the input is unsorted, because the merged order is a sorted order and sorting has that lower bound. If they handed me intervals already sorted by start, the merge alone would be O(n), and I would say that.',
              ],
            ],
            write: 'Time: O(n log n), dominated by the sort\nSpace: O(n) for the copy and the output\nalready-sorted input would be O(n)',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'The new end is ',
                strong('max(last end, this end)'),
                ', not this end. The compare is ',
                em('start <= last end'),
                '. And I sort a copy of the pairs, so I do not reorder the caller\'s array or alias their inner arrays.',
              ],
            ],
            write: 'slice each pair before sorting\nstart <= last[1]\nlast[1] = max(last[1], end)',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'Empty, then sort a copy',
            say: [
              [
                'No intervals, return an empty array. Otherwise I copy each pair and sort by the start. The first sorted interval is the start of the merged list. There is nothing to compare it with yet.',
              ],
            ],
            write: `if (intervals.length === 0) return []
const sorted = intervals.map((interval) => interval.slice()).sort((a, b) => a[0] - b[0])
const merged = [sorted[0]]`,
          },
          {
            title: 'Extend the last interval, or start a new one',
            say: [
              [
                'For each later interval, if its start is inside or on the edge of the last merged interval, I stretch that end. Otherwise I push a new pair. I never look further back than ',
                strong('merged[merged.length - 1]'),
                '.',
              ],
            ],
            write: mergeSolution,
          },
          {
            title: 'Dry-run the contained interval',
            minutes: '3–5 min',
            say: [
              [
                'Input [1,10], [2,3]. The sort leaves them in that order. merged starts as [1,10].',
              ],
              [
                'start 2 is <= 10, so I set the end to max(10, 3), which is ',
                strong('10'),
                '. If I had written last[1] = end, the result would be [1, 3] and the dry run would catch it.',
              ],
              [
                'I also picture [1,4] and [4,5] on the same line. start 4 <= 4, end becomes 5. Touching merged. That is the other comparison I care about.',
              ],
            ],
            write: `[1, 10] then [2, 3]
2 <= 10, end stays 10
→ [[1, 10]]
[1, 4] then [4, 5] → [[1, 5]]`,
          },
        ],
      },
    ],
  },
  {
    id: 'course-schedule',
    title: 'Course Schedule',
    number: 207,
    slug: 'course-schedule',
    difficulty: 'Medium',
    prompt:
      'There are numCourses courses, labeled 0 through numCourses - 1. prerequisites[i] = [course, prior] means you must take prior before course. Return whether you can finish every course. You cannot finish if the prerequisites contain a cycle. numCourses can be up to about 2000.',
    strategyId: 'topological-sort',
    choices: ['union-find', 'heap', 'sliding-window', 'topological-sort'],
    why: [
      [
        'The edges are ',
        em('directed'),
        ', and the question is whether an order exists. That is a ',
        strong('topological sort'),
        '. Kahn\'s algorithm uses a queue, and the queue holds courses whose prerequisites are already done. It is not a shortest path, so it is not the breadth-first-search cue.',
      ],
      [
        'Union-find ignores direction. A two-node cycle is connected either way, and union-find would miss that you cannot take both. A heap and a window are not about edge direction.',
      ],
    ],
    solution: courseSolution,
    test: `assertEqual(canFinish(2, [[1, 0]]), true, 'chain')
assertEqual(canFinish(2, [[1, 0], [0, 1]]), false, 'cycle')
assertEqual(canFinish(1, [[0, 0]]), false, 'self-loop')
assertEqual(canFinish(3, []), true, 'no edges')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'I have directed edges from a prerequisite to the course that needs it. I return true if every course can sit in some order that respects those edges. A cycle means ',
                strong('false'),
                '. I do not have to return the order, only whether one exists.',
              ],
            ],
            write: '[course, prior] means prior → course\nreturn true if an order exists\na cycle returns false',
          },
          {
            title: 'Ask about disconnected courses',
            say: [
              [
                'I ask whether courses with no edges still count. They do. I have to be able to take them. I ask whether a course can require itself. That is a cycle. numCourses around ',
                strong('2000'),
                ' means a scan of courses plus edges is fine, and I will not use array.shift to dequeue, because that is linear per pop.',
              ],
            ],
            write: 'labels 0 .. numCourses - 1\nisolated courses are fine\nself-loop is a cycle\ndequeue with an index, not shift',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'One prerequisite',
            say: [
              ['Two courses, and [1, 0]. Take 0, then 1. That finishes. I write true.'],
            ],
            write: 'numCourses 2, [[1, 0]] → true',
          },
          {
            title: 'A cycle, including a self-loop',
            say: [
              [
                '[1, 0] and [0, 1] wait on each other. False. A single course that requires itself is also false. I write both, because a self-loop never reaches indegree 0.',
              ],
            ],
            write: '[[1, 0], [0, 1]] → false\nnumCourses 1, [[0, 0]] → false',
          },
          {
            title: 'No edges',
            say: [
              [
                'Three courses and an empty prerequisite list. Nothing blocks anyone. The answer is ',
                strong('true'),
                '. If I only returned true when the queue starts non-empty, this still works. If I forgot to seed every indegree-0 course, a later component would look unfinished.',
              ],
            ],
            write: 'numCourses 3, [] → true',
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
                strong('Topological sort'),
                ', Kahn\'s version. I count incoming edges. Every course with indegree 0 is ready. When I take one, I reduce the indegree of what it unlocks. If I take numCourses courses, there was no cycle.',
              ],
              [
                'A colored depth-first search is the other implementation of the same check. I am writing the queue version. I will not call it breadth-first search in the interview, because I am not measuring distance.',
              ],
            ],
            write: 'Pattern: topological sort\nqueue = courses with indegree 0\ntaken === numCourses → no cycle',
          },
          {
            title: 'State the cost',
            say: [
              [
                'I look at each course and each edge a constant number of times. With an index for the queue, that is ',
                strong('O(courses + edges) time'),
                '. The lists and the indegree array are ',
                strong('O(courses + edges) space'),
                '.',
              ],
              [
                'It is not O(courses) when the edge list is long. Every edge can change an indegree. Using shift() would make the queue work O(courses²) on a long chain, which at 2000 is the kind of sloppy bound I do not want to defend.',
              ],
            ],
            write: 'Time: O(V + E)\nSpace: O(V + E)\nshift() would ruin the linear dequeue',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'I build the adjacency lists with ',
                strong('a function that returns a new array'),
                '. fill([]) would make every course share one list. I seed the queue with ',
                em('every'),
                ' indegree-0 course, so a disconnected course is taken. And I treat the pair as [course, prior], not [prior, course]. Swapping those reverses every edge.',
              ],
            ],
            write: "next = Array.from({ length }, () => [])\nnot fill([])\npair is [course, prior]",
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'Lists and indegrees',
            say: [
              [
                'next[prior] holds the courses that prior unlocks. indegree[course] counts how many priors that course still needs. I say the direction as I write the loop, once, so I do not flip it later.',
              ],
            ],
            write: `const indegree = Array(numCourses).fill(0)
const next = Array.from({ length: numCourses }, () => [])
for (const [course, prior] of prerequisites) {
  next[prior].push(course)
  indegree[course] += 1
}`,
          },
          {
            title: 'Take whatever is ready',
            say: [
              [
                'I push every course that starts at indegree 0. Then I walk the queue with ',
                strong('head'),
                '. Taking a course increments taken and drops one requirement from each course after it. A course that hits 0 joins the queue. At the end I compare taken with numCourses.',
              ],
            ],
            write: courseSolution,
          },
          {
            title: 'Dry-run the two-course cycle',
            minutes: '3–5 min',
            say: [
              [
                'numCourses is 2. [1, 0] makes next[0] = [1] and indegree[1] = 1. [0, 1] makes next[1] = [0] and indegree[0] = 1.',
              ],
              [
                'Neither course has indegree 0. The queue stays empty. The while loop never runs. taken is 0, which is not 2. I return ',
                strong('false'),
                '.',
              ],
              [
                'The chain [1, 0] alone leaves indegree[0] at 0. I take 0, drop indegree[1] to 0, take 1, taken is 2, return true. Same code, the seed is what changes.',
              ],
            ],
            write: `cycle: indegree [1, 1], queue empty, taken 0 → false
chain: indegree [0, 1], take 0, then 1, taken 2 → true`,
          },
        ],
      },
    ],
  },
  {
    id: 'lru-cache',
    title: 'LRU Cache',
    number: 146,
    slug: 'lru-cache',
    difficulty: 'Medium',
    prompt:
      'Build a cache with a positive capacity. get(key) returns the value, or -1 if the key is missing, and counts as a use. put(key, value) inserts or updates, and also counts as a use. If a put would exceed capacity, evict the least recently used key. Both operations should be O(1) on average.',
    strategyId: 'linked-hash',
    choices: ['heap', 'hash-map', 'linked-hash', 'sliding-window'],
    why: [
      [
        'A hash map finds the key in expected O(1) and does not know which key is oldest. A ',
        strong('doubly linked list'),
        ' keeps that order, and moving a node is a few pointer writes. Together they are a ',
        strong('hash map plus a linked list'),
        '. That pairing is not one of the nine cues.',
      ],
      [
        'A heap can evict a minimum, and updating a key\'s recency inside a heap is not O(1). A window is a contiguous slice of an array, not an eviction policy. In JavaScript, Map already remembers insertion order, so delete-and-set is an LRU. That trick is this same category, with the list hiding inside the map. I still write the list, because the invariant should be visible.',
      ],
    ],
    solution: lruSolution,
    test: `const cache = new LRUCache(2)
cache.put(1, 1)
cache.put(2, 2)
assertEqual(cache.get(1), 1, 'get 1')
cache.put(3, 3)
assertEqual(cache.get(2), -1, '2 evicted')
cache.put(4, 4)
assertEqual(cache.get(1), -1, '1 evicted')
assertEqual(cache.get(3), 3, '3 kept')
assertEqual(cache.get(4), 4, '4 kept')
cache.put(4, 40)
assertEqual(cache.get(4), 40, 'update')
assertEqual(cache.get(9), -1, 'miss')`,
    sections: [
      {
        title: 'Restate and Clarify',
        beats: [
          {
            title: 'Say it back',
            say: [
              [
                'get and put both count as a use. The least recently used key is the one I have not touched in the longest time. When I put a new key past capacity, I evict that one. A get on a missing key returns ',
                strong('-1'),
                ' and does not evict anything. An update of a key that is already there changes the value and makes that key the newest.',
              ],
            ],
            write: 'get and put both refresh recency\nmiss → -1\nupdate does not grow the size\nevict only when a new key would exceed capacity',
          },
          {
            title: 'Ask the capacity and the language',
            say: [
              [
                'I ask whether capacity is at least 1, and whether keys are integers. I will assume capacity is positive. I say that a JavaScript ',
                em('Map'),
                ' can implement this by deleting and reinserting a key, because it keeps insertion order. I am going to write the linked list anyway, so the newest and oldest nodes are explicit, and so the same design works when the map does not remember order.',
              ],
            ],
            write: 'capacity ≥ 1\nO(1) average get and put\nMap for lookup, list for order\nJS Map order is the same idea, not a different strategy',
          },
        ],
      },
      {
        title: 'Trace Small & Tricky Examples',
        beats: [
          {
            title: 'The usual capacity of 2',
            say: [
              [
                'put 1, put 2, get 1. Both keys are in, and 1 is now the newest. put 3 evicts 2, because 2 is the one I have not touched. get 2 is ',
                strong('-1'),
                '. put 4 evicts 1. get 1 is -1. get 3 and get 4 still hit.',
              ],
            ],
            write: `put(1,1), put(2,2), get(1) → 1
put(3,3), get(2) → -1
put(4,4), get(1) → -1
get(3) → 3, get(4) → 4`,
          },
          {
            title: 'A miss, and an update',
            say: [
              [
                'get of a key I never inserted is -1. put of a key that exists overwrites the value and moves it to the front. It must ',
                em('not'),
                ' evict someone just because I updated. After the sequence above, put(4, 40) keeps size 2, and get(4) is 40.',
              ],
            ],
            write: 'get(9) → -1\nput(4, 40) does not evict\nget(4) → 40',
          },
          {
            title: 'Capacity 1',
            say: [
              [
                'I say this one even if I do not code a branch for it. put 1, put 2, on a capacity of 1, evicts 1 immediately. get 1 is -1 and get 2 is 2. If my size check uses >= instead of a check after insert, or if I evict before inserting, I can drop the only key and then insert into an empty cache by accident. The order is insert, then evict if size is over.',
              ],
            ],
            write: 'capacity 1: put 1, put 2\nget(1) → -1\nget(2) → 2',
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
                strong('Hash map plus a doubly linked list.'),
                ' The map goes from key to node, so I never scan for a key. The list has a sentinel head and a sentinel tail. head.next is the newest real node. tail.prev is the oldest. Moving a node is unlink, then link it just after head.',
              ],
            ],
            write: 'Pattern: hash map + doubly linked list\nmap: key → node\nhead.next = newest\ntail.prev = oldest',
          },
          {
            title: 'State the cost',
            say: [
              [
                'get is a map lookup plus a constant number of pointer writes, ',
                strong('O(1) average'),
                '. put is the same, plus one eviction of the tail\'s previous node when the size exceeds capacity, also ',
                strong('O(1) average'),
                '. Space is ',
                strong('O(capacity)'),
                '.',
              ],
              [
                'An array plus indexOf and splice is O(n) per call, because both the search and the removal shift elements. That misses the bound they asked for. The list exists so removal does not depend on how many keys I store.',
              ],
            ],
            write: 'get: O(1) average\nput: O(1) average\nspace: O(capacity)\narray splice would be O(capacity)',
          },
          {
            title: 'The trap I will watch',
            say: [
              [
                'I never unlink a sentinel. The oldest real node is ',
                em('tail.prev'),
                ', and after a removal the sentinels still point at each other if the cache is empty. I update a value ',
                strong('before'),
                ' I move the node, and I do not delete the map entry on an update. On a miss, get returns -1 without inserting. Eviction deletes ',
                em('both'),
                ' the list node and the map entry. Leaving the map entry would make a ghost key.',
              ],
            ],
            write: 'sentinels stay put\nupdate: change value, relink, do not delete the key\nevict: unlink tail.prev and map.delete\nget miss does not insert',
          },
        ],
      },
      {
        title: 'Pseudo Code',
        beats: [
          {
            title: 'Node, sentinels, and the two moves',
            say: [
              [
                'A node holds key, value, prev, and next. I need the key on the node so eviction can delete the map entry without searching. remove unlinks a node by pointing its neighbors at each other. insert places a node immediately after head, which makes it the newest.',
              ],
            ],
            write: `class Node {
  constructor(key, value) {
    this.key = key
    this.value = value
    this.prev = null
    this.next = null
  }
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
}`,
          },
          {
            title: 'get refreshes, put inserts or updates',
            say: [
              [
                'get: missing returns -1. Otherwise unlink, insert after head, return the value. put: if the key exists, change the value and do the same move. If it is new, map it, insert it, and if the size is over capacity, drop tail.prev from the list and from the map.',
              ],
            ],
            write: lruSolution,
          },
          {
            title: 'Dry-run the eviction of 2',
            minutes: '3–5 min',
            say: [
              [
                'Capacity 2. put 1 links 1 between the sentinels. put 2 inserts 2 just after head, so the order from newest to oldest is 2, 1.',
              ],
              [
                'get 1 finds the node, unlinks it, and inserts it after head. Newest to oldest is now ',
                strong('1, 2'),
                '. The value returned is 1.',
              ],
              [
                'put 3 inserts 3 at the head. Size is 3, which is over 2. tail.prev is 2. I unlink 2 and delete key 2 from the map. get 2 then misses and returns ',
                strong('-1'),
                '. If get had not moved 1, tail.prev would have been 1, and I would have evicted the key I just used.',
              ],
            ],
            write: `after put 1, put 2: newest 2, 1 oldest
get(1) moves 1: newest 1, 2 oldest → return 1
put(3): newest 3, 1, 2
size 3 → evict 2
get(2) → -1`,
          },
        ],
      },
    ],
  },
]
