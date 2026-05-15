import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { WATCH_COLORS } from '../data/watchData';

export default function ColorPicker() {
  const { selectedColor, setSelectedColor, viewMode, activeHotspot } = useApp();
  if (viewMode !== 'explore' || activeHotspot) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1, type: 'spring', damping: 20 }}
      style={{
        position: 'fixed', right: '28px', top: '50%', transform: 'translateY(-50%)',
        zIndex: 100, display: 'flex', flexDirection: 'column', gap: '8px',
        background: 'rgba(12,12,20,0.72)', backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '16px', padding: '14px',
      }}
    >
      <div className="color-picker-title">Color</div>
      {WATCH_COLORS.map((color, idx) => (
        <motion.button
          key={color.id}
          className={`color-swatch ${selectedColor === color.id ? 'active' : ''}`}
          style={{
            background: color.id === 'graphite'
              ? `linear-gradient(135deg, ${color.hex}, #1C1C1E)`
              : color.id === 'gold'
              ? `linear-gradient(135deg, #E8D5A3, #C9A96E)`
              : color.hex,
          }}
          onClick={() => setSelectedColor(color.id)}
          title={color.name}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.1 + idx * 0.08, type: 'spring' }}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
        />
      ))}
    </motion.div>
  );
}
