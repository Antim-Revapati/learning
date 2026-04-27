import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Building2, ChevronRight } from 'lucide-react';
import './Companies.css';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/companies').then(res => setCompanies(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="companies-page">
      <div className="page-header">
        <div>
          <h1>Company Problems</h1>
          <p className="page-subtitle">Track your preparation per company</p>
        </div>
      </div>

      <div className="companies-grid">
        {companies.map(company => {
          const total = parseInt(company.total_problems);
          const solved = parseInt(company.solved || 0);
          const pct = total ? Math.round((solved / total) * 100) : 0;
          return (
            <div key={company.id} className="company-card" onClick={() => navigate(`/companies/${encodeURIComponent(company.name)}`)}>
              <div className="company-card-header">
                <div className="company-icon">
                  <Building2 size={18} color="var(--accent)" />
                </div>
                <span className="company-name">{company.name}</span>
                <ChevronRight size={14} color="var(--text-muted)" style={{ marginLeft: 'auto' }} />
              </div>
              <div className="company-stats">
                <span className="company-count">{solved}/{total} solved</span>
                <span className="company-pct" style={{ color: pct >= 70 ? 'var(--green)' : pct >= 40 ? 'var(--yellow)' : 'var(--text-muted)' }}>{pct}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${pct}%`, background: pct >= 70 ? 'var(--green)' : pct >= 40 ? 'var(--yellow)' : 'var(--accent)' }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Companies;
