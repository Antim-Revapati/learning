const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // ─── TOPICS ───────────────────────────────────────────────
    const topics = [
      { name: 'Arrays', slug: 'arrays', order_index: 1, description: 'Foundation of DSA. Master traversal, manipulation, and pattern recognition.' },
      { name: 'Strings', slug: 'strings', order_index: 2, description: 'Character arrays, pattern matching, and string manipulation.' },
      { name: 'Hashing', slug: 'hashing', order_index: 3, description: 'HashMap and HashSet patterns for O(1) lookups.' },
      { name: 'Two Pointers', slug: 'two-pointers', order_index: 4, description: 'Reduce O(n²) to O(n) using the two pointer technique.' },
      { name: 'Sliding Window', slug: 'sliding-window', order_index: 5, description: 'Subarray/substring problems with fixed or variable window.' },
      { name: 'Prefix Sum', slug: 'prefix-sum', order_index: 6, description: 'Range query optimization using cumulative sums.' },
      { name: 'Binary Search', slug: 'binary-search', order_index: 7, description: 'Search in sorted structures and answer search problems.' },
      { name: 'Recursion & Backtracking', slug: 'recursion-backtracking', order_index: 8, description: 'Build recursion intuition before DP. Explore all paths.' },
      { name: 'Sorting', slug: 'sorting', order_index: 9, description: 'Sorting algorithms and sort-based problem patterns.' },
      { name: 'Linked List', slug: 'linked-list', order_index: 10, description: 'Pointer manipulation, slow-fast pointers, reversal.' },
      { name: 'Stack', slug: 'stack', order_index: 11, description: 'Monotonic stack, next greater element, expression eval.' },
      { name: 'Queue & Deque', slug: 'queue-deque', order_index: 12, description: 'BFS patterns and sliding window maximum.' },
      { name: 'Trees', slug: 'trees', order_index: 13, description: 'Binary trees, BST, traversals, and tree DP.' },
      { name: 'Heaps & Priority Queue', slug: 'heaps', order_index: 14, description: 'Top K problems, merge K lists, median stream.' },
      { name: 'Greedy', slug: 'greedy', order_index: 15, description: 'Make locally optimal choices for global optimum.' },
      { name: 'Graphs', slug: 'graphs', order_index: 16, description: 'BFS, DFS, topological sort, shortest path, union-find.' },
      { name: 'Dynamic Programming', slug: 'dynamic-programming', order_index: 17, description: 'Memoization, tabulation, and DP pattern recognition.' },
      { name: 'Tries', slug: 'tries', order_index: 18, description: 'Prefix trees for string search and autocomplete.' },
      { name: 'Bit Manipulation', slug: 'bit-manipulation', order_index: 19, description: 'XOR tricks, bit masking, and counting bits.' },
      { name: 'Math & Number Theory', slug: 'math', order_index: 20, description: 'GCD, primes, modular arithmetic, combinatorics.' },
    ];

    const topicIds = {};
    for (const topic of topics) {
      const res = await client.query(
        `INSERT INTO topics (name, slug, order_index, description, module)
         VALUES ($1, $2, $3, $4, 'dsa')
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [topic.name, topic.slug, topic.order_index, topic.description]
      );
      topicIds[topic.slug] = res.rows[0].id;
    }

    // ─── TAGS ────────────────────────────────────────────────
    const companies = ['Google', 'Amazon', 'Microsoft', 'Meta', 'Apple', 'Netflix', 'Adobe', 'Flipkart', 'Uber', 'LinkedIn', 'Oracle', 'Salesforce', 'Goldman Sachs', 'Morgan Stanley'];
    const patterns = ['Sliding Window', 'Two Pointers', 'Fast & Slow Pointers', 'Merge Intervals', 'Cyclic Sort', 'In-place Reversal', 'BFS', 'DFS', 'Two Heaps', 'Subsets', 'Binary Search', 'Bitwise XOR', 'Top K Elements', 'K-way Merge', 'Dynamic Programming', 'Topological Sort', 'Monotonic Stack', 'Prefix Sum', 'Union Find', 'Greedy'];

    const tagIds = {};
    for (const company of companies) {
      const res = await client.query(
        `INSERT INTO tags (name, type) VALUES ($1, 'company')
         ON CONFLICT DO NOTHING RETURNING id`,
        [company]
      );
      if (res.rows.length > 0) tagIds[company] = res.rows[0].id;
    }
    for (const pattern of patterns) {
      const res = await client.query(
        `INSERT INTO tags (name, type) VALUES ($1, 'pattern')
         ON CONFLICT DO NOTHING RETURNING id`,
        [pattern]
      );
      if (res.rows.length > 0) tagIds[pattern] = res.rows[0].id;
    }

    // Re-fetch all tags to get IDs
    const allTags = await client.query(`SELECT id, name FROM tags`);
    allTags.rows.forEach(t => { tagIds[t.name] = t.id; });

    // ─── PROBLEMS ─────────────────────────────────────────────
    const problems = [
      // ARRAYS
      { topic: 'arrays', title: 'Two Sum', slug: 'two-sum', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/two-sum/', description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Apple'], patterns: ['Two Pointers', 'Binary Search'] },
      { topic: 'arrays', title: 'Best Time to Buy and Sell Stock', slug: 'best-time-to-buy-and-sell-stock', difficulty: 'Easy', order_index: 2, leetcode_url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', description: 'Find the maximum profit from buying and selling a stock once.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Sliding Window', 'Greedy'] },
      { topic: 'arrays', title: 'Contains Duplicate', slug: 'contains-duplicate', difficulty: 'Easy', order_index: 3, leetcode_url: 'https://leetcode.com/problems/contains-duplicate/', description: 'Given an integer array nums, return true if any value appears at least twice.', companies: ['Amazon', 'Google', 'Adobe'], patterns: [] },
      { topic: 'arrays', title: 'Product of Array Except Self', slug: 'product-of-array-except-self', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/product-of-array-except-self/', description: 'Return an array where each element is the product of all other elements without using division.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Apple'], patterns: ['Prefix Sum'] },
      { topic: 'arrays', title: 'Maximum Subarray', slug: 'maximum-subarray', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/maximum-subarray/', description: "Find the contiguous subarray which has the largest sum (Kadane's Algorithm).", companies: ['Amazon', 'Google', 'Microsoft', 'Apple', 'Goldman Sachs'], patterns: ['Dynamic Programming', 'Greedy'] },
      { topic: 'arrays', title: 'Maximum Product Subarray', slug: 'maximum-product-subarray', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/maximum-product-subarray/', description: 'Find the contiguous subarray that has the largest product.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Dynamic Programming'] },
      { topic: 'arrays', title: 'Find Minimum in Rotated Sorted Array', slug: 'find-minimum-in-rotated-sorted-array', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', description: 'Find the minimum element in a rotated sorted array in O(log n).', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Binary Search'] },
      { topic: 'arrays', title: 'Search in Rotated Sorted Array', slug: 'search-in-rotated-sorted-array', difficulty: 'Medium', order_index: 8, leetcode_url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', description: 'Search a target in a rotated sorted array in O(log n).', companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'LinkedIn'], patterns: ['Binary Search'] },
      { topic: 'arrays', title: '3Sum', slug: '3sum', difficulty: 'Medium', order_index: 9, leetcode_url: 'https://leetcode.com/problems/3sum/', description: 'Find all unique triplets in the array that gives the sum of zero.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Adobe'], patterns: ['Two Pointers'] },
      { topic: 'arrays', title: 'Container With Most Water', slug: 'container-with-most-water', difficulty: 'Medium', order_index: 10, leetcode_url: 'https://leetcode.com/problems/container-with-most-water/', description: 'Find two lines that together with the x-axis form a container that holds the most water.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['Two Pointers', 'Greedy'] },
      { topic: 'arrays', title: 'Merge Intervals', slug: 'merge-intervals', difficulty: 'Medium', order_index: 11, leetcode_url: 'https://leetcode.com/problems/merge-intervals/', description: 'Merge all overlapping intervals.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Oracle'], patterns: ['Merge Intervals'] },
      { topic: 'arrays', title: 'Sort Colors', slug: 'sort-colors', difficulty: 'Medium', order_index: 12, leetcode_url: 'https://leetcode.com/problems/sort-colors/', description: 'Sort an array of 0s, 1s, and 2s in-place (Dutch National Flag).', companies: ['Google', 'Amazon', 'Microsoft'], patterns: ['Two Pointers'] },
      { topic: 'arrays', title: 'Rotate Array', slug: 'rotate-array', difficulty: 'Medium', order_index: 13, leetcode_url: 'https://leetcode.com/problems/rotate-array/', description: 'Rotate an array to the right by k steps.', companies: ['Amazon', 'Microsoft', 'Adobe'], patterns: [] },
      { topic: 'arrays', title: 'Next Permutation', slug: 'next-permutation', difficulty: 'Medium', order_index: 14, leetcode_url: 'https://leetcode.com/problems/next-permutation/', description: 'Find the next lexicographically greater permutation of the array.', companies: ['Google', 'Amazon', 'Microsoft'], patterns: [] },
      { topic: 'arrays', title: 'Trapping Rain Water', slug: 'trapping-rain-water', difficulty: 'Hard', order_index: 15, leetcode_url: 'https://leetcode.com/problems/trapping-rain-water/', description: 'Compute how much water it can trap after raining.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Goldman Sachs'], patterns: ['Two Pointers', 'Monotonic Stack', 'Prefix Sum'] },

      // STRINGS
      { topic: 'strings', title: 'Valid Anagram', slug: 'valid-anagram', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/valid-anagram/', description: 'Given two strings s and t, return true if t is an anagram of s.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'strings', title: 'Valid Parentheses', slug: 'valid-parentheses', difficulty: 'Easy', order_index: 2, leetcode_url: 'https://leetcode.com/problems/valid-parentheses/', description: 'Determine if the input string has valid open/close brackets.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: [] },
      { topic: 'strings', title: 'Longest Common Prefix', slug: 'longest-common-prefix', difficulty: 'Easy', order_index: 3, leetcode_url: 'https://leetcode.com/problems/longest-common-prefix/', description: 'Find the longest common prefix string amongst an array of strings.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'strings', title: 'Longest Substring Without Repeating Characters', slug: 'longest-substring-without-repeating-characters', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', description: 'Find the length of the longest substring without repeating characters.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Adobe'], patterns: ['Sliding Window'] },
      { topic: 'strings', title: 'Group Anagrams', slug: 'group-anagrams', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/group-anagrams/', description: 'Group anagrams together from an array of strings.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: [] },
      { topic: 'strings', title: 'Encode and Decode Strings', slug: 'encode-and-decode-strings', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/encode-and-decode-strings/', description: 'Design an algorithm to encode and decode a list of strings.', companies: ['Google', 'Amazon'], patterns: [] },
      { topic: 'strings', title: 'Palindromic Substrings', slug: 'palindromic-substrings', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/palindromic-substrings/', description: 'Count how many palindromic substrings are in the string.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Dynamic Programming'] },
      { topic: 'strings', title: 'Longest Palindromic Substring', slug: 'longest-palindromic-substring', difficulty: 'Medium', order_index: 8, leetcode_url: 'https://leetcode.com/problems/longest-palindromic-substring/', description: 'Find the longest palindromic substring in s.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Dynamic Programming'] },
      { topic: 'strings', title: 'Minimum Window Substring', slug: 'minimum-window-substring', difficulty: 'Hard', order_index: 9, leetcode_url: 'https://leetcode.com/problems/minimum-window-substring/', description: 'Find the minimum window in s which contains all characters of t.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['Sliding Window'] },

      // BINARY SEARCH
      { topic: 'binary-search', title: 'Binary Search', slug: 'binary-search-basic', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/binary-search/', description: 'Given a sorted array of integers, return the index of the target.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Binary Search'] },
      { topic: 'binary-search', title: 'First Bad Version', slug: 'first-bad-version', difficulty: 'Easy', order_index: 2, leetcode_url: 'https://leetcode.com/problems/first-bad-version/', description: 'Find the first bad version using API calls minimally.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Binary Search'] },
      { topic: 'binary-search', title: 'Search a 2D Matrix', slug: 'search-a-2d-matrix', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/search-a-2d-matrix/', description: 'Search efficiently in a matrix where rows and columns are sorted.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Binary Search'] },
      { topic: 'binary-search', title: 'Koko Eating Bananas', slug: 'koko-eating-bananas', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/koko-eating-bananas/', description: 'Find the minimum eating speed to finish all bananas within h hours.', companies: ['Amazon', 'Google'], patterns: ['Binary Search'] },
      { topic: 'binary-search', title: 'Find Peak Element', slug: 'find-peak-element', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/find-peak-element/', description: 'Find a peak element where the element is greater than its neighbors.', companies: ['Google', 'Amazon', 'Microsoft'], patterns: ['Binary Search'] },
      { topic: 'binary-search', title: 'Median of Two Sorted Arrays', slug: 'median-of-two-sorted-arrays', difficulty: 'Hard', order_index: 6, leetcode_url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', description: 'Find the median of two sorted arrays in O(log(m+n)).', companies: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs'], patterns: ['Binary Search'] },

      // TWO POINTERS
      { topic: 'two-pointers', title: 'Valid Palindrome', slug: 'valid-palindrome', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/valid-palindrome/', description: 'Check if a string is a palindrome considering only alphanumeric characters.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Two Pointers'] },
      { topic: 'two-pointers', title: 'Two Sum II - Input Array Is Sorted', slug: 'two-sum-ii', difficulty: 'Medium', order_index: 2, leetcode_url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', description: 'Find two numbers in a sorted array that add up to target.', companies: ['Amazon', 'Google'], patterns: ['Two Pointers', 'Binary Search'] },
      { topic: 'two-pointers', title: '4Sum', slug: '4sum', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/4sum/', description: 'Find all unique quadruplets that sum to target.', companies: ['Amazon', 'Google', 'Adobe'], patterns: ['Two Pointers'] },
      { topic: 'two-pointers', title: 'Remove Duplicates from Sorted Array', slug: 'remove-duplicates-from-sorted-array', difficulty: 'Easy', order_index: 4, leetcode_url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/', description: 'Remove duplicates in-place from sorted array and return new length.', companies: ['Amazon', 'Microsoft'], patterns: ['Two Pointers'] },

      // SLIDING WINDOW
      { topic: 'sliding-window', title: 'Maximum Average Subarray I', slug: 'maximum-average-subarray-i', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/maximum-average-subarray-i/', description: 'Find the contiguous subarray of length k with the maximum average.', companies: ['Amazon', 'Google'], patterns: ['Sliding Window'] },
      { topic: 'sliding-window', title: 'Longest Repeating Character Replacement', slug: 'longest-repeating-character-replacement', difficulty: 'Medium', order_index: 2, leetcode_url: 'https://leetcode.com/problems/longest-repeating-character-replacement/', description: 'Find the longest substring with the same letters after k replacements.', companies: ['Google', 'Amazon', 'Meta'], patterns: ['Sliding Window'] },
      { topic: 'sliding-window', title: 'Permutation in String', slug: 'permutation-in-string', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/permutation-in-string/', description: 'Check if any permutation of s1 is a substring of s2.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Sliding Window'] },
      { topic: 'sliding-window', title: 'Sliding Window Maximum', slug: 'sliding-window-maximum', difficulty: 'Hard', order_index: 4, leetcode_url: 'https://leetcode.com/problems/sliding-window-maximum/', description: 'Find the maximum value in each window of size k.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['Sliding Window', 'Monotonic Stack'] },

      // LINKED LIST
      { topic: 'linked-list', title: 'Reverse Linked List', slug: 'reverse-linked-list', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/reverse-linked-list/', description: 'Reverse a singly linked list.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['In-place Reversal'] },
      { topic: 'linked-list', title: 'Merge Two Sorted Lists', slug: 'merge-two-sorted-lists', difficulty: 'Easy', order_index: 2, leetcode_url: 'https://leetcode.com/problems/merge-two-sorted-lists/', description: 'Merge two sorted linked lists into one sorted list.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: [] },
      { topic: 'linked-list', title: 'Linked List Cycle', slug: 'linked-list-cycle', difficulty: 'Easy', order_index: 3, leetcode_url: 'https://leetcode.com/problems/linked-list-cycle/', description: 'Detect if a linked list has a cycle.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Fast & Slow Pointers'] },
      { topic: 'linked-list', title: 'Reorder List', slug: 'reorder-list', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/reorder-list/', description: 'Reorder list to L0→Ln→L1→Ln-1→L2→Ln-2→...', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Fast & Slow Pointers', 'In-place Reversal'] },
      { topic: 'linked-list', title: 'Remove Nth Node From End of List', slug: 'remove-nth-node-from-end', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/', description: 'Remove the nth node from the end of the list.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Fast & Slow Pointers'] },
      { topic: 'linked-list', title: 'Copy List with Random Pointer', slug: 'copy-list-with-random-pointer', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/copy-list-with-random-pointer/', description: 'Deep copy a linked list where each node has a random pointer.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: [] },
      { topic: 'linked-list', title: 'LRU Cache', slug: 'lru-cache', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/lru-cache/', description: 'Design a data structure that follows the Least Recently Used cache.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Oracle'], patterns: [] },
      { topic: 'linked-list', title: 'Merge K Sorted Lists', slug: 'merge-k-sorted-lists', difficulty: 'Hard', order_index: 8, leetcode_url: 'https://leetcode.com/problems/merge-k-sorted-lists/', description: 'Merge k sorted linked lists into one sorted list.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['K-way Merge'] },
      { topic: 'linked-list', title: 'Reverse Nodes in k-Group', slug: 'reverse-nodes-in-k-group', difficulty: 'Hard', order_index: 9, leetcode_url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/', description: 'Reverse nodes of a linked list k at a time.', companies: ['Google', 'Amazon', 'Microsoft'], patterns: ['In-place Reversal'] },

      // STACK
      { topic: 'stack', title: 'Min Stack', slug: 'min-stack', difficulty: 'Medium', order_index: 1, leetcode_url: 'https://leetcode.com/problems/min-stack/', description: 'Design a stack that supports push, pop, top, and retrieving the minimum element.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: [] },
      { topic: 'stack', title: 'Evaluate Reverse Polish Notation', slug: 'evaluate-reverse-polish-notation', difficulty: 'Medium', order_index: 2, leetcode_url: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/', description: 'Evaluate the value of an arithmetic expression in Reverse Polish Notation.', companies: ['Amazon', 'LinkedIn'], patterns: [] },
      { topic: 'stack', title: 'Generate Parentheses', slug: 'generate-parentheses', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/generate-parentheses/', description: 'Generate all combinations of well-formed parentheses.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['Subsets'] },
      { topic: 'stack', title: 'Daily Temperatures', slug: 'daily-temperatures', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/daily-temperatures/', description: 'Find how many days until a warmer temperature for each day.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Monotonic Stack'] },
      { topic: 'stack', title: 'Car Fleet', slug: 'car-fleet', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/car-fleet/', description: 'Find the number of car fleets that arrive at destination.', companies: ['Amazon', 'Google'], patterns: ['Monotonic Stack'] },
      { topic: 'stack', title: 'Largest Rectangle in Histogram', slug: 'largest-rectangle-in-histogram', difficulty: 'Hard', order_index: 6, leetcode_url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/', description: 'Find the largest rectangle in a histogram.', companies: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs'], patterns: ['Monotonic Stack'] },

      // TREES
      { topic: 'trees', title: 'Invert Binary Tree', slug: 'invert-binary-tree', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/invert-binary-tree/', description: 'Invert a binary tree.', companies: ['Google', 'Amazon', 'Microsoft'], patterns: ['DFS', 'BFS'] },
      { topic: 'trees', title: 'Maximum Depth of Binary Tree', slug: 'maximum-depth-of-binary-tree', difficulty: 'Easy', order_index: 2, leetcode_url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', description: 'Find the maximum depth of a binary tree.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['DFS', 'BFS'] },
      { topic: 'trees', title: 'Diameter of Binary Tree', slug: 'diameter-of-binary-tree', difficulty: 'Easy', order_index: 3, leetcode_url: 'https://leetcode.com/problems/diameter-of-binary-tree/', description: 'Find the length of the diameter of a binary tree.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['DFS'] },
      { topic: 'trees', title: 'Balanced Binary Tree', slug: 'balanced-binary-tree', difficulty: 'Easy', order_index: 4, leetcode_url: 'https://leetcode.com/problems/balanced-binary-tree/', description: 'Determine if a binary tree is height-balanced.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['DFS'] },
      { topic: 'trees', title: 'Same Tree', slug: 'same-tree', difficulty: 'Easy', order_index: 5, leetcode_url: 'https://leetcode.com/problems/same-tree/', description: 'Check if two binary trees are the same.', companies: ['Amazon', 'Google'], patterns: ['DFS'] },
      { topic: 'trees', title: 'Binary Tree Level Order Traversal', slug: 'binary-tree-level-order-traversal', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', description: 'Return the level order traversal of a binary tree.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['BFS'] },
      { topic: 'trees', title: 'Lowest Common Ancestor of BST', slug: 'lowest-common-ancestor-of-bst', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/', description: 'Find the lowest common ancestor of two nodes in a BST.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['DFS'] },
      { topic: 'trees', title: 'Binary Tree Right Side View', slug: 'binary-tree-right-side-view', difficulty: 'Medium', order_index: 8, leetcode_url: 'https://leetcode.com/problems/binary-tree-right-side-view/', description: 'Return values of nodes visible from the right side.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['BFS', 'DFS'] },
      { topic: 'trees', title: 'Count Good Nodes In Binary Tree', slug: 'count-good-nodes-in-binary-tree', difficulty: 'Medium', order_index: 9, leetcode_url: 'https://leetcode.com/problems/count-good-nodes-in-binary-tree/', description: 'Count nodes where no node in the path has a greater value.', companies: ['Google', 'Amazon'], patterns: ['DFS'] },
      { topic: 'trees', title: 'Validate Binary Search Tree', slug: 'validate-binary-search-tree', difficulty: 'Medium', order_index: 10, leetcode_url: 'https://leetcode.com/problems/validate-binary-search-tree/', description: 'Determine if a binary tree is a valid BST.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['DFS'] },
      { topic: 'trees', title: 'Kth Smallest Element in a BST', slug: 'kth-smallest-element-in-bst', difficulty: 'Medium', order_index: 11, leetcode_url: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/', description: 'Return the kth smallest value in a BST.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['DFS'] },
      { topic: 'trees', title: 'Construct Binary Tree from Preorder and Inorder', slug: 'construct-binary-tree-from-preorder-inorder', difficulty: 'Medium', order_index: 12, leetcode_url: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/', description: 'Build a binary tree from preorder and inorder traversal arrays.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['DFS'] },
      { topic: 'trees', title: 'Binary Tree Maximum Path Sum', slug: 'binary-tree-maximum-path-sum', difficulty: 'Hard', order_index: 13, leetcode_url: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/', description: 'Find the maximum path sum in a binary tree.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['DFS'] },
      { topic: 'trees', title: 'Serialize and Deserialize Binary Tree', slug: 'serialize-and-deserialize-binary-tree', difficulty: 'Hard', order_index: 14, leetcode_url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/', description: 'Design an algorithm to serialize and deserialize a binary tree.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['BFS', 'DFS'] },

      // GRAPHS
      { topic: 'graphs', title: 'Number of Islands', slug: 'number-of-islands', difficulty: 'Medium', order_index: 1, leetcode_url: 'https://leetcode.com/problems/number-of-islands/', description: 'Count the number of islands in a grid.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['BFS', 'DFS', 'Union Find'] },
      { topic: 'graphs', title: 'Clone Graph', slug: 'clone-graph', difficulty: 'Medium', order_index: 2, leetcode_url: 'https://leetcode.com/problems/clone-graph/', description: 'Return a deep copy of a graph.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['BFS', 'DFS'] },
      { topic: 'graphs', title: 'Max Area of Island', slug: 'max-area-of-island', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/max-area-of-island/', description: 'Find the maximum area of an island in a grid.', companies: ['Amazon', 'Google', 'Meta'], patterns: ['BFS', 'DFS'] },
      { topic: 'graphs', title: 'Pacific Atlantic Water Flow', slug: 'pacific-atlantic-water-flow', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/pacific-atlantic-water-flow/', description: 'Find cells that can flow to both Pacific and Atlantic oceans.', companies: ['Google', 'Amazon'], patterns: ['BFS', 'DFS'] },
      { topic: 'graphs', title: 'Course Schedule', slug: 'course-schedule', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/course-schedule/', description: 'Determine if you can finish all courses given prerequisites.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Topological Sort', 'DFS', 'BFS'] },
      { topic: 'graphs', title: 'Course Schedule II', slug: 'course-schedule-ii', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/course-schedule-ii/', description: 'Return the ordering of courses to finish all courses.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Topological Sort'] },
      { topic: 'graphs', title: 'Number of Connected Components', slug: 'number-of-connected-components', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/', description: 'Count connected components in an undirected graph.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Union Find', 'DFS', 'BFS'] },
      { topic: 'graphs', title: 'Redundant Connection', slug: 'redundant-connection', difficulty: 'Medium', order_index: 8, leetcode_url: 'https://leetcode.com/problems/redundant-connection/', description: 'Find the edge that can be removed so the graph becomes a tree.', companies: ['Amazon', 'Google'], patterns: ['Union Find'] },
      { topic: 'graphs', title: 'Word Ladder', slug: 'word-ladder', difficulty: 'Hard', order_index: 9, leetcode_url: 'https://leetcode.com/problems/word-ladder/', description: 'Find the length of the shortest transformation sequence.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['BFS'] },

      // DYNAMIC PROGRAMMING
      { topic: 'dynamic-programming', title: 'Climbing Stairs', slug: 'climbing-stairs', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/climbing-stairs/', description: 'Count distinct ways to climb to the top (1 or 2 steps at a time).', companies: ['Amazon', 'Google', 'Microsoft', 'Adobe'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'House Robber', slug: 'house-robber', difficulty: 'Medium', order_index: 2, leetcode_url: 'https://leetcode.com/problems/house-robber/', description: 'Maximize money robbed from houses without robbing adjacent ones.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'House Robber II', slug: 'house-robber-ii', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/house-robber-ii/', description: 'Houses arranged in a circle — maximize robbery without adjacent.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'Longest Palindromic Substring DP', slug: 'longest-palindromic-substring-dp', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/longest-palindromic-substring/', description: 'Find the longest palindromic substring using DP.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'Palindromic Substrings DP', slug: 'palindromic-substrings-dp', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/palindromic-substrings/', description: 'Count palindromic substrings using DP.', companies: ['Amazon', 'Google'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'Decode Ways', slug: 'decode-ways', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/decode-ways/', description: 'Count the number of ways to decode an encoded string.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'Coin Change', slug: 'coin-change', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/coin-change/', description: 'Find minimum number of coins to make up the amount.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Goldman Sachs'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'Maximum Product Subarray DP', slug: 'maximum-product-subarray-dp', difficulty: 'Medium', order_index: 8, leetcode_url: 'https://leetcode.com/problems/maximum-product-subarray/', description: 'Find the maximum product of a contiguous subarray.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'Word Break', slug: 'word-break', difficulty: 'Medium', order_index: 9, leetcode_url: 'https://leetcode.com/problems/word-break/', description: 'Determine if s can be segmented into words from the dictionary.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'Longest Increasing Subsequence', slug: 'longest-increasing-subsequence', difficulty: 'Medium', order_index: 10, leetcode_url: 'https://leetcode.com/problems/longest-increasing-subsequence/', description: 'Find the length of the longest strictly increasing subsequence.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Dynamic Programming', 'Binary Search'] },
      { topic: 'dynamic-programming', title: 'Partition Equal Subset Sum', slug: 'partition-equal-subset-sum', difficulty: 'Medium', order_index: 11, leetcode_url: 'https://leetcode.com/problems/partition-equal-subset-sum/', description: 'Determine if the array can be partitioned into two equal sum subsets.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'Unique Paths', slug: 'unique-paths', difficulty: 'Medium', order_index: 12, leetcode_url: 'https://leetcode.com/problems/unique-paths/', description: 'Count unique paths from top-left to bottom-right of a grid.', companies: ['Amazon', 'Google', 'Microsoft', 'Goldman Sachs'], patterns: ['Dynamic Programming'] },
      { topic: 'dynamic-programming', title: 'Jump Game', slug: 'jump-game', difficulty: 'Medium', order_index: 13, leetcode_url: 'https://leetcode.com/problems/jump-game/', description: 'Determine if you can reach the last index.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Dynamic Programming', 'Greedy'] },
      { topic: 'dynamic-programming', title: 'Burst Balloons', slug: 'burst-balloons', difficulty: 'Hard', order_index: 14, leetcode_url: 'https://leetcode.com/problems/burst-balloons/', description: 'Maximize coins obtained by bursting balloons.', companies: ['Google', 'Amazon'], patterns: ['Dynamic Programming'] },

      // HEAPS
      { topic: 'heaps', title: 'Kth Largest Element in Array', slug: 'kth-largest-element-in-array', difficulty: 'Medium', order_index: 1, leetcode_url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', description: 'Find the kth largest element in an unsorted array.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Top K Elements'] },
      { topic: 'heaps', title: 'Last Stone Weight', slug: 'last-stone-weight', difficulty: 'Easy', order_index: 2, leetcode_url: 'https://leetcode.com/problems/last-stone-weight/', description: 'Smash the two heaviest stones repeatedly and find the last weight.', companies: ['Amazon', 'Google'], patterns: ['Top K Elements'] },
      { topic: 'heaps', title: 'K Closest Points to Origin', slug: 'k-closest-points-to-origin', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/k-closest-points-to-origin/', description: 'Return the k closest points to the origin.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Top K Elements'] },
      { topic: 'heaps', title: 'Task Scheduler', slug: 'task-scheduler', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/task-scheduler/', description: 'Find the minimum intervals to execute all tasks with cooldown n.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Greedy', 'Top K Elements'] },
      { topic: 'heaps', title: 'Find Median from Data Stream', slug: 'find-median-from-data-stream', difficulty: 'Hard', order_index: 5, leetcode_url: 'https://leetcode.com/problems/find-median-from-data-stream/', description: 'Find the median from a data stream efficiently.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Two Heaps'] },

      // RECURSION & BACKTRACKING
      { topic: 'recursion-backtracking', title: 'Subsets', slug: 'subsets', difficulty: 'Medium', order_index: 1, leetcode_url: 'https://leetcode.com/problems/subsets/', description: 'Return all possible subsets (power set).', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Subsets'] },
      { topic: 'recursion-backtracking', title: 'Combination Sum', slug: 'combination-sum', difficulty: 'Medium', order_index: 2, leetcode_url: 'https://leetcode.com/problems/combination-sum/', description: 'Find all unique combinations that sum to target.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Subsets'] },
      { topic: 'recursion-backtracking', title: 'Combination Sum II', slug: 'combination-sum-ii', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/combination-sum-ii/', description: 'Find combinations that sum to target — each number used once.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Subsets'] },
      { topic: 'recursion-backtracking', title: 'Permutations', slug: 'permutations', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/permutations/', description: 'Return all possible permutations of an array.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Subsets'] },
      { topic: 'recursion-backtracking', title: 'Subsets II', slug: 'subsets-ii', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/subsets-ii/', description: 'Return all subsets with no duplicate subsets (contains duplicates).', companies: ['Amazon', 'Google'], patterns: ['Subsets'] },
      { topic: 'recursion-backtracking', title: 'Word Search', slug: 'word-search', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/word-search/', description: 'Find if the word exists in the grid.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['DFS'] },
      { topic: 'recursion-backtracking', title: 'N-Queens', slug: 'n-queens', difficulty: 'Hard', order_index: 7, leetcode_url: 'https://leetcode.com/problems/n-queens/', description: 'Place n queens on n×n board such that no two attack each other.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Subsets'] },
      { topic: 'recursion-backtracking', title: 'Sudoku Solver', slug: 'sudoku-solver', difficulty: 'Hard', order_index: 8, leetcode_url: 'https://leetcode.com/problems/sudoku-solver/', description: 'Solve a Sudoku puzzle by filling the empty cells.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Subsets'] },

      // GREEDY
      { topic: 'greedy', title: 'Jump Game II', slug: 'jump-game-ii', difficulty: 'Medium', order_index: 1, leetcode_url: 'https://leetcode.com/problems/jump-game-ii/', description: 'Find the minimum number of jumps to reach the last index.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Greedy'] },
      { topic: 'greedy', title: 'Gas Station', slug: 'gas-station', difficulty: 'Medium', order_index: 2, leetcode_url: 'https://leetcode.com/problems/gas-station/', description: 'Find the starting gas station to complete the circuit.', companies: ['Amazon', 'Google'], patterns: ['Greedy'] },
      { topic: 'greedy', title: 'Hand of Straights', slug: 'hand-of-straights', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/hand-of-straights/', description: 'Check if cards can be rearranged into groups of consecutive cards.', companies: ['Amazon', 'Google'], patterns: ['Greedy'] },
      { topic: 'greedy', title: 'Merge Triplets to Form Target', slug: 'merge-triplets-to-form-target', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/merge-triplets-to-form-target-triplet/', description: 'Check if you can form the target triplet using allowed operations.', companies: ['Amazon', 'Google'], patterns: ['Greedy'] },

      // BIT MANIPULATION
      { topic: 'bit-manipulation', title: 'Single Number', slug: 'single-number', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/single-number/', description: 'Find the element that appears only once using XOR.', companies: ['Amazon', 'Google', 'Microsoft', 'Adobe'], patterns: ['Bitwise XOR'] },
      { topic: 'bit-manipulation', title: 'Number of 1 Bits', slug: 'number-of-1-bits', difficulty: 'Easy', order_index: 2, leetcode_url: 'https://leetcode.com/problems/number-of-1-bits/', description: 'Return the number of set bits (Hamming weight).', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'bit-manipulation', title: 'Counting Bits', slug: 'counting-bits', difficulty: 'Easy', order_index: 3, leetcode_url: 'https://leetcode.com/problems/counting-bits/', description: 'Return an array of the number of 1s in binary for 0 to n.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Dynamic Programming'] },
      { topic: 'bit-manipulation', title: 'Reverse Bits', slug: 'reverse-bits', difficulty: 'Easy', order_index: 4, leetcode_url: 'https://leetcode.com/problems/reverse-bits/', description: 'Reverse bits of a 32-bit unsigned integer.', companies: ['Amazon', 'Google'], patterns: [] },
      { topic: 'bit-manipulation', title: 'Missing Number', slug: 'missing-number', difficulty: 'Easy', order_index: 5, leetcode_url: 'https://leetcode.com/problems/missing-number/', description: 'Find the missing number in range [0, n].', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Bitwise XOR'] },
      { topic: 'bit-manipulation', title: 'Sum of Two Integers', slug: 'sum-of-two-integers', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/sum-of-two-integers/', description: 'Calculate sum of two integers without + or - operators.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
    ];

    for (const problem of problems) {
      const topicId = topicIds[problem.topic];
      if (!topicId) continue;

      const res = await client.query(
        `INSERT INTO problems (topic_id, title, slug, difficulty, order_index, leetcode_url, description)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title
         RETURNING id`,
        [topicId, problem.title, problem.slug, problem.difficulty, problem.order_index, problem.leetcode_url, problem.description]
      );
      const problemId = res.rows[0].id;

      // Insert company tags
      for (const company of (problem.companies || [])) {
        const tagId = tagIds[company];
        if (tagId) {
          await client.query(
            `INSERT INTO problem_tags (problem_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [problemId, tagId]
          );
        }
      }

      // Insert pattern tags
      for (const pattern of (problem.patterns || [])) {
        const tagId = tagIds[pattern];
        if (tagId) {
          await client.query(
            `INSERT INTO problem_tags (problem_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [problemId, tagId]
          );
        }
      }
    }

    await client.query('COMMIT');
    console.log('✅ Seed completed — topics, problems, tags all inserted');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

seed();
// This file has additional problems - run seed_extra.js instead
