import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { ChevronLeft, Save, CheckCircle2, BookOpen, Code2, GitBranch, Lightbulb, FileText, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import './LLDDetail.css';

const LLDDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('theory');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('unseen');
  const [saving, setSaving] = useState(false);
  const saveTimer = useRef(null);

  useEffect(() => {
    api.get(`/lld/questions/${slug}`)
      .then(res => {
        setQuestion(res.data);
        setNotes(res.data.content || '');
        setStatus(res.data.status || 'unseen');
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [slug]);

  const save = async (notesVal, statusVal) => {
    setSaving(true);
    try {
      await api.post(`/lld/questions/${slug}/save`, {
        content: notesVal !== undefined ? notesVal : notes,
        status: statusVal !== undefined ? statusVal : status,
      });
      toast.success('Saved', { id: 'lld-save', duration: 1000 });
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
  if (!question) return <div className="empty-state"><p>Question not found</p></div>;

  const companies = typeof question.companies === 'string' ? JSON.parse(question.companies) : (question.companies || []);

  const tabs = [
    { id: 'theory', label: '📖 Deep Theory', icon: BookOpen },
    { id: 'problem', label: '🎯 Problem', icon: Target },
    { id: 'solution', label: '💡 Solution Approach', icon: Lightbulb },
    { id: 'diagram', label: '🗂 Class Diagram', icon: GitBranch },
    { id: 'code', label: '💻 Full Code', icon: Code2 },
    { id: 'notes', label: '📝 My Notes', icon: FileText },
  ];

  return (
    <div className="lld-detail">
      <div className="lld-detail-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/lld/${question.topic_slug}`)}>
          <ChevronLeft size={16} /> Back
        </button>
        <div className="lld-detail-title">
          <h1>{question.title}</h1>
          <span className={`badge badge-${question.difficulty?.toLowerCase()}`}>{question.difficulty}</span>
          {status === 'completed' && <span className="badge badge-solved">✓ Done</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {companies.map(c => <span key={c} className="tag tag-company">{c}</span>)}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {status !== 'completed' && (
              <button className="btn btn-primary btn-sm" onClick={markComplete}>
                <CheckCircle2 size={14} /> Mark Complete
              </button>
            )}
            <button className="btn btn-secondary btn-sm" onClick={() => save()} disabled={saving}>
              {saving ? <span className="spinner" style={{ width: 13, height: 13 }} /> : <><Save size={13} /> Save</>}
            </button>
          </div>
        </div>
      </div>

      <div className="lld-tabs">
        {tabs.map(t => (
          <button key={t.id} className={`lld-tab ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="lld-body">
        {activeTab === 'theory' && (
          <div className="lld-section">
            {question.key_concepts ? (
              <pre className="lld-theory-text">{question.key_concepts}</pre>
            ) : (
              <div className="empty-state"><p>Theory coming soon</p></div>
            )}
          </div>
        )}

        {activeTab === 'problem' && (
          <div className="lld-section">
            <div className="lld-problem-box">
              <h2>Problem Statement</h2>
              <p className="lld-description">{question.description}</p>
            </div>
            {question.requirements && (
              <div className="lld-block">
                <h3>Requirements</h3>
                <pre className="lld-pre">{question.requirements}</pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'solution' && (
          <div className="lld-section">
            {question.solution_approach ? (
              <pre className="lld-theory-text">{question.solution_approach}</pre>
            ) : (
              <div className="lld-block">
                <h3>How to Approach This Problem</h3>
                <pre className="lld-pre">{`Step 1: Identify the entities (nouns in the problem statement)
Step 2: Identify relationships between entities  
Step 3: Apply appropriate design patterns
Step 4: Draw the class diagram
Step 5: Write the code

Look at the Class Diagram and Full Code tabs for the complete solution.`}</pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'diagram' && (
          <div className="lld-section">
            <div className="lld-code-block">
              <div className="lld-code-header">
                <span>Class Structure & Relationships</span>
                <button className="btn btn-ghost btn-sm" onClick={() => {
                  navigator.clipboard.writeText(question.class_diagram || '');
                  toast.success('Copied!', { id: 'copy' });
                }}>Copy</button>
              </div>
              <pre className="lld-code">{question.class_diagram || 'No diagram available'}</pre>
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <div className="lld-section">
            <div className="lld-code-block">
              <div className="lld-code-header">
                <span>Complete Solution — TypeScript / JavaScript</span>
                <button className="btn btn-ghost btn-sm" onClick={() => {
                  navigator.clipboard.writeText(question.example_code || '');
                  toast.success('Copied!', { id: 'copy' });
                }}>Copy</button>
              </div>
              <pre className="lld-code">{question.example_code || 'No code example available'}</pre>
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="lld-section" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <textarea
              className="lld-notes-area"
              value={notes}
              onChange={e => handleNotesChange(e.target.value)}
              placeholder={`Write your understanding here...\n\nThings to note:\n- What pattern is used and why?\n- Which classes are most important?\n- What were you confused about?\n- Interview tips for this question`}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default LLDDetail;
