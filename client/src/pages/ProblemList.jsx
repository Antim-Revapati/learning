import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { ExternalLink, CheckCircle2, Circle, Clock, BookMarked, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import './ProblemList.css';

const statusIcons = {
  solved: <CheckCircle2 size={16} color="var(--green)" />,
  attempted: <Clock size={16} color="var(--yellow)" />,
  revision: <BookMarked size={16} color="var(--blue)" />,
  unseen: <Circle size={16} color="var(--text-muted)" />,
};

const ProblemList = () => {
  const { topicSlug } = useParams();
  const [problems, setProblems] = useState([]);
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get(`/problems/topic/${topicSlug}`),
      api.get(`/topics/${topicSlug}`),
    ]).then(([probs, top]) => {
      setProblems(probs.data);
      setTopic(top.data);
    }).finally(() => setLoading(false));
  }, [topicSlug]);

  const updateStatus = async (e, slug, status) => {
    e.stopPropagation();
    try {
      await api.put(`/problems/${slug}/status`, { status });
      setProblems(prev => prev.map(p =>
        p.slug === slug ? { ...p, status } : p
      ));
      toast.success(`Marked as ${status}`, { id: "status-update" });
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const solved = problems.filter(p => p.status === 'solved').length;

  return (
    <div className="problem-list-page">
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm back-btn" onClick={() => navigate('/roadmap')}>
            ← Back to Roadmap
          </button>
          <h1>{topic?.name}</h1>
          <p className="page-subtitle">{topic?.description}</p>
        </div>
        <div className="topic-stats" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/roadmap/${topicSlug}/notes`)}>
            <FileText size={14} /> My Notes
          </button>
          <span className="stat-badge">{solved}/{problems.length} solved</span>
        </div>
      </div>

      <div className="problems-table">
        <div className="problems-table-header">
          <span>Status</span>
          <span>Title</span>
          <span>Difficulty</span>
          <span>Companies</span>
          <span>Patterns</span>
          <span></span>
        </div>

        {problems.map(problem => {
          const companies = (problem.tags || []).filter(t => t.type === 'company');
          const patterns = (problem.tags || []).filter(t => t.type === 'pattern');

          return (
            <div
              key={problem.id}
              className="problem-row"
              onClick={() => navigate(`/problem/${problem.slug}`)}
            >
              <div className="problem-status">
                <div className="status-dropdown">
                  {statusIcons[problem.status || 'unseen']}
                  <div className="status-menu">
                    {['unseen', 'attempted', 'solved', 'revision'].map(s => (
                      <button
                        key={s}
                        className={`status-option ${problem.status === s ? 'active' : ''}`}
                        onClick={(e) => updateStatus(e, problem.slug, s)}
                      >
                        {statusIcons[s]} {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <span className="problem-title">{problem.title}</span>

              <span className={`badge badge-${problem.difficulty?.toLowerCase()}`}>
                {problem.difficulty}
              </span>

              <div className="problem-tags">
                {companies.slice(0, 3).map(t => (
                  <span key={t.id} className="tag tag-company">{t.name}</span>
                ))}
                {companies.length > 3 && (
                  <span className="tag">+{companies.length - 3}</span>
                )}
              </div>

              <div className="problem-tags">
                {patterns.slice(0, 2).map(t => (
                  <span key={t.id} className="tag tag-pattern">{t.name}</span>
                ))}
              </div>

              <a
                href={problem.leetcode_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
                className="btn btn-ghost btn-icon"
              >
                <ExternalLink size={14} />
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProblemList;
