import { useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Bell, Send, Calendar, Clock, CalendarDays, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './Revision.css';

const periods = [
  { key: 'daily', label: 'Daily', icon: Clock, desc: 'Problems solved yesterday' },
  { key: 'weekly', label: 'Weekly', icon: Calendar, desc: 'Problems solved this week' },
  { key: 'monthly', label: 'Monthly', icon: CalendarDays, desc: 'Problems solved this month' },
];

const Revision = () => {
  const { user } = useAuth();
  const [sending, setSending] = useState(null);
  const [telegramId, setTelegramId] = useState(user?.telegram_chat_id || '');
  const [savingId, setSavingId] = useState(false);
  const [summary, setSummary] = useState(null);

  const saveTelegramId = async () => {
    setSavingId(true);
    try {
      await api.put('/auth/telegram', { telegram_chat_id: telegramId });
      toast.success('Telegram Chat ID saved!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSavingId(false);
    }
  };

  const sendRevision = async (period) => {
    setSending(period);
    setSummary(null);
    try {
      const res = await api.post(`/revision/${period}`);
      setSummary({ period, ...res.data });
      if (res.data.telegram_sent) {
        toast.success(`Sent ${res.data.count} problems to Telegram!`);
      } else {
        toast.success(`Summary ready — ${res.data.count} problems`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to generate revision');
    } finally {
      setSending(null);
    }
  };

  return (
    <div className="revision-page">
      <div className="page-header">
        <div>
          <h1>Revision</h1>
          <p className="page-subtitle">Spaced repetition — never forget what you learned</p>
        </div>
      </div>

      <div className="revision-cards">
        {periods.map(({ key, label, icon: Icon, desc }) => (
          <div key={key} className="revision-card">
            <div className="revision-card-icon">
              <Icon size={24} color="var(--accent)" />
            </div>
            <h3>{label} Revision</h3>
            <p>{desc}</p>
            <button
              className="btn btn-primary"
              onClick={() => sendRevision(key)}
              disabled={!!sending}
            >
              {sending === key
                ? <span className="spinner" style={{ width: 14, height: 14 }} />
                : <><Send size={14} /> Generate</>
              }
            </button>
          </div>
        ))}
      </div>

      {summary && (
        <div className="card revision-summary">
          <div className="revision-summary-header">
            <CheckCircle2 size={16} color="var(--green)" />
            <h3>{summary.count} problems in your {summary.period} revision</h3>
            {summary.telegram_sent && <span className="ai-badge" style={{ background: 'var(--green-dim)', color: 'var(--green)' }}>Sent to Telegram</span>}
          </div>
          <pre className="revision-summary-text">{summary.summary}</pre>
        </div>
      )}

      <div className="card telegram-setup">
        <div className="telegram-header">
          <Bell size={18} color="var(--accent)" />
          <h2>Telegram Setup <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></h2>
        </div>
        <p className="telegram-desc">
          Connect Telegram to get revision summaries sent directly to your phone.
          <br />1. Message <strong>@userinfobot</strong> on Telegram to get your Chat ID
          <br />2. Create a bot via <strong>@BotFather</strong> and add token to server <code>.env</code>
          <br />3. Paste your Chat ID below
        </p>
        <div className="telegram-input-row">
          <input
            type="text"
            placeholder="Your Telegram Chat ID (e.g. 123456789)"
            value={telegramId}
            onChange={e => setTelegramId(e.target.value)}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary" onClick={saveTelegramId} disabled={savingId}>
            {savingId ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Save'}
          </button>
        </div>
        <p className="telegram-note">Without Telegram, revision summaries still show in-app above.</p>
      </div>

      <div className="card revision-info">
        <h3>How Spaced Repetition Works</h3>
        <p>
          The brain forgets 70% of new information within 24 hours. Reviewing yesterday's problems today,
          last week's problems this week, and last month's problems this month moves concepts to long-term memory.
          This is how you remember patterns without re-solving every problem from scratch.
        </p>
      </div>
    </div>
  );
};

export default Revision;
