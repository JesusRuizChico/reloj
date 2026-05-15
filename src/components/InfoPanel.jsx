import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';

export default function InfoPanel() {
  const { viewMode, activeHotspot, setActiveHotspot, setCameraTarget } = useApp();

  if (viewMode !== 'explore' || !activeHotspot) return null;

  const close = () => {
    setActiveHotspot(null);
    setCameraTarget({ position: [0, 1.2, 4.5], lookAt: [0, 0, 0] });
  };

  return (
    <AnimatePresence>
      <motion.div className="info-panel"
        initial={{ opacity: 0, x: 60, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 60, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        key={activeHotspot.id}
      >
        <button className="info-panel-close" onClick={close}>✕</button>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <span className="info-panel-badge">{activeHotspot.badge}</span>
        </motion.div>

        <motion.h2 className="info-panel-title"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          {activeHotspot.title}
        </motion.h2>

        <motion.p className="info-panel-description"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          {activeHotspot.description}
        </motion.p>

        <motion.div className="info-panel-specs"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          {activeHotspot.specs.map((spec, idx) => (
            <motion.div className="spec-item" key={idx}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 + idx * 0.04 }}>
              <div className="spec-icon">{spec.icon}</div>
              <div className="spec-content">
                <div className="spec-label">{spec.label}</div>
                <div className="spec-value">{spec.value}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
