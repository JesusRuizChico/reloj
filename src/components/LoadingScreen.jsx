import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

export default function LoadingScreen() {
  const { isLoaded, setIsLoaded } = useApp();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => { setIsLoaded(true); setTimeout(() => setVisible(false), 1000); }, 400);
          return 100;
        }
        const inc = prev < 30 ? 6 : prev < 60 ? 4 : prev < 85 ? 2 : 1;
        return Math.min(prev + inc, 100);
      });
    }, 80);
    return () => clearInterval(interval);
  }, [setIsLoaded]);

  if (!visible) return null;

  return (
    <motion.div className={`loading-screen ${isLoaded ? 'loaded' : ''}`}
      initial={{ opacity: 1 }} animate={{ opacity: isLoaded ? 0 : 1 }} transition={{ duration: 1 }}>

      {/* Ambient glow */}
      <div style={{
        position: 'absolute', width: '500px', height: '500px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,195,255,0.06) 0%, transparent 70%)',
        top: '40%', left: '50%', transform: 'translate(-50%, -50%)',
        animation: 'glow 3s ease-in-out infinite',
      }} />

      <motion.div className="loading-logo"
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8 }}>
        Samsung
      </motion.div>

      <motion.div className="loading-sub"
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}>
        Galaxy Watch8
      </motion.div>

      <motion.div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.2)', letterSpacing: '2px', marginBottom: '28px' }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        SM-L335F · 44mm LTE
      </motion.div>

      <div className="loading-bar-container">
        <motion.div className="loading-bar" initial={{ width: 0 }} animate={{ width: `${progress}%` }} />
      </div>

      <motion.div className="loading-text"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
        {progress < 100 ? 'Preparando experiencia inmersiva...' : '✓ Listo'}
      </motion.div>
    </motion.div>
  );
}
