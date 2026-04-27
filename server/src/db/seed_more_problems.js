const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const allTags = await client.query(`SELECT id, name FROM tags`);
    const tagIds = {};
    allTags.rows.forEach(t => { tagIds[t.name] = t.id; });

    const allTopics = await client.query(`SELECT id, slug FROM topics`);
    const topicIds = {};
    allTopics.rows.forEach(t => { topicIds[t.slug] = t.id; });

    const problems = [
      // TWO POINTERS (adding 6 more)
      { topic: 'two-pointers', title: 'Trapping Rain Water', slug: 'trapping-rain-water-tp', difficulty: 'Hard', order_index: 5, leetcode_url: 'https://leetcode.com/problems/trapping-rain-water/', description: 'Compute how much water can be trapped using two pointer approach.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['Two Pointers'] },
      { topic: 'two-pointers', title: 'Minimum Size Subarray Sum', slug: 'minimum-size-subarray-sum', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/minimum-size-subarray-sum/', description: 'Find minimum length subarray with sum >= target.', companies: ['Amazon', 'Google'], patterns: ['Two Pointers', 'Sliding Window'] },
      { topic: 'two-pointers', title: 'Boats to Save People', slug: 'boats-to-save-people', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/boats-to-save-people/', description: 'Find minimum boats needed using greedy two pointer.', companies: ['Amazon', 'Google'], patterns: ['Two Pointers', 'Greedy'] },
      { topic: 'two-pointers', title: 'Squares of Sorted Array', slug: 'squares-of-sorted-array', difficulty: 'Easy', order_index: 8, leetcode_url: 'https://leetcode.com/problems/squares-of-a-sorted-array/', description: 'Return squares of sorted array in sorted order.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Two Pointers'] },
      { topic: 'two-pointers', title: 'Partition Array According to Given Pivot', slug: 'partition-array-pivot', difficulty: 'Medium', order_index: 9, leetcode_url: 'https://leetcode.com/problems/partition-array-according-to-given-pivot/', description: 'Rearrange array with elements less than, equal to, greater than pivot.', companies: ['Amazon', 'Google'], patterns: ['Two Pointers'] },
      { topic: 'two-pointers', title: 'Number of Subsequences That Satisfy Conditions', slug: 'number-of-subsequences', difficulty: 'Medium', order_index: 10, leetcode_url: 'https://leetcode.com/problems/number-of-subsequences-that-satisfy-the-given-sum-condition/', description: 'Count subsequences where max + min <= target.', companies: ['Google', 'Amazon'], patterns: ['Two Pointers', 'Binary Search'] },

      // SLIDING WINDOW (adding 6 more)
      { topic: 'sliding-window', title: 'Fruit Into Baskets', slug: 'fruit-into-baskets', difficulty: 'Medium', order_index: 5, leetcode_url: 'https://leetcode.com/problems/fruit-into-baskets/', description: 'Find longest subarray with at most 2 distinct values.', companies: ['Amazon', 'Google'], patterns: ['Sliding Window'] },
      { topic: 'sliding-window', title: 'Max Consecutive Ones III', slug: 'max-consecutive-ones-iii', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/max-consecutive-ones-iii/', description: 'Find max consecutive 1s flipping at most k zeros.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Sliding Window'] },
      { topic: 'sliding-window', title: 'Minimum Window Substring', slug: 'minimum-window-substring-sw', difficulty: 'Hard', order_index: 7, leetcode_url: 'https://leetcode.com/problems/minimum-window-substring/', description: 'Find minimum window containing all characters of t.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], patterns: ['Sliding Window'] },
      { topic: 'sliding-window', title: 'Find All Anagrams in a String', slug: 'find-all-anagrams', difficulty: 'Medium', order_index: 8, leetcode_url: 'https://leetcode.com/problems/find-all-anagrams-in-a-string/', description: 'Find all start indices of anagrams of p in s.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Sliding Window'] },
      { topic: 'sliding-window', title: 'Substring with Concatenation of All Words', slug: 'substring-concatenation-words', difficulty: 'Hard', order_index: 9, leetcode_url: 'https://leetcode.com/problems/substring-with-concatenation-of-all-words/', description: 'Find all substrings that are concatenations of words.', companies: ['Google', 'Amazon'], patterns: ['Sliding Window'] },
      { topic: 'sliding-window', title: 'Count Subarrays Where Max >= K', slug: 'count-subarrays-max-k', difficulty: 'Medium', order_index: 10, leetcode_url: 'https://leetcode.com/problems/count-subarrays-where-max-element-appears-at-least-k-times/', description: 'Count subarrays containing max element at least k times.', companies: ['Amazon', 'Google'], patterns: ['Sliding Window'] },

      // GREEDY (adding 6 more)
      { topic: 'greedy', title: 'Assign Cookies', slug: 'assign-cookies', difficulty: 'Easy', order_index: 5, leetcode_url: 'https://leetcode.com/problems/assign-cookies/', description: 'Maximize satisfied children by assigning cookies greedily.', companies: ['Amazon', 'Google'], patterns: ['Greedy'] },
      { topic: 'greedy', title: 'Partition Labels', slug: 'partition-labels', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/partition-labels/', description: 'Partition string into as many parts as possible.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Greedy'] },
      { topic: 'greedy', title: 'Non-overlapping Intervals', slug: 'non-overlapping-intervals', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/non-overlapping-intervals/', description: 'Find minimum intervals to remove for non-overlapping.', companies: ['Amazon', 'Google'], patterns: ['Greedy', 'Merge Intervals'] },
      { topic: 'greedy', title: 'Minimum Number of Arrows to Burst Balloons', slug: 'min-arrows-burst-balloons', difficulty: 'Medium', order_index: 8, leetcode_url: 'https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/', description: 'Find minimum arrows needed to burst all balloons.', companies: ['Amazon', 'Google'], patterns: ['Greedy', 'Merge Intervals'] },
      { topic: 'greedy', title: 'Candy', slug: 'candy-greedy', difficulty: 'Hard', order_index: 9, leetcode_url: 'https://leetcode.com/problems/candy/', description: 'Distribute minimum candies satisfying rating constraints.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Greedy'] },
      { topic: 'greedy', title: 'Maximum Subarray Min Product', slug: 'max-subarray-min-product', difficulty: 'Medium', order_index: 10, leetcode_url: 'https://leetcode.com/problems/maximum-subarray-min-product/', description: 'Find subarray with maximum min-product using greedy.', companies: ['Amazon', 'Google'], patterns: ['Greedy', 'Monotonic Stack'] },

      // HEAPS (adding 5 more)
      { topic: 'heaps', title: 'Top K Frequent Words', slug: 'top-k-frequent-words', difficulty: 'Medium', order_index: 6, leetcode_url: 'https://leetcode.com/problems/top-k-frequent-words/', description: 'Find k most frequent words using heap with custom comparator.', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], patterns: ['Top K Elements'] },
      { topic: 'heaps', title: 'Kth Smallest Element in a Sorted Matrix', slug: 'kth-smallest-sorted-matrix', difficulty: 'Medium', order_index: 7, leetcode_url: 'https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/', description: 'Find kth smallest using min-heap or binary search.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Top K Elements', 'Binary Search'] },
      { topic: 'heaps', title: 'Reorganize String', slug: 'reorganize-string', difficulty: 'Medium', order_index: 8, leetcode_url: 'https://leetcode.com/problems/reorganize-string/', description: 'Rearrange string so no two adjacent chars are same.', companies: ['Amazon', 'Google', 'Microsoft'], patterns: ['Top K Elements', 'Greedy'] },
      { topic: 'heaps', title: 'IPO', slug: 'ipo-heap', difficulty: 'Hard', order_index: 9, leetcode_url: 'https://leetcode.com/problems/ipo/', description: 'Maximize capital by choosing projects with two heaps.', companies: ['Amazon', 'Google'], patterns: ['Two Heaps', 'Greedy'] },
      { topic: 'heaps', title: 'K Closest Points to Origin', slug: 'k-closest-points-heap', difficulty: 'Medium', order_index: 10, leetcode_url: 'https://leetcode.com/problems/k-closest-points-to-origin/', description: 'Return k points closest to origin using max heap.', companies: ['Amazon', 'Google', 'Meta'], patterns: ['Top K Elements'] },
    ];

    for (const problem of problems) {
      const topicId = topicIds[problem.topic];
      if (!topicId) continue;

      const res = await client.query(
        `INSERT INTO problems (topic_id, title, slug, difficulty, order_index, leetcode_url, description)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (slug) DO NOTHING RETURNING id`,
        [topicId, problem.title, problem.slug, problem.difficulty, problem.order_index, problem.leetcode_url, problem.description]
      );

      if (!res.rows.length) continue;
      const problemId = res.rows[0].id;

      for (const company of (problem.companies || [])) {
        const tagId = tagIds[company];
        if (tagId) await client.query(`INSERT INTO problem_tags (problem_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [problemId, tagId]);
      }
      for (const pattern of (problem.patterns || [])) {
        const tagId = tagIds[pattern];
        if (tagId) await client.query(`INSERT INTO problem_tags (problem_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [problemId, tagId]);
      }
    }

    await client.query('COMMIT');
    console.log('✅ More problems seeded — Two Pointers, Sliding Window, Greedy, Heaps expanded');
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
