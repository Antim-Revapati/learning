import { useState, useRef, useCallback, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import api from '../../utils/api';
import { Save, Trash2, MessageSquare, X, ChevronDown, Edit2, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import './SolutionEditor.css';

// ── Tooltip Marker ─────────────────────────────────────────
const TooltipMarker = ({ tooltip, onDelete, onUpdate }) => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ note: tooltip.note, anchor_text: tooltip.anchor_text || '' });
  const [saving, setSaving] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        setEditing(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/tooltips/${tooltip.id}`, form);
      onUpdate(res.data);
      setEditing(false);
      toast.success('Tooltip updated', { id: 'tooltip' });
    } catch {
      toast.error('Failed to update');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="tooltip-marker-wrap" ref={ref}>
      <div className={`tooltip-marker ${open ? 'active' : ''}`} onClick={() => setOpen(o => !o)}>
        <MessageSquare size={12} />
        <span>L{tooltip.line_number}</span>
      </div>
      {open && (
        <div className="tooltip-panel">
          <div className="tooltip-panel-header">
            <span>Line {tooltip.line_number}{tooltip.anchor_text ? ` — ${tooltip.anchor_text}` : ''}</span>
            <div className="tooltip-panel-actions">
              {editing ? (
                <>
                  <button className="btn btn-ghost btn-icon" onClick={save} disabled={saving}><Check size={13} /></button>
                  <button className="btn btn-ghost btn-icon" onClick={() => setEditing(false)}><X size={13} /></button>
                </>
              ) : (
                <button className="btn btn-ghost btn-icon" onClick={() => setEditing(true)}><Edit2 size={13} /></button>
              )}
              <button className="btn btn-ghost btn-icon" onClick={() => onDelete(tooltip.id)}><Trash2 size={13} /></button>
              <button className="btn btn-ghost btn-icon" onClick={() => setOpen(false)}><X size={13} /></button>
            </div>
          </div>
          {editing ? (
            <div className="tooltip-edit-body">
              <input value={form.anchor_text} onChange={e => setForm(f => ({ ...f, anchor_text: e.target.value }))} placeholder="Anchor text" />
              <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={4} style={{ width: '100%', resize: 'vertical' }} />
            </div>
          ) : (
            <p className="tooltip-panel-note">{tooltip.note}</p>
          )}
        </div>
      )}
    </div>
  );
};

// ── Add Tooltip Form ───────────────────────────────────────
const AddTooltipForm = ({ solutionId, onAdd, onClose }) => {
  const [form, setForm] = useState({ line_number: '', anchor_text: '', note: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.note || !form.line_number) return toast.error('Line number and note required');
    setLoading(true);
    try {
      const res = await api.post(`/solutions/${solutionId}/tooltips`, {
        line_number: parseInt(form.line_number),
        anchor_text: form.anchor_text,
        note: form.note,
      });
      onAdd(res.data);
      toast.success('Tooltip added', { id: 'tooltip' });
      onClose();
    } catch {
      toast.error('Failed to add tooltip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-tooltip-form">
      <div className="add-tooltip-header">
        <span>Add Code Tooltip</span>
        <button onClick={onClose}><X size={14} /></button>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="tooltip-fields">
          <input type="number" placeholder="Line number" value={form.line_number} onChange={e => setForm(f => ({ ...f, line_number: e.target.value }))} />
          <input type="text" placeholder="Anchor text (optional)" value={form.anchor_text} onChange={e => setForm(f => ({ ...f, anchor_text: e.target.value }))} />
        </div>
        <textarea placeholder="Your note for this line..." value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={3} style={{ width: '100%', resize: 'vertical', marginTop: 8 }} />
        <div className="tooltip-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Add Tooltip'}
          </button>
        </div>
      </form>
    </div>
  );
};

// ── Main Solution Editor ───────────────────────────────────
const SolutionEditor = ({ solution, onUpdate, onDelete }) => {
  const [code, setCode] = useState(solution.code || '');
  const [title, setTitle] = useState(solution.title || 'My Solution');
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(solution.title || 'My Solution');
  const [approach, setApproach] = useState(solution.approach || '');
  const [timeComplexity, setTimeComplexity] = useState(solution.time_complexity || '');
  const [spaceComplexity, setSpaceComplexity] = useState(solution.space_complexity || '');
  const [tooltips, setTooltips] = useState(solution.tooltips || []);
  const [showTooltipForm, setShowTooltipForm] = useState(false);
  const [showMeta, setShowMeta] = useState(false);
  const [saving, setSaving] = useState(false);
  const autoSaveRef = useRef(null);
  const editorRef = useRef(null);
  const codeRef = useRef(code);

  // Reset all when switching solutions
  useEffect(() => {
    setCode(solution.code || '');
    codeRef.current = solution.code || '';
    setTitle(solution.title || 'My Solution');
    setTitleDraft(solution.title || 'My Solution');
    setEditingTitle(false);
    setApproach(solution.approach || '');
    setTimeComplexity(solution.time_complexity || '');
    setSpaceComplexity(solution.space_complexity || '');
    setTooltips(solution.tooltips || []);
    setShowTooltipForm(false);
    setShowMeta(false);
  }, [solution.id]);

  // Autosave code 2 seconds after last keystroke
  const handleCodeChange = (val) => {
    const newCode = val || '';
    setCode(newCode);
    codeRef.current = newCode;
    if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
    autoSaveRef.current = setTimeout(() => {
      saveCode(newCode);
    }, 2000);
  };

  const saveCode = async (latestCode) => {
    try {
      await api.put(`/solutions/${solution.id}`, {
        title,
        code: latestCode,
        approach,
        time_complexity: timeComplexity,
        space_complexity: spaceComplexity,
      });
      // silent autosave — no onUpdate to avoid re-render killing tooltip
      toast.success('Auto-saved', { id: 'autosave', duration: 1200 });
    } catch {
      // silent fail
    }
  };

  const saveAll = async (overrideTitle) => {
    setSaving(true);
    try {
      const res = await api.put(`/solutions/${solution.id}`, {
        title: overrideTitle !== undefined ? overrideTitle : title,
        code: codeRef.current,
        approach,
        time_complexity: timeComplexity,
        space_complexity: spaceComplexity,
      });
      onUpdate({ ...res.data, tooltips });
      toast.success('Saved', { id: 'solution-save', duration: 1500 });
    } catch {
      toast.error('Failed to save', { id: 'solution-save' });
    } finally {
      setSaving(false);
    }
  };

  const confirmTitle = () => {
    const newTitle = titleDraft;
    setTitle(newTitle);
    setEditingTitle(false);
    // Save title only — no full re-render
    api.put(`/solutions/${solution.id}`, {
      title: newTitle,
      code: codeRef.current,
      approach,
      time_complexity: timeComplexity,
      space_complexity: spaceComplexity,
    }).then(res => {
      onUpdate({ ...res.data, tooltips });
      toast.success('Title saved', { id: 'solution-save', duration: 1200 });
    }).catch(() => {});
  };

  const cancelTitle = () => {
    setTitleDraft(title);
    setEditingTitle(false);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this solution?')) return;
    onDelete(solution.id);
  };

  const handleEditorMount = useCallback((editor) => { editorRef.current = editor; }, []);
  const handleAddTooltip = (tooltip) => setTooltips(prev => [...prev, tooltip]);
  const handleUpdateTooltip = (updated) => setTooltips(prev => prev.map(t => t.id === updated.id ? updated : t));
  const handleDeleteTooltip = async (tooltipId) => {
    try {
      await api.delete(`/tooltips/${tooltipId}`);
      setTooltips(prev => prev.filter(t => t.id !== tooltipId));
      toast.success('Tooltip removed', { id: 'tooltip' });
    } catch {
      toast.error('Failed to delete tooltip');
    }
  };

  return (
    <div className="solution-editor">
      {/* ── Toolbar ── */}
      <div className="se-toolbar">
        {/* Title area */}
        <div className="se-title-area">
          {editingTitle ? (
            <>
              <input
                className="se-title-input"
                value={titleDraft}
                onChange={e => setTitleDraft(e.target.value)}
                autoFocus
                onBlur={confirmTitle}
                onKeyDown={e => {
                  if (e.key === 'Enter') confirmTitle();
                  if (e.key === 'Escape') cancelTitle();
                }}
              />
              <button className="btn btn-ghost btn-icon" onMouseDown={e => e.preventDefault()} onClick={confirmTitle}><Check size={14} /></button>
              <button className="btn btn-ghost btn-icon" onMouseDown={e => e.preventDefault()} onClick={cancelTitle}><X size={14} /></button>
            </>
          ) : (
            <>
              <span className="se-title-text">{title}</span>
              <button className="btn btn-ghost btn-icon se-edit-title" onClick={() => { setTitleDraft(title); setEditingTitle(true); }}>
                <Edit2 size={13} />
              </button>
            </>
          )}
        </div>

        {/* Action buttons — always visible */}
        <div className="se-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => setShowMeta(s => !s)}>
            Complexity <ChevronDown size={14} />
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowTooltipForm(s => !s)}>
            <MessageSquare size={14} /> Tooltip
          </button>
          <button className="btn btn-ghost btn-sm btn-danger" onClick={handleDelete}>
            <Trash2 size={14} />
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => saveAll()} disabled={saving}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <><Save size={14} /> Save</>}
          </button>
        </div>
      </div>

      {showMeta && (
        <div className="se-meta">
          <input placeholder="Approach (e.g. Two Pointers)" value={approach} onChange={e => setApproach(e.target.value)} />
          <input placeholder="Time complexity (e.g. O(n))" value={timeComplexity} onChange={e => setTimeComplexity(e.target.value)} />
          <input placeholder="Space complexity (e.g. O(1))" value={spaceComplexity} onChange={e => setSpaceComplexity(e.target.value)} />
        </div>
      )}

      {showTooltipForm && (
        <AddTooltipForm solutionId={solution.id} onAdd={handleAddTooltip} onClose={() => setShowTooltipForm(false)} />
      )}

      {tooltips.length > 0 && (
        <div className="tooltips-bar">
          {tooltips.map(t => (
            <TooltipMarker key={t.id} tooltip={t} onDelete={handleDeleteTooltip} onUpdate={handleUpdateTooltip} />
          ))}
        </div>
      )}

      <div className="editor-wrapper">
        <Editor
          key={solution.id}
          height="100%"
          defaultLanguage="javascript"
          value={code}
          onChange={handleCodeChange}
          onMount={handleEditorMount}
          theme="vs-dark"
          options={{
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            wordWrap: 'on',
            automaticLayout: true,
            tabSize: 2,
          }}
        />
      </div>
    </div>
  );
};

export default SolutionEditor;
