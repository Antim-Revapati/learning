import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Search, X, Code2, Server, FileText, BookOpen, Building2 } from 'lucide-react';
import './GlobalSearch.css';

const TYPE_CONFIG = {
  problem:       { icon: Code2, color: 'var(--accent)', label: 'DSA', path: (s) => `/problem/${s.slug}` },
  'system-design': { icon: Server, color: 'var(--blue)', label: 'System Design', path: (s) => `/system-design/question/${s.slug}` },
  js:            { icon: Code2, color: 'var(--yellow)', label: 'JavaScript', path: (s) => `/js/concept/${s.slug}` },
  react:         { icon: Code2, color: '#61dafb', label: 'React', path: (s) => `/react/concept/${s.slug}` },
  'case-study':  { icon: Building2, color: 'var(--green)', label: 'Case Study', path: (s) => `/case-studies/${s.slug}` },
  note:          { icon: FileText, color: 'var(--text-muted)', label: 'Note', path: (s) => `/problem/${s.problem_slug}` },
};

const GlobalSearch = ({ onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const searchTimer = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (query.length < 2) { setResults(null); return; }

    searchTimer.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(query)}`);
        setResults(res.data);
      } catch { setResults(null); }
      finally { setLoading(false); }
    }, 300);
  }, [query]);

  const go = (path) => { navigate(path); onClose(); };

  const hasResults = results && results.total > 0;

  const sections = results ? [
    { key: 'problems', items: results.problems || [], label: 'DSA Problems', icon: Code2, color: 'var(--accent)' },
    { key: 'sd_questions', items: results.sd_questions || [], label: 'System Design', icon: Server, color: 'var(--blue)' },
    { key: 'js_concepts', items: results.js_concepts || [], label: 'JS / React', icon: BookOpen, color: 'var(--yellow)' },
    { key: 'case_studies', items: results.case_studies || [], label: 'Case Studies', icon: Building2, color: 'var(--green)' },
    { key: 'notes', items: results.notes || [], label: 'Your Notes', icon: FileText, color: 'var(--text-muted)' },
  ].filter(s => s.items.length > 0) : [];

  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-modal" onClick={e => e.stopPropagation()}>
        <div className="search-input-row">
          <Search size={18} color="var(--text-muted)" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search problems, system design, JS/React, case studies, notes..."
            onKeyDown={e => e.key === 'Escape' && onClose()}
          />
          {loading && <span className="spinner" style={{ width: 16, height: 16 }} />}
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={16} /></button>
        </div>

        {query.length >= 2 && (
          <div className="search-results">
            {!hasResults && !loading && (
              <div className="search-empty">No results for "{query}"</div>
            )}

            {sections.map(section => (
              <div key={section.key} className="search-section">
                <div className="search-section-label" style={{ color: section.color }}>
                  <section.icon size={12} /> {section.label}
                </div>
                {section.items.map(item => {
                  const typeConf = TYPE_CONFIG[item.type] || TYPE_CONFIG.problem;
                  const path = section.key === 'notes'
                    ? `/problem/${item.problem_slug}`
                    : section.key === 'sd_questions'
                    ? `/system-design/question/${item.slug}`
                    : section.key === 'js_concepts'
                    ? `/${item.type}/concept/${item.slug}`
                    : section.key === 'case_studies'
                    ? `/case-studies/${item.slug}`
                    : `/problem/${item.slug}`;

                  return (
                    <div key={item.id} className="search-item" onClick={() => go(path)}>
                      {item.difficulty && (
                        <span className={`badge badge-${item.difficulty.toLowerCase()}`}>{item.difficulty}</span>
                      )}
                      {item.company && (
                        <span className="search-company">{item.company}</span>
                      )}
                      <span className="search-item-title">
                        {section.key === 'notes' ? (item.title || item.problem_title) : item.title}
                      </span>
                      <span className="search-item-sub">
                        {item.topic_name}
                        {section.key === 'notes' && item.content && (
                          <> · {item.content.slice(0, 40)}...</>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {!query && (
          <div className="search-hint">
            Search across DSA problems, System Design, JavaScript, React, Case Studies, and your notes
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobalSearch;
