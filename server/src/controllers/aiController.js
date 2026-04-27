const pool = require('../config/db');

// If ANTHROPIC_API_KEY is set, use Claude. Otherwise return null so UI shows manual mode.
const callClaude = async (prompt) => {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'Claude API error');
  return data.content[0].text;
};

// ── HINTS ─────────────────────────────────────────────────

const getHints = async (req, res) => {
  const { slug } = req.params;
  try {
    const problem = await pool.query('SELECT id FROM problems WHERE slug = $1', [slug]);
    if (!problem.rows.length) return res.status(404).json({ error: 'Problem not found' });
    const hints = await pool.query(
      'SELECT * FROM problem_hints WHERE problem_id = $1 ORDER BY hint_order',
      [problem.rows[0].id]
    );
    res.json(hints.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const generateHints = async (req, res) => {
  const { slug } = req.params;
  try {
    const problem = await pool.query('SELECT * FROM problems WHERE slug = $1', [slug]);
    if (!problem.rows.length) return res.status(404).json({ error: 'Problem not found' });
    const p = problem.rows[0];

    const existing = await pool.query(
      'SELECT * FROM problem_hints WHERE problem_id = $1 ORDER BY hint_order', [p.id]
    );
    if (existing.rows.length > 0) return res.json(existing.rows);

    const aiAvailable = !!process.env.ANTHROPIC_API_KEY;

    if (aiAvailable) {
      const prompt = `You are a DSA tutor. Generate exactly 3 progressive hints for this problem.

Problem: ${p.title}
Description: ${p.description}
Difficulty: ${p.difficulty}

Rules:
- Hint 1: Very subtle nudge, don't reveal approach
- Hint 2: Point towards the right data structure or technique
- Hint 3: Almost-approach, stop just before full solution

Respond ONLY with valid JSON, no markdown:
{"hints": ["hint1 text", "hint2 text", "hint3 text"]}`;

      const raw = await callClaude(prompt);
      const clean = raw.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);

      const result = [];
      for (let i = 0; i < parsed.hints.length; i++) {
        const r = await pool.query(
          `INSERT INTO problem_hints (problem_id, hint_order, content, is_ai_generated)
           VALUES ($1, $2, $3, true)
           ON CONFLICT (problem_id, hint_order) DO UPDATE SET content = EXCLUDED.content
           RETURNING *`,
          [p.id, i + 1, parsed.hints[i]]
        );
        result.push(r.rows[0]);
      }
      return res.json(result);
    }

    // No API key — create 3 empty manual hint slots
    const result = [];
    for (let i = 1; i <= 3; i++) {
      const r = await pool.query(
        `INSERT INTO problem_hints (problem_id, hint_order, content, is_ai_generated)
         VALUES ($1, $2, $3, false)
         ON CONFLICT (problem_id, hint_order) DO NOTHING
         RETURNING *`,
        [p.id, i, `Hint ${i} — click edit to write your hint here.`]
      );
      if (r.rows.length) result.push(r.rows[0]);
    }
    const all = await pool.query(
      'SELECT * FROM problem_hints WHERE problem_id = $1 ORDER BY hint_order', [p.id]
    );
    res.json(all.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate hints' });
  }
};

const updateHint = async (req, res) => {
  const { hintId } = req.params;
  const { content } = req.body;
  try {
    const result = await pool.query(
      `UPDATE problem_hints SET content = $1, is_ai_generated = false, updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [content, hintId]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Hint not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// ── APPROACH ──────────────────────────────────────────────

const getApproach = async (req, res) => {
  const { slug } = req.params;
  try {
    const problem = await pool.query('SELECT id FROM problems WHERE slug = $1', [slug]);
    if (!problem.rows.length) return res.status(404).json({ error: 'Problem not found' });
    const approach = await pool.query(
      'SELECT * FROM problem_approaches WHERE problem_id = $1', [problem.rows[0].id]
    );
    res.json(approach.rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const generateApproach = async (req, res) => {
  const { slug } = req.params;
  try {
    const problem = await pool.query('SELECT * FROM problems WHERE slug = $1', [slug]);
    if (!problem.rows.length) return res.status(404).json({ error: 'Problem not found' });
    const p = problem.rows[0];

    const existing = await pool.query(
      'SELECT * FROM problem_approaches WHERE problem_id = $1', [p.id]
    );
    if (existing.rows.length > 0) return res.json(existing.rows[0]);

    const aiAvailable = !!process.env.ANTHROPIC_API_KEY;
    let content;

    if (aiAvailable) {
      const prompt = `You are a DSA tutor. Provide a clear step-by-step approach to solve this problem.

Problem: ${p.title}
Description: ${p.description}
Difficulty: ${p.difficulty}

Write a structured approach guide:
- Start with problem understanding
- Identify the pattern/technique
- Step by step algorithm
- Edge cases to consider
Keep it concise. Use numbered steps. No code.`;
      content = await callClaude(prompt);
    } else {
      content = `Write your approach here.\n\n1. Understand the problem:\n   \n\n2. Identify the pattern:\n   \n\n3. Algorithm steps:\n   \n\n4. Edge cases:\n   `;
    }

    const result = await pool.query(
      `INSERT INTO problem_approaches (problem_id, content, is_ai_generated)
       VALUES ($1, $2, $3)
       ON CONFLICT (problem_id) DO UPDATE SET content = EXCLUDED.content
       RETURNING *`,
      [p.id, content, aiAvailable]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate approach' });
  }
};

const updateApproach = async (req, res) => {
  const { slug } = req.params;
  const { content } = req.body;
  try {
    const problem = await pool.query('SELECT id FROM problems WHERE slug = $1', [slug]);
    if (!problem.rows.length) return res.status(404).json({ error: 'Problem not found' });
    const result = await pool.query(
      `INSERT INTO problem_approaches (problem_id, content, is_ai_generated)
       VALUES ($1, $2, false)
       ON CONFLICT (problem_id) DO UPDATE SET content = $2, is_ai_generated = false, updated_at = NOW()
       RETURNING *`,
      [problem.rows[0].id, content]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// ── COMPLEXITY ────────────────────────────────────────────

const getComplexity = async (req, res) => {
  const { slug } = req.params;
  try {
    const problem = await pool.query('SELECT id FROM problems WHERE slug = $1', [slug]);
    if (!problem.rows.length) return res.status(404).json({ error: 'Problem not found' });
    const result = await pool.query(
      'SELECT * FROM problem_complexity WHERE problem_id = $1', [problem.rows[0].id]
    );
    res.json(result.rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const generateComplexity = async (req, res) => {
  const { slug } = req.params;
  try {
    const problem = await pool.query('SELECT * FROM problems WHERE slug = $1', [slug]);
    if (!problem.rows.length) return res.status(404).json({ error: 'Problem not found' });
    const p = problem.rows[0];

    const existing = await pool.query(
      'SELECT * FROM problem_complexity WHERE problem_id = $1', [p.id]
    );
    if (existing.rows.length > 0) return res.json(existing.rows[0]);

    const aiAvailable = !!process.env.ANTHROPIC_API_KEY;
    let parsed;

    if (aiAvailable) {
      const prompt = `Analyze optimal solution complexity for:
Problem: ${p.title}
Description: ${p.description}

Respond ONLY with valid JSON:
{"time_complexity":"O(?)","time_explanation":"one sentence","space_complexity":"O(?)","space_explanation":"one sentence"}`;
      const raw = await callClaude(prompt);
      const clean = raw.replace(/```json|```/g, '').trim();
      parsed = JSON.parse(clean);
    } else {
      parsed = {
        time_complexity: 'O(?)',
        time_explanation: 'Fill in the time complexity explanation.',
        space_complexity: 'O(?)',
        space_explanation: 'Fill in the space complexity explanation.',
      };
    }

    const result = await pool.query(
      `INSERT INTO problem_complexity (problem_id, time_complexity, time_explanation, space_complexity, space_explanation, is_ai_generated)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (problem_id) DO UPDATE SET
         time_complexity = EXCLUDED.time_complexity, time_explanation = EXCLUDED.time_explanation,
         space_complexity = EXCLUDED.space_complexity, space_explanation = EXCLUDED.space_explanation
       RETURNING *`,
      [p.id, parsed.time_complexity, parsed.time_explanation, parsed.space_complexity, parsed.space_explanation, aiAvailable]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate complexity' });
  }
};

const updateComplexity = async (req, res) => {
  const { slug } = req.params;
  const { time_complexity, time_explanation, space_complexity, space_explanation } = req.body;
  try {
    const problem = await pool.query('SELECT id FROM problems WHERE slug = $1', [slug]);
    if (!problem.rows.length) return res.status(404).json({ error: 'Problem not found' });
    const result = await pool.query(
      `INSERT INTO problem_complexity (problem_id, time_complexity, time_explanation, space_complexity, space_explanation, is_ai_generated)
       VALUES ($1, $2, $3, $4, $5, false)
       ON CONFLICT (problem_id) DO UPDATE SET
         time_complexity = $2, time_explanation = $3,
         space_complexity = $4, space_explanation = $5,
         is_ai_generated = false, updated_at = NOW()
       RETURNING *`,
      [problem.rows[0].id, time_complexity, time_explanation, space_complexity, space_explanation]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// ── QUIZ ──────────────────────────────────────────────────

const getQuiz = async (req, res) => {
  const { slug } = req.params;
  try {
    const problem = await pool.query('SELECT id FROM problems WHERE slug = $1', [slug]);
    if (!problem.rows.length) return res.status(404).json({ error: 'Problem not found' });
    const quiz = await pool.query(
      'SELECT * FROM problem_quizzes WHERE problem_id = $1 ORDER BY type', [problem.rows[0].id]
    );
    res.json(quiz.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const generateQuiz = async (req, res) => {
  const { slug } = req.params;
  try {
    const problem = await pool.query('SELECT * FROM problems WHERE slug = $1', [slug]);
    if (!problem.rows.length) return res.status(404).json({ error: 'Problem not found' });
    const p = problem.rows[0];

    const existing = await pool.query(
      'SELECT * FROM problem_quizzes WHERE problem_id = $1', [p.id]
    );
    if (existing.rows.length > 0) return res.json(existing.rows);

    const aiAvailable = !!process.env.ANTHROPIC_API_KEY;
    let questions;

    if (aiAvailable) {
      const prompt = `Create 3 quiz questions for this DSA problem.

Problem: ${p.title}
Description: ${p.description}
Difficulty: ${p.difficulty}

Create exactly:
1. MCQ about the pattern/concept used
2. Fill-in-the-blank (key line of code with a blank)
3. Complexity identifier

Respond ONLY with valid JSON:
{"questions":[{"type":"mcq","question":"...","options":["A. ...","B. ...","C. ...","D. ..."],"correct_answer":"A","explanation":"..."},{"type":"fill_blank","question":"Complete:\\ncode here\\n_____","options":null,"correct_answer":"answer","explanation":"..."},{"type":"complexity","question":"What is time complexity of:\\nfor(i=0;i<n;i++){}","options":["A. O(1)","B. O(n)","C. O(n²)","D. O(log n)"],"correct_answer":"B","explanation":"..."}]}`;
      const raw = await callClaude(prompt);
      const clean = raw.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      questions = parsed.questions;
    } else {
      questions = [
        {
          type: 'mcq',
          question: `Which technique is best suited to solve "${p.title}"?`,
          options: ['A. Brute force', 'B. Hash Map', 'C. Two Pointers', 'D. Dynamic Programming'],
          correct_answer: 'B',
          explanation: 'Add your explanation here — edit this question to match the actual problem.',
        },
        {
          type: 'fill_blank',
          question: `Complete the key line:\nconst map = new Map();\nfor (const num of nums) {\n  _____\n}`,
          options: null,
          correct_answer: 'map.set(num, (map.get(num) || 0) + 1)',
          explanation: 'Edit this question to match the actual solution.',
        },
        {
          type: 'complexity',
          question: `What is the time complexity?\nfor (let i = 0; i < n; i++) {\n  for (let j = 0; j < n; j++) { }\n}`,
          options: ['A. O(n)', 'B. O(n log n)', 'C. O(n²)', 'D. O(1)'],
          correct_answer: 'C',
          explanation: 'Nested loops each running n times = O(n²).',
        },
      ];
    }

    const result = [];
    for (const q of questions) {
      const r = await pool.query(
        `INSERT INTO problem_quizzes (problem_id, type, question, options, correct_answer, explanation, is_ai_generated)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [p.id, q.type, q.question, JSON.stringify(q.options), q.correct_answer, q.explanation, aiAvailable]
      );
      result.push(r.rows[0]);
    }
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
};

const submitQuizAnswer = async (req, res) => {
  const { quizId } = req.params;
  const { answer } = req.body;
  const userId = req.user.id;
  try {
    const quiz = await pool.query('SELECT * FROM problem_quizzes WHERE id = $1', [quizId]);
    if (!quiz.rows.length) return res.status(404).json({ error: 'Quiz not found' });
    const q = quiz.rows[0];
    const is_correct = answer.trim().toUpperCase() === q.correct_answer.trim().toUpperCase();
    await pool.query(
      `INSERT INTO quiz_attempts (user_id, quiz_id, answer, is_correct) VALUES ($1, $2, $3, $4)`,
      [userId, quizId, answer, is_correct]
    );
    res.json({ is_correct, correct_answer: q.correct_answer, explanation: q.explanation });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getHints, generateHints, updateHint,
  getApproach, generateApproach, updateApproach,
  getComplexity, generateComplexity, updateComplexity,
  getQuiz, generateQuiz, submitQuizAnswer,
};
