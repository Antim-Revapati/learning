import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import {
  Plus, Trash2, Edit2, Check, X, ChevronLeft, ChevronRight,
  ChevronDown, FileText, GitBranch, Layers, Save
} from 'lucide-react';
import toast from 'react-hot-toast';
import DiagramEditor from '../components/notes/DiagramEditor';
import './TopicNotes.css';

const NOTE_COLORS = [
  { value: '#2a2a2a', text: '#e8e8e8', label: 'Default' },
  { value: '#1a2a1a', text: '#00b8a3', label: 'Green' },
  { value: '#2a1a1a', text: '#ef4743', label: 'Red' },
  { value: '#2a2a1a', text: '#ffc01e', label: 'Yellow' },
  { value: '#1a1a2a', text: '#4f8ef7', label: 'Blue' },
  { value: '#2a1a2a', text: '#a78bfa', label: 'Purple' },
];

const NoteItem = ({ note, level = 0, allNotes, onUpdate, onDelete, onAddChild, onSelect, selected }) => {
  const [collapsed, setCollapsed] = useState(false);
  const children = allNotes.filter(n => n.parent_id === note.id);
  const isSelected = selected?.id === note.id;
  const color = NOTE_COLORS.find(c => c.value === note.color) || NOTE_COLORS[0];

  return (
    <div className="tn-tree-item">
      <div
        className={`tn-tree-row ${isSelected ? 'active' : ''}`}
        style={{ paddingLeft: 12 + level * 20 }}
        onClick={() => onSelect(note)}
      >
        {children.length > 0 && (
          <button className="tn-collapse-btn" onClick={e => { e.stopPropagation(); setCollapsed(c => !c); }}>
            {collapsed ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
          </button>
        )}
        {children.length === 0 && <span style={{ width: 16 }} />}
        <div className="tn-type-icon" style={{ color: color.text }}>
          {note.note_type === 'diagram' ? <GitBranch size={13} /> :
           note.note_type === 'subtopic' ? <Layers size={13} /> :
           <FileText size={13} />}
        </div>
        <span className="tn-item-title" style={{ color: isSelected ? color.text : 'var(--text-primary)' }}>
          {note.title}
        </span>
        <div className="tn-item-actions">
          <button className="btn btn-ghost btn-icon" title="Add child" onClick={e => { e.stopPropagation(); onAddChild(note); }}>
            <Plus size={11} />
          </button>
          <button className="btn btn-ghost btn-icon" title="Delete" onClick={e => { e.stopPropagation(); onDelete(note.id); }}>
            <Trash2 size={11} />
          </button>
        </div>
      </div>

      {!collapsed && children.map(child => (
        <NoteItem key={child.id} note={child} level={level + 1} allNotes={allNotes}
          onUpdate={onUpdate} onDelete={onDelete} onAddChild={onAddChild}
          onSelect={onSelect} selected={selected} />
      ))}
    </div>
  );
};

const TopicNotes = () => {
  const { topicSlug } = useParams();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [topic, setTopic] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editColor, setEditColor] = useState('#2a2a2a');
  const [showNewForm, setShowNewForm] = useState(false);
  const [newNote, setNewNote] = useState({ title: '', note_type: 'note', parent_id: null });
  const saveTimer = useRef(null);

  useEffect(() => {
    Promise.all([
      api.get(`/topics/${topicSlug}`),
      api.get(`/topics/${topicSlug}/notes`),
    ]).then(([t, n]) => {
      setTopic(t.data);
      setNotes(n.data);
    }).finally(() => setLoading(false));
  }, [topicSlug]);

  useEffect(() => {
    if (selected) {
      setEditTitle(selected.title || '');
      setEditContent(selected.content || '');
      setEditColor(selected.color || '#2a2a2a');
    }
  }, [selected?.id]);

  // Autosave content
  const handleContentChange = (val) => {
    setEditContent(val);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveNote(val, null), 2000);
  };

  const saveNote = async (content, diagram_data) => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await api.put(`/topic-notes/${selected.id}`, {
        title: editTitle,
        content: content !== null ? content : editContent,
        color: editColor,
        diagram_data: diagram_data || null,
      });
      setNotes(prev => prev.map(n => n.id === res.data.id ? res.data : n));
      setSelected(res.data);
      toast.success('Saved', { id: 'tn-save', duration: 1000 });
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const createNote = async () => {
    if (!newNote.title.trim()) return toast.error('Title required');
    try {
      const res = await api.post(`/topics/${topicSlug}/notes`, newNote);
      setNotes(prev => [...prev, res.data]);
      setSelected(res.data);
      setShowNewForm(false);
      setNewNote({ title: '', note_type: 'note', parent_id: null });
      toast.success('Created', { id: 'tn-create' });
    } catch {
      toast.error('Failed to create');
    }
  };

  const deleteNote = async (id) => {
    if (!window.confirm('Delete this note and all its children?')) return;
    try {
      await api.delete(`/topic-notes/${id}`);
      setNotes(prev => prev.filter(n => n.id !== id && n.parent_id !== id));
      if (selected?.id === id) setSelected(null);
      toast.success('Deleted', { id: 'tn-delete' });
    } catch {
      toast.error('Failed to delete');
    }
  };

  const addChild = (parentNote) => {
    setNewNote({ title: '', note_type: 'note', parent_id: parentNote.id });
    setShowNewForm(true);
  };

  const rootNotes = notes.filter(n => !n.parent_id);
  const selectedColor = NOTE_COLORS.find(c => c.value === editColor) || NOTE_COLORS[0];

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="topic-notes-page">
      <div className="tn-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/roadmap/${topicSlug}`)}>
          <ChevronLeft size={16} /> Back
        </button>
        <h1>{topic?.name} — Notes</h1>
      </div>

      <div className="tn-layout">
        {/* Sidebar tree */}
        <div className="tn-sidebar">
          <div className="tn-sidebar-header">
            <span>Notes</span>
            <button className="btn btn-primary btn-sm" onClick={() => { setNewNote({ title: '', note_type: 'note', parent_id: null }); setShowNewForm(true); }}>
              <Plus size={14} />
            </button>
          </div>

          {showNewForm && (
            <div className="tn-new-form">
              <input
                autoFocus
                placeholder="Note title..."
                value={newNote.title}
                onChange={e => setNewNote(n => ({ ...n, title: e.target.value }))}
                onKeyDown={e => { if (e.key === 'Enter') createNote(); if (e.key === 'Escape') setShowNewForm(false); }}
              />
              <div className="tn-type-select">
                {[
                  { value: 'note', icon: FileText, label: 'Note' },
                  { value: 'subtopic', icon: Layers, label: 'Subtopic' },
                  { value: 'diagram', icon: GitBranch, label: 'Diagram' },
                ].map(t => (
                  <button
                    key={t.value}
                    className={`tn-type-btn ${newNote.note_type === t.value ? 'active' : ''}`}
                    onClick={() => setNewNote(n => ({ ...n, note_type: t.value }))}
                  >
                    <t.icon size={13} /> {t.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-primary btn-sm" onClick={createNote}>Create</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setShowNewForm(false)}>Cancel</button>
              </div>
            </div>
          )}

          <div className="tn-tree">
            {rootNotes.length === 0 && !showNewForm && (
              <div className="empty-state" style={{ padding: '20px 12px', fontSize: 12 }}>
                No notes yet. Click + to create.
              </div>
            )}
            {rootNotes.map(note => (
              <NoteItem key={note.id} note={note} allNotes={notes}
                onUpdate={n => setNotes(prev => prev.map(x => x.id === n.id ? n : x))}
                onDelete={deleteNote}
                onAddChild={addChild}
                onSelect={setSelected}
                selected={selected}
              />
            ))}
          </div>
        </div>

        {/* Editor */}
        <div className="tn-editor">
          {!selected ? (
            <div className="empty-state" style={{ flex: 1 }}>
              <FileText size={32} color="var(--text-muted)" />
              <p>Select a note or create a new one</p>
            </div>
          ) : (
            <div className="tn-editor-content" style={{ background: editColor, flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div className="tn-editor-toolbar">
                <input
                  className="tn-title-input"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  onBlur={() => saveNote(null, null)}
                  style={{ color: selectedColor.text }}
                />
                <div className="tn-color-row">
                  {NOTE_COLORS.map(c => (
                    <button
                      key={c.value}
                      className={`color-dot ${editColor === c.value ? 'active' : ''}`}
                      style={{ background: c.text, boxShadow: editColor === c.value ? `0 0 0 2px ${c.text}` : 'none' }}
                      onClick={() => setEditColor(c.value)}
                      title={c.label}
                    />
                  ))}
                  <button className="btn btn-ghost btn-sm" onClick={() => saveNote(null, null)} disabled={saving}>
                    {saving ? <span className="spinner" style={{ width: 12, height: 12 }} /> : <><Save size={13} /> Save</>}
                  </button>
                </div>
              </div>

              {selected.note_type === 'diagram' ? (
                <DiagramEditor
                  data={selected.diagram_data}
                  onSave={(diagramData) => saveNote(null, diagramData)}
                />
              ) : (
                <textarea
                  className="tn-textarea"
                  value={editContent}
                  onChange={e => handleContentChange(e.target.value)}
                  placeholder={selected.note_type === 'subtopic'
                    ? 'Write your subtopic notes here...\n\nTip: Use this to organize theory, patterns, templates...'
                    : 'Write your notes here...\n\nTip: Capture insights, patterns, aha moments...'}
                  style={{ color: selectedColor.text }}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopicNotes;
