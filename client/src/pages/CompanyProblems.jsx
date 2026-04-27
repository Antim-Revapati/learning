import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { ExternalLink, ChevronLeft, CheckCircle2, Circle, Clock, BookMarked } from 'lucide-react';
import toast from 'react-hot-toast';
import './ProblemList.css';

const statusIcons = {
  solved: <CheckCircle2 size={16} color="var(--green)" />,
  attempted: <Clock size={16} color="var(--yellow)" />,
  revision: <BookMarked size={16} color="var(--blue)" />,
  unseen: <Circle size={16} color="var(--text-muted)" />,
};

const CompanyProblems = () => {
  const { company } = useParams();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const companyName = decodeURIComponent(company);

  useEffect(() => {
    api.get(`/companies/${encodeURIComponent(companyName)}/problems`)
      .then(res => setProblems(res.data))
      .finally(() => setLoading(false));
  }, [companyName]);

  const updateStatus = async (e, slug, status) => {
    e.stopPropagation();
    try {
      await api.put(`/problems/${slug}/status`, { status });
      setProblems(prev => prev.map(p => p.slug === slug ? { ...p, status } : p));
      toast.success(`Marked as ${status}`, { id: 'status-update' });
    } catch {
      toast.error('Failed to update');
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const solved = problems.filter(p => p.status === 'solved').length;

  return (
    <div className="problem-list-page">
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm back-btn" onClick={() => navigate('/companies')}>
            ← Back to Companies
          </button>
          <h1>{companyName}</h1>
          <p className="page-subtitle">{solved}/{problems.length} solved</p>
        </div>
        <div className="topic-stats">
          <span className="stat-badge">{Math.round((solved / (problems.length || 1)) * 100)}% complete</span>
        </div>
      </div>

      <div className="problems-table">
        <div className="problems-table-header">
          <span>Status</span>
          <span>Title</span>
          <span>Topic</span>
          <span>Difficulty</span>
          <span></span>
        </div>

        {problems.map(problem => (
          <div key={problem.id} className="problem-row" style={{ gridTemplateColumns: '50px 1fr 120px 90px 40px' }}
            onClick={() => navigate(`/problem/${problem.slug}`)}>
            <div className="problem-status">
              <div className="status-dropdown">
                {statusIcons[problem.status || 'unseen']}
                <div className="status-menu">
                  {['unseen', 'attempted', 'solved', 'revision'].map(s => (
                    <button key={s} className={`status-option ${problem.status === s ? 'active' : ''}`}
                      onClick={e => updateStatus(e, problem.slug, s)}>
                      {statusIcons[s]} {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <span className="problem-title">{problem.title}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{problem.topic_name}</span>
            <span className={`badge badge-${problem.difficulty?.toLowerCase()}`}>{problem.difficulty}</span>
            <a href={problem.leetcode_url} target="_blank" rel="noopener noreferrer"
              onClick={e => e.stopPropagation()} className="btn btn-ghost btn-icon">
              <ExternalLink size={14} />
            </a>
          </div>
        ))}

        {problems.length === 0 && (
          <div className="empty-state">No problems found for {companyName}</div>
        )}
      </div>
    </div>
  );
};

export default CompanyProblems;
