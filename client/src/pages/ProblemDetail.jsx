import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import SolutionEditor from '../components/solutions/SolutionEditor';
import NotesPanel from '../components/notes/NotesPanel';
import HintsSection from '../components/problems/HintsSection';
import ApproachSection from '../components/problems/ApproachSection';
import ComplexitySection from '../components/problems/ComplexitySection';
import QuizSection from '../components/problems/QuizSection';
import ExpandableSection from '../components/problems/ExpandableSection';
import MistakeModal from '../components/problems/MistakeModal';
import { ExternalLink, Plus, ChevronLeft, CheckCircle2, Clock, BookMarked, Circle, Lightbulb, Map, BarChart2, Brain, Timer } from 'lucide-react';
import toast from 'react-hot-toast';
import './ProblemDetail.css';

const statusConfig = {
  solved: { icon: CheckCircle2, color: 'var(--green)', label: 'Solved' },
  attempted: { icon: Clock, color: 'var(--yellow)', label: 'Attempted' },
  revision: { icon: BookMarked, color: 'var(--blue)', label: 'Revision' },
  unseen: { icon: Circle, color: 'var(--text-muted)', label: 'Unseen' },
};

const formatTime = (s) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

const ProblemDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [solutions, setSolutions] = useState([]);
  const [activeSolution, setActiveSolution] = useState(null);
  const [activeTab, setActiveTab] = useState('description');
  const [loading, setLoading] = useState(true);
  const [showMistakeModal, setShowMistakeModal] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    Promise.all([
      api.get(`/problems/${slug}`),
      api.get(`/problems/${slug}/solutions`),
    ]).then(([prob, sols]) => {
      setProblem(prob.data);
      setSolutions(sols.data);
      if (sols.data.length > 0) setActiveSolution(sols.data[0]);
    }).finally(() => setLoading(false));

    // Auto-start timer
    setTimerActive(true);
    return () => clearInterval(timerRef.current);
  }, [slug]);

  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => setTimerSeconds(s => s + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [timerActive]);

  const updateStatus = async (status) => {
    try {
      await api.put(`/problems/${slug}/status`, { status, solve_time_seconds: timerSeconds });
      setProblem(p => ({ ...p, status }));
      toast.success(`Marked as ${status}`, { id: 'status-update' });

      // Auto-schedule spaced repetition when solved
      if (status === 'solved') {
        setTimerActive(false);
        await api.post('/spaced-rep/schedule', { problem_id: problem.id, quality: 4 });
      }

      // Show mistake modal when attempted
      if (status === 'attempted') {
        setTimerActive(false);
        setShowMistakeModal(true);
      }
    } catch {
      toast.error('Failed to update');
    }
  };

  const addSolution = async () => {
    try {
      const res = await api.post(`/problems/${slug}/solutions`, {
        title: `Solution ${solutions.length + 1}`,
        code: `// ${problem.title}\n// Approach: \n\nvar solution = function() {\n  \n};\n`,
        language: 'javascript',
      });
      const newSol = res.data;
      setSolutions(prev => [...prev, newSol]);
      setActiveSolution(newSol);
    } catch {
      toast.error('Failed to create solution');
    }
  };

  const updateSolution = (updated) => {
    setSolutions(prev => prev.map(s => s.id === updated.id ? updated : s));
    setActiveSolution(updated);
  };

  const deleteSolution = async (id) => {
    try {
      await api.delete(`/solutions/${id}`);
      const remaining = solutions.filter(s => s.id !== id);
      setSolutions(remaining);
      setActiveSolution(remaining[0] || null);
      toast.success('Solution deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!problem) return <div className="empty-state">Problem not found</div>;

  const status = problem.status || 'unseen';
  const companies = (problem.tags || []).filter(t => t.type === 'company');
  const patterns = (problem.tags || []).filter(t => t.type === 'pattern');

  return (
    <div className="problem-detail">
      {showMistakeModal && (
        <MistakeModal
          problem={problem}
          onClose={() => setShowMistakeModal(false)}
        />
      )}

      <div className="pd-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          <ChevronLeft size={16} /> Back
        </button>
        <div className="pd-title-row">
          <h1>{problem.title}</h1>
          <span className={`badge badge-${problem.difficulty?.toLowerCase()}`}>{problem.difficulty}</span>
          <a href={problem.leetcode_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-icon">
            <ExternalLink size={14} />
          </a>
          <div className="pd-timer" onClick={() => setTimerActive(a => !a)}>
            <Timer size={13} />
            <span>{formatTime(timerSeconds)}</span>
          </div>
        </div>
        <div className="pd-meta">
          <div className="pd-tags">
            {companies.map(t => <span key={t.id} className="tag tag-company">{t.name}</span>)}
            {patterns.map(t => <span key={t.id} className="tag tag-pattern">{t.name}</span>)}
          </div>
          <div className="status-select">
            {Object.entries(statusConfig).map(([s, cfg]) => (
              <button
                key={s}
                className={`status-btn ${status === s ? 'active' : ''}`}
                style={{ '--status-color': cfg.color }}
                onClick={() => updateStatus(s)}
              >
                <cfg.icon size={14} /> {cfg.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pd-body">
        <div className="pd-left">
          <div className="pd-tabs">
            <button className={`tab ${activeTab === 'description' ? 'active' : ''}`} onClick={() => setActiveTab('description')}>Description</button>
            <button className={`tab ${activeTab === 'notes' ? 'active' : ''}`} onClick={() => setActiveTab('notes')}>Notes</button>
          </div>

          <div className="pd-tab-content">
            {activeTab === 'description' && (
              <div className="problem-description">
                <p>{problem.description}</p>
                <a href={problem.leetcode_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ marginTop: 12, display: 'inline-flex' }}>
                  Open on LeetCode <ExternalLink size={14} />
                </a>
                <div className="ai-sections">
                  <ExpandableSection icon={Lightbulb} title="Hints" color="var(--accent)">
                    <HintsSection problemSlug={slug} />
                  </ExpandableSection>
                  <ExpandableSection icon={Map} title="How to Approach" color="var(--green)">
                    <ApproachSection problemSlug={slug} />
                  </ExpandableSection>
                  <ExpandableSection icon={BarChart2} title="Time & Space Complexity" color="var(--blue)">
                    <ComplexitySection problemSlug={slug} />
                  </ExpandableSection>
                  <ExpandableSection icon={Brain} title="Quick Quiz" color="var(--yellow)">
                    <QuizSection problemSlug={slug} />
                  </ExpandableSection>
                </div>
              </div>
            )}
            {activeTab === 'notes' && <NotesPanel problemSlug={slug} />}
          </div>
        </div>

        <div className="pd-right">
          <div className="solutions-header">
            <div className="solution-tabs">
              {solutions.map((sol, idx) => (
                <button
                  key={sol.id}
                  className={`solution-tab ${activeSolution?.id === sol.id ? 'active' : ''}`}
                  onClick={() => setActiveSolution(sol)}
                >
                  {sol.title || `Solution ${idx + 1}`}
                </button>
              ))}
              <button className="btn btn-ghost btn-sm add-sol-btn" onClick={addSolution}>
                <Plus size={14} /> Add Solution
              </button>
            </div>
          </div>

          {activeSolution ? (
            <SolutionEditor solution={activeSolution} onUpdate={updateSolution} onDelete={deleteSolution} />
          ) : (
            <div className="empty-state">
              <p>No solutions yet.</p>
              <button className="btn btn-primary" onClick={addSolution}>
                <Plus size={16} /> Write First Solution
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProblemDetail;
