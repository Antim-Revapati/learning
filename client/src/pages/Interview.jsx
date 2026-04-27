import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Play, Clock, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import './Interview.css';

const formatTime = (s) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

const Interview = () => {
  const [phase, setPhase] = useState('setup');
  const [config, setConfig] = useState({ difficulty: '', company: '', count: 3 });
  const [session, setSession] = useState(null);
  const [problems, setProblems] = useState([]);
  const [results, setResults] = useState({});
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [elapsed, setElapsed] = useState(0);
  const [companies, setCompanies] = useState([]);
  const [sessions, setSessions] = useState([]);
  const timerRef = useRef(null);
  const sessionRef = useRef(null);
  const elapsedRef = useRef(0);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/companies').then(res => setCompanies(res.data)).catch(() => {});
    api.get('/interview/sessions').then(res => setSessions(res.data)).catch(() => {});
  }, []);

  // Fix: define handleComplete with useCallback before useEffect
  const handleComplete = useCallback(async () => {
    clearInterval(timerRef.current);
    try {
      if (sessionRef.current) {
        await api.put(`/interview/${sessionRef.current.id}/complete`, {
          results: Object.entries(results).map(([id, solved]) => ({ problem_id: id, solved })),
          duration_seconds: elapsedRef.current,
        });
      }
    } catch {}
    setPhase('complete');
  }, [results]);

  useEffect(() => {
    if (phase === 'active') {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            handleComplete();
            return 0;
          }
          return t - 1;
        });
        setElapsed(e => {
          elapsedRef.current = e + 1;
          return e + 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [phase, handleComplete]);

  const startSession = async () => {
    try {
      const res = await api.post('/interview/start', config);
      sessionRef.current = res.data.session;
      setSession(res.data.session);
      setProblems(res.data.problems);
      setResults({});
      setPhase('active');
      setTimeLeft(45 * 60);
      setElapsed(0);
      elapsedRef.current = 0;
    } catch {
      toast.error('Failed to start session');
    }
  };

  const toggleResult = (id) => setResults(r => ({ ...r, [id]: !r[id] }));
  const solvedCount = Object.values(results).filter(Boolean).length;

  if (phase === 'setup') return (
    <div className="interview-page">
      <div className="page-header">
        <div>
          <h1>Interview Simulator</h1>
          <p className="page-subtitle">45 minutes, no hints, real interview feel</p>
        </div>
      </div>

      <div className="interview-setup card">
        <h2>Configure Your Session</h2>
        <div className="setup-grid">
          <div className="form-group">
            <label>Problems</label>
            <select value={config.count} onChange={e => setConfig(c => ({ ...c, count: parseInt(e.target.value) }))}>
              <option value={1}>1 Problem</option>
              <option value={2}>2 Problems</option>
              <option value={3}>3 Problems</option>
            </select>
          </div>
          <div className="form-group">
            <label>Difficulty</label>
            <select value={config.difficulty} onChange={e => setConfig(c => ({ ...c, difficulty: e.target.value }))}>
              <option value="">Mixed</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <div className="form-group">
            <label>Company</label>
            <select value={config.company} onChange={e => setConfig(c => ({ ...c, company: e.target.value }))}>
              <option value="">Any</option>
              {companies.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="interview-rules">
          <p>⏱ 45 min total &nbsp;·&nbsp; 🚫 No hints &nbsp;·&nbsp; ✅ Mark results at the end</p>
        </div>
        <button className="btn btn-primary" onClick={startSession} style={{ alignSelf: 'flex-start' }}>
          <Play size={16} /> Start Session
        </button>
      </div>

      {sessions.length > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Past Sessions</h2>
          {sessions.slice(0, 5).map(s => {
            const results = s.results || [];
            const solved = Array.isArray(results) ? results.filter(r => r.solved).length : 0;
            return (
              <div key={s.id} className="session-history-row">
                <span>{new Date(s.created_at).toLocaleDateString()}</span>
                <span>{s.company_filter || 'Any'} · {s.difficulty || 'Mixed'}</span>
                <span className="session-score-badge">{solved}/{s.problem_ids?.length || 0} solved</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {s.duration_seconds ? formatTime(s.duration_seconds) : '--'}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  if (phase === 'active') return (
    <div className="interview-page">
      <div className="interview-active-header">
        <h1>Interview in Progress</h1>
        <div className={`interview-timer ${timeLeft < 300 ? 'danger' : timeLeft < 600 ? 'warning' : ''}`}>
          <Clock size={16} />{formatTime(timeLeft)}
        </div>
        <button className="btn btn-secondary" onClick={handleComplete}>End Early</button>
      </div>
      <div className="interview-problems">
        {problems.map((p, idx) => (
          <div key={p.id} className="interview-problem card">
            <div className="interview-problem-header">
              <span className="interview-problem-num">Problem {idx + 1}</span>
              <span className={`badge badge-${p.difficulty?.toLowerCase()}`}>{p.difficulty}</span>
              <a href={`/problem/${p.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-icon">
                <ExternalLink size={14} />
              </a>
            </div>
            <h3>{p.title}</h3>
            <p className="interview-topic">{p.topic_name}</p>
          </div>
        ))}
      </div>
      <p className="interview-hint">Open problems in new tab to solve. Return here to mark results.</p>
    </div>
  );

  return (
    <div className="interview-page">
      <div className="page-header">
        <h1>Session Complete 🎉</h1>
        <p className="page-subtitle">Time taken: {formatTime(elapsed)}</p>
      </div>
      <div className="interview-results">
        <div className="interview-score card">
          <div className="score-circle">
            <span className="score-num">{solvedCount}/{problems.length}</span>
            <span className="score-label">Solved</span>
          </div>
          <p>{solvedCount === problems.length ? '🔥 Perfect!' : solvedCount > 0 ? '💪 Good effort!' : '📚 Keep practicing.'}</p>
        </div>
        <div className="interview-mark-results">
          <h2>Mark your results</h2>
          {problems.map(p => (
            <div key={p.id} className={`result-row ${results[p.id] ? 'solved' : ''}`}>
              <button onClick={() => toggleResult(p.id)} className="result-toggle">
                {results[p.id] ? <CheckCircle2 size={20} color="var(--green)" /> : <XCircle size={20} color="var(--red)" />}
              </button>
              <div className="result-info">
                <span className="result-title">{p.title}</span>
                <span className={`badge badge-${p.difficulty?.toLowerCase()}`}>{p.difficulty}</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-secondary" onClick={() => setPhase('setup')}>New Session</button>
          <button className="btn btn-primary" onClick={() => navigate('/progress')}>View Progress</button>
        </div>
      </div>
    </div>
  );
};

export default Interview;
