import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import { ChevronRight, Code2, Layers } from 'lucide-react';
import './JSReact.css';

const JSReact = ({ module = 'js' }) => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/js/topics?module=${module}`)
      .then(res => setTopics(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [module]);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const isReact = module === 'react';
  const total = topics.reduce((a, t) => a + parseInt(t.total_concepts || 0), 0);
  const done = topics.reduce((a, t) => a + parseInt(t.completed || 0), 0);

  return (
    <div className="jsreact-page">
      <div className="page-header">
        <div>
          <h1>{isReact ? 'React.js' : 'JavaScript'}</h1>
          <p className="page-subtitle">
            {isReact
              ? 'Hooks, performance, patterns, internals — everything for React interviews'
              : 'Fundamentals, closures, async, ES6+ — master JS from the ground up'}
          </p>
        </div>
        <div className="stat-badge">{done}/{total} completed</div>
      </div>

      <div className="card jsreact-intro">
        {isReact ? (
          <>
            <h3>⚛️ Why React Mastery Matters</h3>
            <p>90% of frontend job postings require React. But most candidates only know surface-level React. Deep knowledge of hooks internals, performance optimization, and rendering behavior separates 8LPA candidates from 50LPA ones.</p>
          </>
        ) : (
          <>
            <h3>🟨 Why Deep JS Knowledge Matters</h3>
            <p>JavaScript is the foundation of everything frontend. Interviewers test closures, event loop, prototypes, and async deeply — because these reveal if you truly understand the language or just use libraries.</p>
          </>
        )}
        <p style={{ marginTop: 8 }}>Each concept has: theory explanation → code examples → interview Q&A → common mistakes.</p>
      </div>

      <div className="jsreact-topics">
        {topics.map(topic => {
          const total = parseInt(topic.total_concepts || 0);
          const completed = parseInt(topic.completed || 0);
          const pct = total ? Math.round((completed / total) * 100) : 0;

          return (
            <div key={topic.id} className="jsreact-topic-card"
              onClick={() => navigate(`/${module}/${topic.slug}`)}>
              <div className="jsreact-topic-icon">
                {isReact ? <Layers size={18} color="var(--blue)" /> : <Code2 size={18} color="var(--yellow)" />}
              </div>
              <div className="jsreact-topic-info">
                <h3>{topic.name}</h3>
                <p>{topic.description}</p>
              </div>
              <div className="jsreact-topic-right">
                <div className="jsreact-progress">
                  <div className="progress-bar" style={{ width: 80 }}>
                    <div className="progress-bar-fill" style={{
                      width: `${pct}%`,
                      background: isReact ? 'var(--blue)' : 'var(--yellow)'
                    }} />
                  </div>
                  <span>{completed}/{total}</span>
                </div>
                <ChevronRight size={16} color="var(--text-muted)" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default JSReact;
