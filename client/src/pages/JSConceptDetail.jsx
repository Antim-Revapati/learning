import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';
import { ChevronLeft, Save, CheckCircle2, BookOpen, Code2, HelpCircle, AlertTriangle, FileText, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import './JSConceptDetail.css';

const JSConceptDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [concept, setConcept] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('theory');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('unseen');
  const [saving, setSaving] = useState(false);
  const saveTimer = useRef(null);

  const module = location.pathname.startsWith('/react') ? 'react' : 'js';

  useEffect(() => {
    api.get(`/js/concepts/${slug}`)
      .then(res => {
        setConcept(res.data);
        setNotes(res.data.content || '');
        setStatus(res.data.status || 'unseen');
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [slug]);

  const save = async (notesVal, statusVal) => {
    setSaving(true);
    try {
      await api.post(`/js/concepts/${slug}/save`, {
        content: notesVal !== undefined ? notesVal : notes,
        status: statusVal !== undefined ? statusVal : status,
      });
      toast.success('Saved', { id: 'js-save', duration: 1000 });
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
  if (!concept) return <div className="empty-state"><p>Concept not found</p></div>;

  const isReact = module === 'react';
  const accentColor = isReact ? 'var(--blue)' : 'var(--yellow)';

  const tabs = [
    { id: 'theory', label: '📖 Deep Theory', icon: BookOpen },
    { id: 'solution', label: '💡 Practical Solutions', icon: Target },
    { id: 'code', label: '💻 Code Examples', icon: Code2 },
    { id: 'interview', label: '🎯 Interview Q&A', icon: HelpCircle },
    { id: 'mistakes', label: '⚠️ Common Mistakes', icon: AlertTriangle },
    { id: 'notes', label: '📝 My Notes', icon: FileText },
  ];

  return (
    <div className="js-detail">
      <div className="js-detail-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/${module}/${concept.topic_slug}`)}>
          <ChevronLeft size={16} /> Back
        </button>
        <div className="js-detail-title">
          <div className="js-module-badge" style={{ background: isReact ? 'var(--blue-dim)' : 'var(--yellow-dim)', color: accentColor }}>
            {isReact ? 'React' : 'JavaScript'}
          </div>
          <h1>{concept.title}</h1>
          <span className={`badge badge-${concept.difficulty?.toLowerCase()}`}>{concept.difficulty}</span>
          {status === 'completed' && <span className="badge badge-solved">✓ Done</span>}
        </div>
        <p className="js-detail-desc">{concept.description}</p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          {status !== 'completed' && (
            <button className="btn btn-primary btn-sm" onClick={markComplete} style={{ background: accentColor }}>
              <CheckCircle2 size={14} /> Mark Complete
            </button>
          )}
          <button className="btn btn-secondary btn-sm" onClick={() => save()} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 13, height: 13 }} /> : <><Save size={13} /> Save</>}
          </button>
        </div>
      </div>

      <div className="js-tabs">
        {tabs.map(t => (
          <button key={t.id} className={`js-tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
            style={activeTab === t.id ? { color: accentColor, borderBottomColor: accentColor } : {}}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="js-content">
        {activeTab === 'theory' && (
          <div>
            {concept.theory
              ? <pre className="js-pre">{concept.theory}</pre>
              : <div className="empty-state"><p>Theory content coming soon</p></div>}
          </div>
        )}

        {activeTab === 'solution' && (
          <div>
            {concept.solution_approach
              ? <pre className="js-pre js-solution">{concept.solution_approach}</pre>
              : <div className="empty-state"><p>Practical solutions coming soon. Check Code Examples tab.</p></div>}
          </div>
        )}

        {activeTab === 'code' && (
          <div className="js-code-block">
            <div className="js-code-header">
              <span>JavaScript / React Code</span>
              <button className="btn btn-ghost btn-sm" onClick={() => {
                navigator.clipboard.writeText(concept.code_example || '');
                toast.success('Copied!', { id: 'copy' });
              }}>Copy</button>
            </div>
            <pre className="js-code">{concept.code_example || 'No code examples yet'}</pre>
          </div>
        )}

        {activeTab === 'interview' && (
          <div>
            {concept.interview_questions
              ? <pre className="js-pre js-interview">{concept.interview_questions}</pre>
              : <div className="empty-state"><p>Interview Q&A coming soon</p></div>}
          </div>
        )}

        {activeTab === 'mistakes' && (
          <div>
            {concept.common_mistakes
              ? <pre className="js-pre js-mistakes">{concept.common_mistakes}</pre>
              : <div className="empty-state"><p>Common mistakes coming soon</p></div>}
          </div>
        )}

        {activeTab === 'notes' && (
          <textarea
            className="js-notes-area"
            value={notes}
            onChange={e => handleNotesChange(e.target.value)}
            placeholder={`Write your understanding here...\n\nThings to note:\n- What was the key insight?\n- Where would you use this in real code?\n- What confused you initially?\n- Interview tips`}
          />
        )}
      </div>
    </div>
  );
};

export default JSConceptDetail;
