import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Code2, Trophy, Search } from 'lucide-react';

const BottomNav = ({ onSearch }) => (
  <nav className="bottom-nav">
    <NavLink to="/dashboard" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
      <LayoutDashboard size={20} /><span>Home</span>
    </NavLink>
    <NavLink to="/roadmap" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
      <BookOpen size={20} /><span>Roadmap</span>
    </NavLink>
    <button className="bottom-nav-item" onClick={onSearch}>
      <Search size={20} /><span>Search</span>
    </button>
    <NavLink to="/problems" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
      <Code2 size={20} /><span>Problems</span>
    </NavLink>
    <NavLink to="/progress" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
      <Trophy size={20} /><span>Progress</span>
    </NavLink>
  </nav>
);

export default BottomNav;
