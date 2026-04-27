import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Search, ExternalLink, CheckCircle2, Circle, Clock, BookMarked } from 'lucide-react';
import toast from 'react-hot-toast';
import './AllProblems.css';

const statusIcons = {
  solved: <CheckCircle2 size={15} color="var(--green)" />,
  attempted: <Clock size={15} color="var(--yellow)" />,
  revision: <BookMarked size={15} color="var(--blue)" />,
  unseen: <Circle size={15} color="var(--text-muted)" />,
};

const AllProblems = () => {
  const [problems, setProblems] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', difficulty: '', status: '' });
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/problems').then(res => {
      setProblems(res.data);
      setFiltered(res.data);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = [...problems];
    if (filters.search) {
      result = result.filter(p => p.title.toLowerCase().includes(filters.search.toLowerCase()));
    }
    if (filters.difficulty) {
      result = result.filter(p => p.difficulty === filters.difficulty);
    }
    if (filters.status) {
      result = result.filter(p => (p.status || 'unseen') === filters.status);
    }
    setFiltered(result);
  }, [filters, problems]);

  const updateStatus = async (e, slug, status) => {
    e.stopPropagation();
    try {
      await api.put(`/problems/${slug}/status`, { status });
      setProblems(prev => prev.map(p => p.slug === slug ? { ...p, status } : p));
      toast.success(`Marked as ${status}`, { id: "status-update" });
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="all-problems">
      <div className="page-header">
        <div>
          <h1>All Problems</h1>
          <p className="page-subtitle">{filtered.length} problems</p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <Search size={14} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search problems..."
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          />
        </div>

        <select
          value={filters.difficulty}
          onChange={e => setFilters(f => ({ ...f, difficulty: e.target.value }))}
        >
          <option value="">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          value={filters.status}
          onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
        >
          <option value="">All Status</option>
          <option value="unseen">Unseen</option>
          <option value="attempted">Attempted</option>
          <option value="solved">Solved</option>
          <option value="revision">Revision</option>
        </select>

        {(filters.search || filters.difficulty || filters.status) && (
          <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ search: '', difficulty: '', status: '' })}>
            Clear filters
          </button>
        )}
      </div>

      <div className="problems-table">
        <div className="ap-header">
          <span>Status</span>
          <span>Title</span>
          <span>Topic</span>
          <span>Difficulty</span>
          <span>Companies</span>
          <span></span>
        </div>

        {filtered.map(problem => {
          const companies = (problem.tags || []).filter(t => t.type === 'company');
          return (
            <div key={problem.id} className="problem-row" onClick={() => navigate(`/problem/${problem.slug}`)}>
              <div className="problem-status">
                <div className="status-dropdown">
                  {statusIcons[problem.status || 'unseen']}
                  <div className="status-menu">
                    {['unseen', 'attempted', 'solved', 'revision'].map(s => (
                      <button key={s} className={`status-option ${problem.status === s ? 'active' : ''}`} onClick={(e) => updateStatus(e, problem.slug, s)}>
                        {statusIcons[s]} {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <span className="problem-title">{problem.title}</span>
              <span className="problem-topic">{problem.topic_name}</span>
              <span className={`badge badge-${problem.difficulty?.toLowerCase()}`}>{problem.difficulty}</span>
              <div className="problem-tags">
                {companies.slice(0, 3).map(t => <span key={t.id} className="tag tag-company">{t.name}</span>)}
                {companies.length > 3 && <span className="tag">+{companies.length - 3}</span>}
              </div>
              <a href={problem.leetcode_url} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="btn btn-ghost btn-icon">
                <ExternalLink size={14} />
              </a>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="empty-state">No problems match your filters.</div>
        )}
      </div>
    </div>
  );
};

export default AllProblems;
