import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { ChevronLeft, Save, CheckCircle2, BookOpen, Lightbulb, Code2, FileText, GitMerge, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import './CaseStudyDetail.css';

const COMPANY_COLORS = {
  Netflix: '#e50914', Google: '#4285f4', Meta: '#1877f2',
  Uber: '#000000', WhatsApp: '#25d366', Flipkart: '#f9a825',
};

const CaseStudyDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [cs, setCs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('problem');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('unseen');
  const [saving, setSaving] = useState(false);
  const saveTimer = useRef(null);

  useEffect(() => {
    api.get(`/case-studies/${slug}`)
      .then(res => {
        setCs(res.data);
        setNotes(res.data.content || '');
        setStatus(res.data.status || 'unseen');
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [slug]);

  const save = async (notesVal, statusVal) => {
    setSaving(true);
    try {
      await api.post(`/case-studies/${slug}/save`, {
        content: notesVal !== undefined ? notesVal : notes,
        status: statusVal !== undefined ? statusVal : status,
      });
      toast.success('Saved', { id: 'cs-save', duration: 1000 });
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const handleNotesChange = val => {
    setNotes(val);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(val, undefined), 2000);
  };

  const markComplete = async () => {
    setStatus('completed');
    await save(undefined, 'completed');
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!cs) return <div className="empty-state"><p>Case study not found</p></div>;

  const tags = typeof cs.tags === 'string' ? JSON.parse(cs.tags) : (cs.tags || []);
  const companyColor = COMPANY_COLORS[cs.company] || 'var(--accent)';

  const tabs = [
    { id: 'problem', label: 'The Problem', icon: BookOpen },
    { id: 'solution', label: 'Solution', icon: GitMerge },
    { id: 'decisions', label: 'Key Decisions', icon: Lightbulb },
    { id: 'lessons', label: 'Lessons Learned', icon: AlertTriangle },
    { id: 'code', label: 'Code', icon: Code2 },
    { id: 'notes', label: 'My Notes', icon: FileText },
  ];

  return (
    <div className="csd-page">
      <div className="csd-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/case-studies')}>
          <ChevronLeft size={16} /> Back
        </button>

        <div className="csd-company-bar" style={{ borderLeft: `4px solid ${companyColor}` }}>
          <span className="csd-company" style={{ color: companyColor }}>{cs.company}</span>
          <span className="csd-category tag">{cs.category}</span>
          <span className={`badge badge-${cs.difficulty?.toLowerCase()}`}>{cs.difficulty}</span>
          {status === 'completed' && <span className="badge badge-solved">✓ Read</span>}
        </div>

        <h1 className="csd-title">{cs.title}</h1>
        <p className="csd-desc">{cs.description}</p>

        <div className="csd-tags-row">
          {tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
        </div>

        <div className="csd-actions">
          {status !== 'completed' && (
            <button className="btn btn-primary btn-sm" onClick={markComplete}
              style={{ background: companyColor }}>
              <CheckCircle2 size={14} /> Mark as Read
            </button>
          )}
          <button className="btn btn-secondary btn-sm" onClick={() => save()} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 13, height: 13 }} /> : <><Save size={13} /> Save</>}
          </button>
        </div>
      </div>

      <div className="csd-tabs">
        {tabs.map(t => (
          <button key={t.id} className={`csd-tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
            style={activeTab === t.id ? { color: companyColor, borderBottomColor: companyColor } : {}}>
            <t.icon size={13} /> {t.label}
          </button>
        ))}
      </div>

      <div className="csd-content">
        {activeTab === 'problem' && (
          <pre className="csd-pre">{cs.problem_statement}</pre>
        )}
        {activeTab === 'solution' && (
          <pre className="csd-pre">{cs.solution}</pre>
        )}
        {activeTab === 'decisions' && (
          <pre className="csd-pre csd-decisions">{cs.key_decisions}</pre>
        )}
        {activeTab === 'lessons' && (
          <pre className="csd-pre csd-lessons">{cs.lessons_learned}</pre>
        )}
        {activeTab === 'code' && (
          <div className="csd-code-wrap">
            <div className="csd-code-header">
              <span>Implementation</span>
              <button className="btn btn-ghost btn-sm" onClick={() => {
                navigator.clipboard.writeText(cs.code_example || '');
                toast.success('Copied!', { id: 'copy' });
              }}>Copy</button>
            </div>
            <pre className="csd-code">{cs.code_example || 'No code example for this case study'}</pre>
          </div>
        )}
        {activeTab === 'notes' && (
          <textarea className="csd-notes-area" value={notes}
            onChange={e => handleNotesChange(e.target.value)}
            placeholder="Write your takeaways here...\n\n- What was the key insight?\n- Which decision surprised you?\n- How would you apply this to your own projects?\n- What would you do differently?" />
        )}
      </div>
    </div>
  );
};

export default CaseStudyDetail;
