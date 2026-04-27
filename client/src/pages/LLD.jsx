import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Code2, ChevronRight } from 'lucide-react';
import './LLD.css';

const LLD = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/lld/topics').then(res => setTopics(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const totalQ = topics.reduce((a, t) => a + parseInt(t.total_questions || 0), 0);
  const totalDone = topics.reduce((a, t) => a + parseInt(t.completed || 0), 0);

  return (
    <div className="lld-page">
      <div className="page-header">
        <div>
          <h1>Low Level Design (LLD)</h1>
          <p className="page-subtitle">OOP principles, design patterns, and system implementation</p>
        </div>
        <div className="stat-badge">{totalDone}/{totalQ} completed</div>
      </div>

      <div className="card lld-intro">
        <h3>🏗️ What is LLD?</h3>
        <p>LLD interviews test your ability to design classes, apply design patterns, and write clean maintainable code. Unlike HLD (which asks "how does the system work"), LLD asks "show me the code structure".</p>
        <p style={{ marginTop: 8 }}>Start with <strong>OOP Principles</strong> → <strong>Design Patterns</strong> → <strong>Classic Problems</strong>. Every section has full code examples.</p>
      </div>

      <div className="lld-topics">
        {topics.map(topic => {
          const total = parseInt(topic.total_questions || 0);
          const done = parseInt(topic.completed || 0);
          const pct = total ? Math.round((done / total) * 100) : 0;
          return (
            <div key={topic.id} className="lld-topic-card" onClick={() => navigate(`/lld/${topic.slug}`)}>
              <div className="lld-topic-header">
                <div className="lld-topic-icon">
                  <Code2 size={18} color="var(--accent)" />
                </div>
                <div className="lld-topic-info">
                  <h3>{topic.name}</h3>
                  <p>{topic.description}</p>
                </div>
                <ChevronRight size={16} color="var(--text-muted)" />
              </div>
              <div className="lld-topic-footer">
                <div className="progress-bar" style={{ flex: 1 }}>
                  <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{done}/{total}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LLD;
