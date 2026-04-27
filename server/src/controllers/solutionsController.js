const pool = require('../config/db');

const getSolutionsByProblem = async (req, res) => {
  const { problemSlug } = req.params;
  const userId = req.user.id;

  try {
    const problem = await pool.query('SELECT id FROM problems WHERE slug = $1', [problemSlug]);
    if (problem.rows.length === 0) return res.status(404).json({ error: 'Problem not found' });

    const solutions = await pool.query(`
      SELECT s.*,
        json_agg(
          jsonb_build_object(
            'id', ct.id,
            'line_number', ct.line_number,
            'anchor_text', ct.anchor_text,
            'note', ct.note
          ) ORDER BY ct.line_number
        ) FILTER (WHERE ct.id IS NOT NULL) as tooltips
      FROM solutions s
      LEFT JOIN code_tooltips ct ON ct.solution_id = s.id
      WHERE s.problem_id = $1 AND s.user_id = $2
      GROUP BY s.id
      ORDER BY s.created_at
    `, [problem.rows[0].id, userId]);

    res.json(solutions.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const createSolution = async (req, res) => {
  const { problemSlug } = req.params;
  const { title, code, language, approach, time_complexity, space_complexity } = req.body;
  const userId = req.user.id;

  try {
    const problem = await pool.query('SELECT id FROM problems WHERE slug = $1', [problemSlug]);
    if (problem.rows.length === 0) return res.status(404).json({ error: 'Problem not found' });

    const result = await pool.query(`
      INSERT INTO solutions (problem_id, user_id, title, code, language, approach, time_complexity, space_complexity)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *
    `, [problem.rows[0].id, userId, title || 'My Solution', code, language || 'javascript', approach, time_complexity, space_complexity]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateSolution = async (req, res) => {
  const { solutionId } = req.params;
  const { title, code, language, approach, time_complexity, space_complexity } = req.body;
  const userId = req.user.id;

  try {
    const result = await pool.query(`
      UPDATE solutions SET
        title = COALESCE($1, title),
        code = COALESCE($2, code),
        language = COALESCE($3, language),
        approach = COALESCE($4, approach),
        time_complexity = COALESCE($5, time_complexity),
        space_complexity = COALESCE($6, space_complexity),
        updated_at = NOW()
      WHERE id = $7 AND user_id = $8 RETURNING *
    `, [title, code, language, approach, time_complexity, space_complexity, solutionId, userId]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Solution not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteSolution = async (req, res) => {
  const { solutionId } = req.params;
  const userId = req.user.id;

  try {
    await pool.query('DELETE FROM solutions WHERE id = $1 AND user_id = $2', [solutionId, userId]);
    res.json({ message: 'Solution deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// ── TOOLTIPS ──────────────────────────────────────────────

const addTooltip = async (req, res) => {
  const { solutionId } = req.params;
  const { line_number, anchor_text, note } = req.body;
  const userId = req.user.id;

  try {
    const solution = await pool.query('SELECT id FROM solutions WHERE id = $1 AND user_id = $2', [solutionId, userId]);
    if (solution.rows.length === 0) return res.status(404).json({ error: 'Solution not found' });

    const result = await pool.query(`
      INSERT INTO code_tooltips (solution_id, line_number, anchor_text, note)
      VALUES ($1, $2, $3, $4) RETURNING *
    `, [solutionId, line_number, anchor_text, note]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateTooltip = async (req, res) => {
  const { tooltipId } = req.params;
  const { note, anchor_text } = req.body;

  try {
    const result = await pool.query(`
      UPDATE code_tooltips SET
        note = COALESCE($1, note),
        anchor_text = COALESCE($2, anchor_text),
        updated_at = NOW()
      WHERE id = $3 RETURNING *
    `, [note, anchor_text, tooltipId]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Tooltip not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteTooltip = async (req, res) => {
  const { tooltipId } = req.params;
  try {
    await pool.query('DELETE FROM code_tooltips WHERE id = $1', [tooltipId]);
    res.json({ message: 'Tooltip deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getSolutionsByProblem, createSolution, updateSolution, deleteSolution,
  addTooltip, updateTooltip, deleteTooltip
};
