import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { QUICK_SPECS } from '../data/watchData';

export default function SpecsBar() {
  const { viewMode, activeHotspot } = useApp();
  if (viewMode !== 'explore' || activeHotspot) return null;

  return (
    <motion.div className="specs-bar"
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.5 }}>
      {QUICK_SPECS.map((spec, idx) => (
        <motion.div key={spec.label} style={{ display: 'contents' }}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 + idx * 0.08 }}>
          {idx > 0 && <div className="specs-bar-divider" />}
          <div className="specs-bar-item">
            <span className="specs-bar-value">{spec.value}</span>
            <span className="specs-bar-label">{spec.label}</span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
