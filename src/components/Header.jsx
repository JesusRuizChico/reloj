import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

export default function Header() {
  const { viewMode, setViewMode, resetView } = useApp();
  const handleMode = (mode) => { resetView(); setViewMode(mode); };

  return (
    <motion.header className="header"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.6 }}
    >
      <div className="header-brand">
        <span className="header-brand-logo">Samsung</span>
        <span className="header-brand-divider" />
        <span className="header-brand-product">Galaxy Watch8</span>
        <span className="header-brand-model">SM-L335F · 44mm LTE</span>
      </div>
      <nav className="header-nav">
        <button className={`nav-btn ${viewMode === 'explore' ? 'active' : ''}`} onClick={() => handleMode('explore')}>
          🔍 Explorar
        </button>
        <button className={`nav-btn ${viewMode === 'exploded' ? 'active' : ''}`} onClick={() => handleMode('exploded')}>
          🔧 Desarmar
        </button>
      </nav>
    </motion.header>
  );
}
