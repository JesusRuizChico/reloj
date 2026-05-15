import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { EXPLODED_PARTS, EXPLODED_DETAILS } from '../data/watchData';

export default function ExplodedInfoPanel() {
  const { viewMode, selectedPart, setSelectedPart } = useApp();
  if (viewMode !== 'exploded') return null;

  const part = EXPLODED_PARTS.find(p => p.id === selectedPart);
  const details = part ? EXPLODED_DETAILS[part.id] : null;

  return (
    <>
      {/* Part List Sidebar */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, type: 'spring', damping: 20 }}
        style={{
          position: 'fixed', left: '24px', top: '80px', bottom: '80px',
          zIndex: 100, display: 'flex', flexDirection: 'column', gap: '3px',
          overflowY: 'auto', overflowX: 'hidden',
          paddingRight: '4px',
          scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.08) transparent',
        }}
      >
        {EXPLODED_PARTS.map((p, i) => (
          <motion.button
            key={p.id}
            onClick={() => setSelectedPart(selectedPart === p.id ? null : p.id)}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.04 }}
            style={{
              background: selectedPart === p.id ? 'rgba(0,195,255,0.12)' : 'rgba(12,12,20,0.72)',
              backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
              border: selectedPart === p.id ? '1px solid rgba(0,195,255,0.35)' : '1px solid rgba(255,255,255,0.06)',
              borderRadius: '10px', padding: '8px 14px',
              color: selectedPart === p.id ? '#00C3FF' : 'rgba(255,255,255,0.6)',
              cursor: 'pointer', fontSize: '0.72rem',
              fontWeight: selectedPart === p.id ? 600 : 400,
              fontFamily: 'Inter, sans-serif', textAlign: 'left',
              transition: 'all 0.3s ease',
              display: 'flex', alignItems: 'center', gap: '8px', minWidth: '200px',
              flexShrink: 0,
            }}
          >
            <span style={{
              width: '5px', height: '5px', borderRadius: '50%',
              background: selectedPart === p.id ? '#00C3FF' : 'rgba(255,255,255,0.25)',
              flexShrink: 0, boxShadow: selectedPart === p.id ? '0 0 6px rgba(0,195,255,0.5)' : 'none',
            }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
          </motion.button>
        ))}
      </motion.div>

      {/* Detail Panel */}
      <AnimatePresence>
        {details && (
          <motion.div className="info-panel"
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <button className="info-panel-close" onClick={() => setSelectedPart(null)}>✕</button>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <span className="info-panel-badge">COMPONENTE INTERNO</span>
            </motion.div>

            <motion.h2 className="info-panel-title"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              {details.title}
            </motion.h2>

            <motion.p className="info-panel-description" style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)' }}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              {details.subtitle}
            </motion.p>

            <motion.div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
              {details.facts.map((fact, idx) => (
                <motion.div key={idx}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + idx * 0.04 }}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: '10px',
                    padding: '8px 12px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    borderRadius: '8px', fontSize: '0.78rem',
                    color: 'rgba(255,255,255,0.82)', lineHeight: 1.5,
                  }}
                >
                  <span style={{ color: '#00C3FF', fontSize: '0.4rem', marginTop: '6px', flexShrink: 0 }}>●</span>
                  {fact}
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
