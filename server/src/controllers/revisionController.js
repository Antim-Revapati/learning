const pool = require('../config/db');

const sendTelegramMessage = async (chatId, message) => {
  if (!process.env.TELEGRAM_BOT_TOKEN) return false;
  try {
    const TelegramBot = require('node-telegram-bot-api');
    const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN);
    await bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    return true;
  } catch (err) {
    console.error('Telegram send failed:', err.message);
    return false;
  }
};

const formatRevisionMessage = (period, problems) => {
  const periodLabel = { daily: 'Yesterday', weekly: 'This Week', monthly: 'This Month' }[period];
  if (!problems.length) return `📚 *DSA Revision — ${periodLabel}*\n\nNo problems solved yet. Keep going! 💪`;

  const byTopic = problems.reduce((acc, p) => {
    if (!acc[p.topic_name]) acc[p.topic_name] = [];
    acc[p.topic_name].push(p);
    return acc;
  }, {});

  let msg = `📚 *DSA Revision — ${periodLabel}*\n✅ *${problems.length} problems solved*\n\n`;
  for (const [topic, probs] of Object.entries(byTopic)) {
    msg += `*${topic}*\n`;
    probs.forEach(p => {
      const emoji = p.difficulty === 'Easy' ? '🟢' : p.difficulty === 'Medium' ? '🟡' : '🔴';
      msg += `${emoji} ${p.title}\n`;
    });
    msg += '\n';
  }
  msg += `_Keep revising — spaced repetition is key!_ 🧠`;
  return msg;
};

const sendRevision = async (req, res) => {
  const { period } = req.params;
  const userId = req.user.id;

  const validPeriods = ['daily', 'weekly', 'monthly'];
  if (!validPeriods.includes(period)) return res.status(400).json({ error: 'Invalid period' });

  const intervalMap = { daily: '1 day', weekly: '7 days', monthly: '30 days' };

  try {
    const user = await pool.query('SELECT telegram_chat_id FROM users WHERE id = $1', [userId]);
    const problems = await pool.query(`
      SELECT p.title, p.difficulty, t.name as topic_name
      FROM user_progress up
      JOIN problems p ON p.id = up.problem_id
      JOIN topics t ON t.id = p.topic_id
      WHERE up.user_id = $1 AND up.status = 'solved'
        AND up.solved_at >= NOW() - ($2)::INTERVAL
      ORDER BY t.order_index, p.order_index
    `, [userId, intervalMap[period]]);

    const message = formatRevisionMessage(period, problems.rows);
    const chatId = user.rows[0]?.telegram_chat_id;

    let sent = false;
    if (chatId && process.env.TELEGRAM_BOT_TOKEN) {
      sent = await sendTelegramMessage(chatId, message);
    }

    await pool.query(
      `INSERT INTO revision_log (user_id, period, problem_ids) VALUES ($1, $2, $3)`,
      [userId, period, JSON.stringify(problems.rows.map(p => p.id))]
    );

    res.json({
      message: sent ? 'Sent to Telegram' : 'Revision summary ready (Telegram not configured)',
      count: problems.rows.length,
      telegram_sent: sent,
      summary: message,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate revision' });
  }
};

const getRevisionHistory = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `SELECT * FROM revision_log WHERE user_id = $1 ORDER BY sent_at DESC LIMIT 30`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { sendRevision, getRevisionHistory };
