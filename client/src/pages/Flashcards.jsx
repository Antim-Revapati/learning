import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { ThumbsUp, ThumbsDown, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import './Flashcards.css';

const Flashcards = () => {
  const [cards, setCards] = useState([]);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(false);
  const [stats, setStats] = useState({ known: 0, unknown: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { loadCards(); }, []);

  const loadCards = async () => {
    setLoading(true);
    try {
      const [dueRes, allRes] = await Promise.all([
        api.get('/spaced-rep/due'),
        api.get('/problems'),
      ]);
      const due = (dueRes.data || []);
      const all = (allRes.data || []);
      const dueIds = new Set(due.map(p => p.id));
      const unseen = all.filter(p => !dueIds.has(p.id) && (!p.status || p.status === 'unseen')).slice(0, 5);
      const combined = [...due, ...unseen].slice(0, 10);
      setCards(combined.length > 0 ? combined : all.slice(0, 10));
      setCurrent(0); setFlipped(false); setDone(false);
      setStats({ known: 0, unknown: 0 });
    } catch {
      toast.error('Failed to load cards');
    } finally {
      setLoading(false);
    }
  };

  const schedule = async (problemId, quality) => {
    try { await api.post('/spaced-rep/schedule', { problem_id: problemId, quality }); } catch {}
  };

  const handleKnow = async () => {
    await schedule(cards[current].id, 4);
    setStats(s => ({ ...s, known: s.known + 1 }));
    advance();
  };

  const handleDontKnow = async () => {
    await schedule(cards[current].id, 1);
    setStats(s => ({ ...s, unknown: s.unknown + 1 }));
    advance();
  };

  const advance = () => {
    if (current >= cards.length - 1) setDone(true);
    else { setCurrent(c => c + 1); setFlipped(false); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  if (cards.length === 0) return (
    <div className="flashcards-page">
      <div className="page-header"><h1>Quick Revision</h1></div>
      <div className="empty-state" style={{ padding: 60 }}>
        <p>No problems to review. Solve some problems first!</p>
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/roadmap')}>Go to Roadmap</button>
      </div>
    </div>
  );

  if (done) return (
    <div className="flashcards-page">
      <div className="page-header"><h1>Session Complete!</h1></div>
      <div className="flashcards-done card">
        <div className="done-stats">
          <div className="done-stat known"><ThumbsUp size={24} /><span>{stats.known}</span><label>Know it</label></div>
          <div className="done-divider" />
          <div className="done-stat unknown"><ThumbsDown size={24} /><span>{stats.unknown}</span><label>Need review</label></div>
        </div>
        <p>{stats.known === cards.length ? '🔥 Perfect session!' : `${stats.unknown} problems scheduled for spaced review.`}</p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-secondary" onClick={loadCards}><RefreshCw size={14} /> New Session</button>
          <button className="btn btn-primary" onClick={() => navigate('/progress')}>View Progress</button>
        </div>
      </div>
    </div>
  );

  const card = cards[current];

  return (
    <div className="flashcards-page">
      <div className="page-header">
        <div><h1>Quick Revision</h1><p className="page-subtitle">Do you know how to solve this?</p></div>
        <div className="flashcard-progress-badge">{current + 1} / {cards.length}</div>
      </div>

      <div className="flashcard-container">
        <div className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(f => !f)}>
          <div className="flashcard-front">
            <div className="flashcard-topic">{card?.topic_name}</div>
            <h2>{card?.title}</h2>
            <span className={`badge badge-${card?.difficulty?.toLowerCase()}`}>{card?.difficulty}</span>
            <p className="flashcard-hint">Click to reveal description</p>
          </div>
          <div className="flashcard-back">
            <div className="flashcard-topic">{card?.topic_name}</div>
            <h2>{card?.title}</h2>
            <p className="flashcard-desc">{card?.description || 'Open problem to see description'}</p>
            <p className="flashcard-hint">Do you know how to solve this?</p>
          </div>
        </div>

        <div className="flashcard-actions">
          <button className="flashcard-btn dont-know" onClick={handleDontKnow}>
            <ThumbsDown size={20} /><span>Don't Know</span>
          </button>
          <button className="flashcard-btn know" onClick={handleKnow}>
            <ThumbsUp size={20} /><span>Know It!</span>
          </button>
        </div>

        <div className="flashcard-bar">
          {cards.map((_, i) => (
            <div key={i} className={`flashcard-bar-item ${i < current ? 'done' : i === current ? 'active' : ''}`} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Flashcards;
