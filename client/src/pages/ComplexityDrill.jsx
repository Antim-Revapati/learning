import { useState } from 'react';
import api from '../utils/api';
import { Brain, CheckCircle2, XCircle, RefreshCw, BarChart2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './ComplexityDrill.css';

const DRILLS = [
  {
    id: 1,
    code: `for (let i = 0; i < n; i++) {
  console.log(i);
}`,
    time: 'O(n)', space: 'O(1)',
    explanation: 'Single loop runs n times → O(n). Only loop variable stored → O(1).',
  },
  {
    id: 2,
    code: `for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    console.log(i, j);
  }
}`,
    time: 'O(n²)', space: 'O(1)',
    explanation: 'Nested loops: outer n × inner n = n² operations.',
  },
  {
    id: 3,
    code: `function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    let mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    time: 'O(log n)', space: 'O(1)',
    explanation: 'Search space halves each iteration → O(log n). Only 3 pointers → O(1).',
  },
  {
    id: 4,
    code: `function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}`,
    time: 'O(n log n)', space: 'O(n)',
    explanation: 'T(n) = 2T(n/2) + O(n) → O(n log n) by Master Theorem. Merge needs O(n) extra space.',
  },
  {
    id: 5,
    code: `function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}`,
    time: 'O(2ⁿ)', space: 'O(n)',
    explanation: 'Each call branches into 2 → exponential tree of calls. Call stack depth is n → O(n) space.',
  },
  {
    id: 6,
    code: `function hasDuplicate(arr) {
  const seen = new Set();
  for (const num of arr) {
    if (seen.has(num)) return true;
    seen.add(num);
  }
  return false;
}`,
    time: 'O(n)', space: 'O(n)',
    explanation: 'One pass through array → O(n). Set can hold up to n elements → O(n) space.',
  },
  {
    id: 7,
    code: `function twoSum(nums, target) {
  const map = {};
  for (let i = 0; i < nums.length; i++) {
    const comp = target - nums[i];
    if (map[comp] !== undefined) return [map[comp], i];
    map[nums[i]] = i;
  }
}`,
    time: 'O(n)', space: 'O(n)',
    explanation: 'Single pass → O(n). HashMap stores up to n entries → O(n).',
  },
  {
    id: 8,
    code: `function quickSort(arr, lo = 0, hi = arr.length - 1) {
  if (lo >= hi) return;
  const pivot = partition(arr, lo, hi);
  quickSort(arr, lo, pivot - 1);
  quickSort(arr, pivot + 1, hi);
}`,
    time: 'O(n log n) avg, O(n²) worst', space: 'O(log n)',
    explanation: 'Average: balanced partitions → O(n log n). Worst: sorted array as pivot → O(n²). Stack depth O(log n) avg.',
  },
  {
    id: 9,
    code: `function maxSubarray(nums) {
  let maxSum = nums[0], curr = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    maxSum = Math.max(maxSum, curr);
  }
  return maxSum;
}`,
    time: 'O(n)', space: 'O(1)',
    explanation: "Kadane's algorithm — one pass, two variables. O(n) time, O(1) space.",
  },
  {
    id: 10,
    code: `function dfs(graph, node, visited = new Set()) {
  visited.add(node);
  for (const neighbor of graph[node]) {
    if (!visited.has(neighbor)) {
      dfs(graph, neighbor, visited);
    }
  }
}`,
    time: 'O(V + E)', space: 'O(V)',
    explanation: 'Visit every vertex once + traverse every edge → O(V+E). Visited set + call stack = O(V).',
  },
  {
    id: 11,
    code: `function matrixMultiply(A, B) {
  const n = A.length;
  const result = Array(n).fill(0).map(() => Array(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      for (let k = 0; k < n; k++)
        result[i][j] += A[i][k] * B[k][j];
  return result;
}`,
    time: 'O(n³)', space: 'O(n²)',
    explanation: 'Three nested loops each 0..n → n³ operations. Result matrix is n×n → O(n²) space.',
  },
  {
    id: 12,
    code: `function countBits(n) {
  let count = 0;
  while (n > 0) {
    count += n & 1;
    n >>= 1;
  }
  return count;
}`,
    time: 'O(log n)', space: 'O(1)',
    explanation: 'Loop runs once per bit in n. n has log₂(n) bits → O(log n). Constant variables → O(1).',
  },
];

const COMPLEXITY_OPTIONS = [
  'O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)',
  'O(n log n) avg, O(n²) worst', 'O(V + E)', 'O(n²) avg, O(n) best',
];

const SPACE_OPTIONS = ['O(1)', 'O(log n)', 'O(n)', 'O(n²)', 'O(V)'];

const ComplexityDrill = () => {
  const [current, setCurrent] = useState(0);
  const [timeGuess, setTimeGuess] = useState('');
  const [spaceGuess, setSpaceGuess] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState({ time: false, space: false });
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [shuffled] = useState(() => [...DRILLS].sort(() => Math.random() - 0.5));

  const drill = shuffled[current % shuffled.length];

  const handleSubmit = async () => {
    if (!timeGuess || !spaceGuess) return toast.error('Select both time and space complexity');

    const timeCorrect = timeGuess === drill.time;
    const spaceCorrect = spaceGuess === drill.space;
    setCorrect({ time: timeCorrect, space: spaceCorrect });
    setSubmitted(true);

    const bothCorrect = timeCorrect && spaceCorrect;
    setScore(s => ({ correct: s.correct + (bothCorrect ? 1 : 0), total: s.total + 1 }));

    // Log to backend
    try {
      await api.post('/complexity-drill', {
        code_snippet: drill.code,
        correct_time: drill.time,
        correct_space: drill.space,
        user_time: timeGuess,
        user_space: spaceGuess,
        is_correct: bothCorrect,
      });
    } catch {}
  };

  const handleNext = () => {
    setCurrent(c => c + 1);
    setTimeGuess('');
    setSpaceGuess('');
    setSubmitted(false);
    setCorrect({ time: false, space: false });
  };

  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <div className="drill-page">
      <div className="page-header">
        <div>
          <h1>Complexity Drill</h1>
          <p className="page-subtitle">Guess time & space complexity — most candidates fail this in FAANG</p>
        </div>
        {score.total > 0 && (
          <div className="drill-score">
            <BarChart2 size={16} color="var(--accent)" />
            <span>{score.correct}/{score.total} correct ({accuracy}%)</span>
          </div>
        )}
      </div>

      <div className="drill-card card">
        <div className="drill-code-block">
          <div className="drill-code-header">
            <span>Question {(current % shuffled.length) + 1} of {shuffled.length}</span>
            <div className="drill-progress-bar">
              <div className="drill-progress-fill" style={{ width: `${((current % shuffled.length) + 1) / shuffled.length * 100}%` }} />
            </div>
          </div>
          <pre className="drill-code">{drill.code}</pre>
        </div>

        <div className="drill-questions">
          <div className="drill-question">
            <label>Time Complexity</label>
            <div className="drill-options">
              {COMPLEXITY_OPTIONS.map(opt => (
                <button
                  key={opt}
                  disabled={submitted}
                  className={`drill-opt ${timeGuess === opt ? 'selected' : ''} ${
                    submitted && opt === drill.time ? 'correct' :
                    submitted && timeGuess === opt && opt !== drill.time ? 'wrong' : ''
                  }`}
                  onClick={() => !submitted && setTimeGuess(opt)}
                >
                  {submitted && opt === drill.time && <CheckCircle2 size={12} />}
                  {submitted && timeGuess === opt && opt !== drill.time && <XCircle size={12} />}
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="drill-question">
            <label>Space Complexity</label>
            <div className="drill-options">
              {SPACE_OPTIONS.map(opt => (
                <button
                  key={opt}
                  disabled={submitted}
                  className={`drill-opt ${spaceGuess === opt ? 'selected' : ''} ${
                    submitted && opt === drill.space ? 'correct' :
                    submitted && spaceGuess === opt && opt !== drill.space ? 'wrong' : ''
                  }`}
                  onClick={() => !submitted && setSpaceGuess(opt)}
                >
                  {submitted && opt === drill.space && <CheckCircle2 size={12} />}
                  {submitted && spaceGuess === opt && opt !== drill.space && <XCircle size={12} />}
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {submitted && (
          <div className={`drill-result ${correct.time && correct.space ? 'correct' : 'wrong'}`}>
            <div className="drill-result-header">
              {correct.time && correct.space
                ? <><CheckCircle2 size={16} /> Perfect! Both correct!</>
                : <><XCircle size={16} /> Not quite — here's why:</>}
            </div>
            <p className="drill-explanation">{drill.explanation}</p>
            <div className="drill-answer-row">
              <span>Time: <strong>{drill.time}</strong></span>
              <span>Space: <strong>{drill.space}</strong></span>
            </div>
            <button className="btn btn-primary btn-sm" onClick={handleNext}>
              <RefreshCw size={13} /> Next Question
            </button>
          </div>
        )}

        {!submitted && (
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!timeGuess || !spaceGuess}>
            <Brain size={16} /> Submit Answer
          </button>
        )}
      </div>

      <div className="drill-tip card">
        <h3>💡 How to think about complexity</h3>
        <ul>
          <li>One loop → O(n), nested loops → O(n²), halving → O(log n)</li>
          <li>Recursion: draw the call tree, count nodes</li>
          <li>Space = extra memory used (not input size)</li>
          <li>Recursive call stack counts as space</li>
          <li>Hash maps, arrays, sets all cost O(n) space</li>
        </ul>
      </div>
    </div>
  );
};

export default ComplexityDrill;
