import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import DiagramEditor from '../components/notes/DiagramEditor';
import { ChevronLeft, Save, CheckCircle2, BookOpen, Lightbulb, AlertTriangle, Map } from 'lucide-react';
import toast from 'react-hot-toast';
import './SystemDesignDetail.css';

const SystemDesignDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState(null);
  const [notes, setNotes] = useState('');
  const [diagramData, setDiagramData] = useState(null);
  const [status, setStatus] = useState('unseen');
  const [activeTab, setActiveTab] = useState('theory');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const saveTimer = useRef(null);

  useEffect(() => {
    api.get(`/system-design/questions/${slug}`).then(res => {
      setQuestion(res.data);
      setNotes(res.data.content || '');
      setDiagramData(res.data.diagram_data || null);
      setStatus(res.data.status || 'unseen');
    }).catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [slug]);

  const save = async (notesVal, diagramVal, statusVal) => {
    setSaving(true);
    try {
      await api.post(`/system-design/questions/${slug}/save`, {
        content: notesVal !== undefined ? notesVal : notes,
        diagram_data: diagramVal !== undefined ? diagramVal : diagramData,
        status: statusVal !== undefined ? statusVal : status,
      });
      toast.success('Saved', { id: 'sd-save', duration: 1200 });
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const handleNotesChange = (val) => {
    setNotes(val);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(val, undefined, undefined), 2000);
  };

  const markComplete = async () => {
    setStatus('completed');
    await save(undefined, undefined, 'completed');
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!question) return <div className="empty-state">Question not found</div>;

  const companies = typeof question.companies === 'string' ? JSON.parse(question.companies) : (question.companies || []);

  const tabs = [
    { id: 'theory', label: 'Deep Theory', icon: BookOpen },
    { id: 'problem', label: 'Problem Statement', icon: Map },
    { id: 'key_points', label: 'Key Points', icon: Lightbulb },
    { id: 'mistakes', label: 'Common Mistakes', icon: AlertTriangle },
    { id: 'notes', label: 'My Notes', icon: BookOpen },
    { id: 'diagram', label: 'Architecture', icon: Map },
  ];

  return (
    <div className="sd-detail">
      <div className="sd-detail-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          <ChevronLeft size={16} /> Back
        </button>
        <div className="sd-detail-title">
          <h1>{question.title}</h1>
          <span className={`badge badge-${question.difficulty?.toLowerCase()}`}>{question.difficulty}</span>
          {status === 'completed' && <span className="badge badge-solved">✓ Completed</span>}
        </div>
        <div className="sd-detail-meta">
          <div className="sd-companies">
            {companies.map(c => <span key={c} className="tag tag-company">{c}</span>)}
          </div>
          <div className="sd-actions">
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

      {/* Tabs */}
      <div className="sd-tabs-row">
        {tabs.map(t => (
          <button key={t.id} className={`tab ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
            <t.icon size={13} style={{ marginRight: 4 }} />{t.label}
          </button>
        ))}
      </div>

      <div className="sd-detail-body-full">
        {activeTab === 'theory' && (
          <div className="sd-theory-section">
            {question.theory ? (
              <pre className="sd-theory-text">{question.theory}</pre>
            ) : (
              <div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{question.description}</p>
                <div className="sd-framework">
                  <h4>Design Framework (use this for any SD question)</h4>
                  <ol>
                    <li><strong>Clarify Requirements</strong> — functional + non-functional (scale, latency, consistency)</li>
                    <li><strong>Capacity Estimation</strong> — DAU, QPS, storage needs (back-of-envelope)</li>
                    <li><strong>High-Level Design</strong> — draw the components and data flow</li>
                    <li><strong>Deep Dive</strong> — focus on the hardest/most interesting component</li>
                    <li><strong>Identify Bottlenecks</strong> — single points of failure, scaling issues</li>
                    <li><strong>Tradeoffs</strong> — consistency vs availability, cost vs performance</li>
                  </ol>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'problem' && (
          <div className="sd-theory-section">
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 20 }}>{question.description}</p>
            <div className="sd-hints">
              <h4>Key Things to Cover</h4>
              <ul>
                <li>API design (endpoints, request/response)</li>
                <li>Database schema + choice (SQL/NoSQL and why)</li>
                <li>Scaling strategy (horizontal/vertical)</li>
                <li>Caching layer (what to cache, eviction, invalidation)</li>
                <li>Load balancing approach</li>
                <li>Failure handling + redundancy</li>
                <li>Data consistency guarantees</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'key_points' && (
          <div className="sd-theory-section">
            {question.key_points ? (
              <pre className="sd-theory-text" style={{ color: 'var(--green)' }}>{question.key_points}</pre>
            ) : (
              <div className="empty-state"><p>Detailed key points not yet added for this question.</p></div>
            )}
          </div>
        )}

        {activeTab === 'mistakes' && (
          <div className="sd-theory-section">
            {question.common_mistakes ? (
              <pre className="sd-theory-text" style={{ color: 'var(--red)' }}>{question.common_mistakes}</pre>
            ) : (
              <div className="sd-hints">
                <h4>Common Mistakes in SD Interviews</h4>
                <ul>
                  <li>Starting to design without clarifying requirements</li>
                  <li>Skipping capacity estimation (interviewers always ask)</li>
                  <li>Single database for everything (no sharding, no caching)</li>
                  <li>Forgetting about failure scenarios</li>
                  <li>No API design — just drawing boxes</li>
                  <li>Not discussing tradeoffs — every choice has tradeoffs</li>
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <textarea
            className="sd-notes-area"
            value={notes}
            onChange={e => handleNotesChange(e.target.value)}
            placeholder={`Write your approach here...\n\n1. Requirements:\n   - Functional: ...\n   - Non-functional: ...\n\n2. Capacity Estimation:\n   - DAU: ...\n   - QPS: ...\n   - Storage: ...\n\n3. High Level Design:\n   ...\n\n4. Deep Dive:\n   ...`}
          />
        )}

        {activeTab === 'diagram' && (
          <div className="sd-diagram-full">
            <DiagramEditor
              data={diagramData}
              onSave={data => { setDiagramData(data); save(undefined, data, undefined); }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default SystemDesignDetail;
