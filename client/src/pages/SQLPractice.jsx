import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Database, CheckCircle2, Circle, Clock, ChevronRight } from 'lucide-react';
import './SQLPractice.css';

const SQLPractice = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/sql/problems').then(res => setProblems(res.data)).finally(() => setLoading(false));
  }, []);

  const filtered = filter ? problems.filter(p => p.difficulty === filter) : problems;
  const solved = problems.filter(p => p.status === 'solved').length;

  const statusIcon = (s) => {
    if (s === 'solved') return <CheckCircle2 size={16} color="var(--green)" />;
    if (s === 'attempted') return <Clock size={16} color="var(--yellow)" />;
    return <Circle size={16} color="var(--text-muted)" />;
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="sql-page">
      <div className="page-header">
        <div>
          <h1>SQL Practice</h1>
          <p className="page-subtitle">Master database queries — asked in every backend interview</p>
        </div>
        <div className="stat-badge">{solved}/{problems.length} solved</div>
      </div>

      <div className="card sql-intro">
        <h3>🗄️ Why SQL Matters</h3>
        <p>Every backend/fullstack interview includes SQL. Companies ask: complex JOINs, window functions, aggregations, and optimization questions. These problems are real LeetCode SQL problems used by top companies.</p>
      </div>

      <div className="sql-filters">
        {['', 'Easy', 'Medium', 'Hard'].map(d => (
          <button key={d} className={`sql-filter ${filter === d ? 'active' : ''}`} onClick={() => setFilter(d)}>
            {d || 'All'}
          </button>
        ))}
      </div>

      <div className="sql-list">
        {filtered.map((p, i) => {
          const tags = typeof p.tags === 'string' ? JSON.parse(p.tags) : (p.tags || []);
          return (
            <div key={p.id} className="sql-row" onClick={() => navigate(`/sql/${p.slug}`)}>
              <span className="sql-num">{i + 1}</span>
              {statusIcon(p.status)}
              <div className="sql-info">
                <span className="sql-title">{p.title}</span>
                <div className="sql-tags">{tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
              </div>
              <span className={`badge badge-${p.difficulty?.toLowerCase()}`}>{p.difficulty}</span>
              <ChevronRight size={14} color="var(--text-muted)" />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SQLPractice;
