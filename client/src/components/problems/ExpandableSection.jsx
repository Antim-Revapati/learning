import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import './ExpandableSection.css';

const ExpandableSection = ({ icon: Icon, title, color = 'var(--accent)', children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`expandable-section ${open ? 'open' : ''}`}>
      <button className="expandable-header" onClick={() => setOpen(o => !o)}>
        <div className="expandable-title">
          <div className="expandable-icon" style={{ background: `color-mix(in srgb, ${color} 15%, transparent)`, color }}>
            <Icon size={15} />
          </div>
          <span>{title}</span>
        </div>
        {open ? <ChevronUp size={15} color="var(--text-muted)" /> : <ChevronDown size={15} color="var(--text-muted)" />}
      </button>
      {open && <div className="expandable-body">{children}</div>}
    </div>
  );
};

export default ExpandableSection;
