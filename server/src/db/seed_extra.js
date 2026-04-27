const pool = require('../config/db');

const seed_extra = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Fetch all tag IDs
    const allTags = await client.query(`SELECT id, name FROM tags`);
    const tagIds = {};
    allTags.rows.forEach(t => { tagIds[t.name] = t.id; });

    // Fetch topic IDs
    const allTopics = await client.query(`SELECT id, slug FROM topics`);
    const topicIds = {};
    allTopics.rows.forEach(t => { topicIds[t.slug] = t.id; });

    const problems = [
      // ── SORTING ──────────────────────────────────────────
      { topic: 'sorting', title: 'Sort an Array', slug: 'sort-an-array', difficulty: 'Medium', order_index: 1, leetcode_url: 'https://leetcode.com/problems/sort-an-array/', description: 'Sort an array of integers using merge sort or heap sort.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'sorting', title: 'Merge Sorted Array', slug: 'merge-sorted-array', difficulty: 'Easy', order_index: 2, leetcode_url: 'https://leetcode.com/problems/merge-sorted-array/', description: 'Merge two sorted arrays into one sorted array in-place.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Two Pointers'] },
      { topic: 'sorting', title: 'Kth Largest Element in an Array', slug: 'kth-largest-element', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', description: 'Find kth largest element using quickselect algorithm.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Top K Elements'] },
      { topic: 'sorting', title: 'Sort Colors (Dutch National Flag)', slug: 'sort-colors-dnf', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/sort-colors/', description: 'Sort array of 0s, 1s, 2s in one pass without extra space.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Two Pointers'] },
      { topic: 'sorting', title: 'Largest Number', slug: 'largest-number', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/largest-number/', description: 'Arrange numbers to form the largest possible number.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Greedy'] },
      { topic: 'sorting', title: 'Meeting Rooms II', slug: 'meeting-rooms-ii', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/meeting-rooms-ii/', description: 'Find minimum number of conference rooms required.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Uber'], patterns: ['Merge Intervals', 'Top K Elements'] },
      { topic: 'sorting', title: 'Count Inversions', slug: 'count-inversions', difficulty: 'Hard', order_index: 7, leetcode_url: 'https://practice.geeksforgeeks.org/problems/inversion-of-array-1587115620/1', description: 'Count number of inversions in array using merge sort.', companies: ['Amazon', 'Google', 'Goldman Sachs'], patterns: [] },
      { topic: 'sorting', title: 'Wiggle Sort II', slug: 'wiggle-sort-ii', difficulty: 'Medium', order_index: 8, leetcode_url: 'https://leetcode.com/problems/wiggle-sort-ii/', description: 'Reorder array such that nums[0] < nums[1] > nums[2] < nums[3]...', companies: ['Google', 'Amazon'], patterns: ['Greedy'] },

      // ── HASHING ──────────────────────────────────────────
      { topic: 'hashing', title: 'Two Sum', slug: 'two-sum-hash', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/two-sum/', description: 'Find two numbers that add to target using a hash map for O(n).', companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Apple'], patterns: [] },
      { topic: 'hashing', title: 'Group Anagrams', slug: 'group-anagrams-hash', difficulty: 'Medium', order_index: 2, leetcode_url: 'https://leetcode.com/problems/group-anagrams/', description: 'Group strings that are anagrams of each other using hash map.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: [] },
      { topic: 'hashing', title: 'Top K Frequent Elements', slug: 'top-k-frequent-elements', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/top-k-frequent-elements/', description: 'Return k most frequent elements using frequency map.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Top K Elements'] },
      { topic: 'hashing', title: 'Longest Consecutive Sequence', slug: 'longest-consecutive-sequence', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/longest-consecutive-sequence/', description: 'Find length of longest consecutive sequence in O(n) using HashSet.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: [] },
      { topic: 'hashing', title: 'Subarray Sum Equals K', slug: 'subarray-sum-equals-k', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/subarray-sum-equals-k/', description: 'Count subarrays with sum equal to k using prefix sum + hash map.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Facebook'], patterns: ['Prefix Sum'] },
      { topic: 'hashing', title: '4Sum II', slug: '4sum-ii', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/4sum-ii/', description: 'Count tuples from 4 arrays that sum to zero using hash map.', companies: ['Amazon', 'Google'], patterns: [] },
      { topic: 'hashing', title: 'Ransom Note', slug: 'ransom-note', difficulty: 'Easy', order_index: 7, leetcode_url: 'https://leetcode.com/problems/ransom-note/', description: 'Check if ransom note can be constructed from magazine letters.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'hashing', title: 'Isomorphic Strings', slug: 'isomorphic-strings', difficulty: 'Easy', order_index: 8, leetcode_url: 'https://leetcode.com/problems/isomorphic-strings/', description: 'Check if two strings are isomorphic using two hash maps.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },

      // ── PREFIX SUM ────────────────────────────────────────
      { topic: 'prefix-sum', title: 'Running Sum of 1d Array', slug: 'running-sum-1d-array', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/running-sum-of-1d-array/', description: 'Compute prefix sums of an array. Foundation of prefix sum technique.', companies: ['Amazon', 'Google'], patterns: ['Prefix Sum'] },
      { topic: 'prefix-sum', title: 'Range Sum Query - Immutable', slug: 'range-sum-query-immutable', difficulty: 'Easy', order_index: 2, leetcode_url: 'https://leetcode.com/problems/range-sum-query-immutable/', description: 'Answer multiple range sum queries efficiently using prefix sums.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Prefix Sum'] },
      { topic: 'prefix-sum', title: 'Subarray Sum Equals K', slug: 'subarray-sum-k-prefix', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/subarray-sum-equals-k/', description: 'Count subarrays with sum equal to k using prefix sum + hash map.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Prefix Sum'] },
      { topic: 'prefix-sum', title: 'Product of Array Except Self', slug: 'product-array-except-self-prefix', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/product-of-array-except-self/', description: 'Solve using prefix and suffix products without division.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Apple'], patterns: ['Prefix Sum'] },
      { topic: 'prefix-sum', title: 'Find Pivot Index', slug: 'find-pivot-index', difficulty: 'Easy', order_index: 5, leetcode_url: 'https://leetcode.com/problems/find-pivot-index/', description: 'Find index where left sum equals right sum using prefix sums.', companies: ['Amazon', 'Google'], patterns: ['Prefix Sum'] },
      { topic: 'prefix-sum', title: 'Count Number of Nice Subarrays', slug: 'count-nice-subarrays', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/count-number-of-nice-subarrays/', description: 'Count subarrays with exactly k odd numbers using prefix sum.', companies: ['Amazon', 'Google'], patterns: ['Prefix Sum'] },
      { topic: 'prefix-sum', title: 'Maximum Size Subarray Sum Equals k', slug: 'max-size-subarray-sum-k', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/', description: 'Find longest subarray with sum equal to k.', companies: ['Amazon', 'Google', 'Meta'], patterns: ['Prefix Sum'] },

      // ── QUEUE & DEQUE ─────────────────────────────────────
      { topic: 'queue-deque', title: 'Implement Queue using Stacks', slug: 'implement-queue-using-stacks', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/implement-queue-using-stacks/', description: 'Implement a FIFO queue using only two stacks.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'queue-deque', title: 'Implement Stack using Queues', slug: 'implement-stack-using-queues', difficulty: 'Easy', order_index: 2, leetcode_url: 'https://leetcode.com/problems/implement-stack-using-queues/', description: 'Implement a LIFO stack using only queues.', companies: ['Amazon', 'Google'], patterns: [] },
      { topic: 'queue-deque', title: 'Sliding Window Maximum', slug: 'sliding-window-max-deque', difficulty: 'Hard', order_index: 3, leetcode_url: 'https://leetcode.com/problems/sliding-window-maximum/', description: 'Find maximum in each sliding window using monotonic deque.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['Sliding Window', 'Monotonic Stack'] },
      { topic: 'queue-deque', title: 'Design Circular Queue', slug: 'design-circular-queue', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/design-circular-queue/', description: 'Design a circular queue with fixed size using array.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'queue-deque', title: 'Number of Recent Calls', slug: 'number-of-recent-calls', difficulty: 'Easy', order_index: 5, leetcode_url: 'https://leetcode.com/problems/number-of-recent-calls/', description: 'Count requests in last 3000ms using a queue.', companies: ['Amazon', 'Google'], patterns: [] },
      { topic: 'queue-deque', title: 'First Non-Repeating Character in Stream', slug: 'first-non-repeating-char-stream', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://practice.geeksforgeeks.org/problems/first-non-repeating-character-in-a-stream1216/1', description: 'Find first non-repeating character at each point in a stream using queue + hash map.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'queue-deque', title: 'Task Scheduler', slug: 'task-scheduler-queue', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/task-scheduler/', description: 'Minimum intervals to execute all tasks with cooldown using queue.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Greedy'] },

      // ── TRIES ─────────────────────────────────────────────
      { topic: 'tries', title: 'Implement Trie (Prefix Tree)', slug: 'implement-trie', difficulty: 'Medium', order_index: 1, leetcode_url: 'https://leetcode.com/problems/implement-trie-prefix-tree/', description: 'Implement insert, search, and startsWith methods for a trie.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: [] },
      { topic: 'tries', title: 'Design Add and Search Words Data Structure', slug: 'add-search-words', difficulty: 'Medium', order_index: 2, leetcode_url: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/', description: 'Implement a word dictionary supporting wildcard search using trie + DFS.', companies: ['Google', 'Amazon', 'Microsoft'], patterns: ['DFS'] },
      { topic: 'tries', title: 'Word Search II', slug: 'word-search-ii', difficulty: 'Hard', order_index: 3, leetcode_url: 'https://leetcode.com/problems/word-search-ii/', description: 'Find all words from a dictionary in a board using trie + backtracking.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['DFS'] },
      { topic: 'tries', title: 'Maximum XOR of Two Numbers', slug: 'maximum-xor-two-numbers', difficulty: 'Medium', order_index: 4, leetcode_url: 'https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/', description: 'Find maximum XOR of two numbers using binary trie.', companies: ['Google', 'Amazon'], patterns: ['Bitwise XOR'] },
      { topic: 'tries', title: 'Replace Words', slug: 'replace-words', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/replace-words/', description: 'Replace words in sentence with shortest root from dictionary using trie.', companies: ['Google', 'Amazon'], patterns: [] },
      { topic: 'tries', title: 'Palindrome Pairs', slug: 'palindrome-pairs', difficulty: 'Hard', order_index: 6, leetcode_url: 'https://leetcode.com/problems/palindrome-pairs/', description: 'Find pairs of words that form palindromes when concatenated.', companies: ['Google', 'Amazon', 'Uber'], patterns: [] },
      { topic: 'tries', title: 'Longest Word in Dictionary', slug: 'longest-word-dictionary', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/longest-word-in-dictionary/', description: 'Find longest word that can be built one character at a time using trie.', companies: ['Google', 'Amazon'], patterns: [] },

      // ── MATH & NUMBER THEORY ─────────────────────────────
      { topic: 'math', title: 'Palindrome Number', slug: 'palindrome-number', difficulty: 'Easy', order_index: 1, leetcode_url: 'https://leetcode.com/problems/palindrome-number/', description: 'Check if an integer is a palindrome without converting to string.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'math', title: 'Reverse Integer', slug: 'reverse-integer', difficulty: 'Medium', order_index: 2, leetcode_url: 'https://leetcode.com/problems/reverse-integer/', description: 'Reverse digits of an integer handling overflow.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'math', title: 'Count Primes', slug: 'count-primes', difficulty: 'Medium', order_index: 3, leetcode_url: 'https://leetcode.com/problems/count-primes/', description: 'Count primes less than n using Sieve of Eratosthenes.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'math', title: 'Power of Two', slug: 'power-of-two', difficulty: 'Easy', order_index: 4, leetcode_url: 'https://leetcode.com/problems/power-of-two/', description: 'Determine if a number is a power of two using bit manipulation.', companies: ['Amazon', 'Google'], patterns: ['Bitwise XOR'] },
      { topic: 'math', title: 'Excel Sheet Column Number', slug: 'excel-sheet-column-number', difficulty: 'Easy', order_index: 5, leetcode_url: 'https://leetcode.com/problems/excel-sheet-column-number/', description: 'Convert Excel column title to its corresponding number.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: [] },
      { topic: 'math', title: 'Happy Number', slug: 'happy-number', difficulty: 'Easy', order_index: 6, leetcode_url: 'https://leetcode.com/problems/happy-number/', description: 'Detect if a number is happy using cycle detection.', companies: ['Amazon', 'Google'], patterns: ['Fast & Slow Pointers'] },
      { topic: 'math', title: 'GCD of Strings', slug: 'gcd-of-strings', difficulty: 'Easy', order_index: 7, leetcode_url: 'https://leetcode.com/problems/greatest-common-divisor-of-strings/', description: 'Find largest string that divides both strings using GCD concept.', companies: ['Google', 'Amazon'], patterns: [] },
      { topic: 'math', title: 'Pow(x, n)', slug: 'pow-x-n', difficulty: 'Medium', order_index: 8, leetcode_url: 'https://leetcode.com/problems/powx-n/', description: 'Implement fast power using binary exponentiation.', companies: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs'], patterns: [] },
      { topic: 'math', title: 'Sqrt(x)', slug: 'sqrt-x', difficulty: 'Easy', order_index: 9, leetcode_url: 'https://leetcode.com/problems/sqrtx/', description: 'Compute integer square root using binary search.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Binary Search'] },
      { topic: 'math', title: 'Roman to Integer', slug: 'roman-to-integer', difficulty: 'Easy', order_index: 10, leetcode_url: 'https://leetcode.com/problems/roman-to-integer/', description: 'Convert Roman numeral to integer using hash map.', companies: ['Amazon', 'Google', 'Microsoft', 'Adobe'], patterns: [] },
      { topic: 'math', title: 'Integer to Roman', slug: 'integer-to-roman', difficulty: 'Medium', order_index: 11, leetcode_url: 'https://leetcode.com/problems/integer-to-roman/', description: 'Convert integer to Roman numeral using greedy approach.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Greedy'] },
      { topic: 'math', title: 'Factorial Trailing Zeroes', slug: 'factorial-trailing-zeroes', difficulty: 'Medium', order_index: 12, leetcode_url: 'https://leetcode.com/problems/factorial-trailing-zeroes/', description: 'Count trailing zeroes in n! by counting factors of 5.', companies: ['Amazon', 'Google', 'Microsoft', 'Goldman Sachs'], patterns: [] },
    ];

    for (const problem of problems) {
      const topicId = topicIds[problem.topic];
      if (!topicId) {
        console.log(`⚠️  Topic not found: ${problem.topic}`);
        continue;
      }

      const res = await client.query(
        `INSERT INTO problems (topic_id, title, slug, difficulty, order_index, leetcode_url, description)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title
         RETURNING id`,
        [topicId, problem.title, problem.slug, problem.difficulty, problem.order_index, problem.leetcode_url, problem.description]
      );
      const problemId = res.rows[0].id;

      for (const company of (problem.companies || [])) {
        const tagId = tagIds[company];
        if (tagId) {
          await client.query(
            `INSERT INTO problem_tags (problem_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [problemId, tagId]
          );
        }
      }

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
    console.log('✅ Extra seed completed — Sorting, Hashing, Prefix Sum, Queue, Tries, Math problems added');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Extra seed failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

seed_extra();
