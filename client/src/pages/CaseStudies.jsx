import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Building2, ChevronRight, CheckCircle2, Circle, Clock } from 'lucide-react';
import './CaseStudies.css';

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'system', label: 'System Design' },
  { value: 'backend', label: 'Backend' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'database', label: 'Database' },
  { value: 'performance', label: 'Performance' },
];

const COMPANY_COLORS = {
  Netflix: '#e50914', Google: '#4285f4', Meta: '#1877f2',
  Uber: '#000000', WhatsApp: '#25d366', Flipkart: '#f9a825',
};

const statusIcon = (s) => {
  if (s === 'completed') return <CheckCircle2 size={16} color="var(--green)" />;
  if (s === 'reading') return <Clock size={16} color="var(--yellow)" />;
  return <Circle size={16} color="var(--text-muted)" />;
};

const CaseStudies = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const params = category ? `?category=${category}` : '';
    api.get(`/case-studies${params}`)
      .then(res => setCases(res.data))
      .finally(() => setLoading(false));
  }, [category]);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const completed = cases.filter(c => c.status === 'completed').length;

  return (
    <div className="case-studies-page">
      <div className="page-header">
        <div>
          <h1>Case Studies</h1>
          <p className="page-subtitle">How real companies solved real problems — learn from their decisions</p>
        </div>
        <div className="stat-badge">{completed}/{cases.length} read</div>
      </div>

      <div className="card cs-intro">
        <h3>📚 Why Case Studies Matter</h3>
        <p>Interview questions like "Design Twitter" or "How does Netflix work?" require more than theoretical knowledge. Understanding how real companies approached real problems — their tradeoffs, mistakes, and lessons — is what separates good candidates from exceptional ones.</p>
      </div>

      <div className="cs-filters">
        {CATEGORIES.map(c => (
          <button key={c.value} className={`cs-filter-btn ${category === c.value ? 'active' : ''}`}
            onClick={() => setCategory(c.value)}>
            {c.label}
          </button>
        ))}
      </div>

      <div className="cs-list">
        {cases.map(cs => {
          const tags = typeof cs.tags === 'string' ? JSON.parse(cs.tags) : (cs.tags || []);
          const companyColor = COMPANY_COLORS[cs.company] || 'var(--accent)';
          return (
            <div key={cs.id} className="cs-card" onClick={() => navigate(`/case-studies/${cs.slug}`)}>
              <div className="cs-card-header">
                <div className="cs-status">{statusIcon(cs.status)}</div>
                <div className="cs-company-badge" style={{ background: companyColor + '20', color: companyColor, border: `1px solid ${companyColor}40` }}>
                  {cs.company}
                </div>
                <div className="cs-meta">
                  <span className={`badge badge-${cs.difficulty?.toLowerCase()}`}>{cs.difficulty}</span>
                  <span className="tag cs-category">{cs.category}</span>
                </div>
                <ChevronRight size={14} color="var(--text-muted)" style={{ marginLeft: 'auto', flexShrink: 0 }} />
              </div>
              <h3 className="cs-title">{cs.title}</h3>
              <p className="cs-desc">{cs.description?.slice(0, 120)}...</p>
              <div className="cs-tags">
                {tags.slice(0, 4).map(tag => <span key={tag} className="tag">{tag}</span>)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CaseStudies;
