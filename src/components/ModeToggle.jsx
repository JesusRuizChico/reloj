import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

export default function ModeToggle() {
  const { viewMode, setViewMode, resetView } = useApp();

  const handleMode = (mode) => {
    resetView();
    setViewMode(mode);
  };

  return (
    <motion.div
      className="mode-toggle"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, type: 'spring', damping: 20 }}
    >
      <button
        className={`mode-btn ${viewMode === 'explore' ? 'active' : ''}`}
        onClick={() => handleMode('explore')}
      >
        <span className="mode-btn-icon">🔍</span>
        Explorar
      </button>
      <button
        className={`mode-btn ${viewMode === 'exploded' ? 'active' : ''}`}
        onClick={() => handleMode('exploded')}
      >
        <span className="mode-btn-icon">🔧</span>
        Desarmar
      </button>
    </motion.div>
  );
}
