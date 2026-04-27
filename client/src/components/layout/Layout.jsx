import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import GlobalSearch from '../GlobalSearch';
import useKeyboardShortcuts from '../../hooks/useKeyboardShortcuts';
import {
  LayoutDashboard, BookOpen, Trophy, Bell, Settings, LogOut, Code2, Layers,
  MessageSquare, Building2, Zap, Clock, Calendar, FileText, Search,
  Server, Brain, BarChart2, Cpu, Sun, Moon, X, Menu, ChevronRight
} from 'lucide-react';
import './Layout.css';

const NAV_SECTIONS = [
  {
    label: 'LEARN',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/roadmap', icon: BookOpen, label: 'DSA Roadmap' },
      { to: '/problems', icon: Code2, label: 'All Problems' },
      { to: '/system-design', icon: Server, label: 'System Design' },
      { to: '/lld', icon: Layers, label: 'LLD' },
      { to: '/js', icon: Cpu, label: 'JavaScript' },
      { to: '/react', icon: Code2, label: 'React.js' },
      { to: '/behavioral', icon: MessageSquare, label: 'Behavioral' },
      { to: '/case-studies', icon: BookOpen, label: 'Case Studies' },
    ],
  },
  {
    label: 'PRACTICE',
    items: [
      { to: '/flashcards', icon: Zap, label: 'Flashcards' },
      { to: '/pattern', icon: Brain, label: 'Pattern Mode' },
      { to: '/interview', icon: Clock, label: 'Mock Interview' },
      { to: '/complexity', icon: BarChart2, label: 'Complexity Drill' },
      { to: '/companies', icon: Building2, label: 'Companies' },
    ],
  },
  {
    label: 'TRACK',
    items: [
      { to: '/progress', icon: Trophy, label: 'Progress' },
      { to: '/study-plan', icon: Calendar, label: 'Study Plan' },
      { to: '/revision', icon: Bell, label: 'Revision' },
      { to: '/interview-exp', icon: FileText, label: 'Experiences' },
    ],
  },
];

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useKeyboardShortcuts({ onSearch: () => setShowSearch(true) });

  return (
    <div className="layout" data-theme={theme}>
      {/* Mobile top bar */}
      <div className="mobile-topbar">
        <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
          <Menu size={20} />
        </button>
        <span className="mobile-logo">&lt;/&gt; DSA Platform</span>
        <button className="btn btn-ghost btn-icon" onClick={() => setShowSearch(true)}>
          <Search size={18} />
        </button>
      </div>

      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <span className="sidebar-logo">&lt;/&gt; DSA Platform</span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button className="btn btn-ghost btn-icon" onClick={() => setShowSearch(true)} title="Search (⌘K)">
              <Search size={16} />
            </button>
            <button className="btn btn-ghost btn-icon mobile-only" onClick={() => setSidebarOpen(false)}>
              <X size={16} />
            </button>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_SECTIONS.map(section => (
            <div key={section.label} className="nav-section">
              <div className="nav-section-label">{section.label}</div>
              {section.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon size={16} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
            <div className="user-info">
              <span className="user-name">{user?.name || 'User'}</span>
              <span className="user-email">{user?.email?.slice(0, 20) || ''}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button className="btn btn-ghost btn-icon" onClick={() => navigate('/settings')} title="Settings">
              <Settings size={16} />
            </button>
            <button className="btn btn-ghost btn-icon" onClick={toggleTheme} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button className="btn btn-ghost btn-icon" onClick={() => { logout(); navigate('/login'); }} title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <div className="page-container">
          {children}
        </div>
      </main>

      {showSearch && <GlobalSearch onClose={() => setShowSearch(false)} />}
    </div>
  );
};

export default Layout;
