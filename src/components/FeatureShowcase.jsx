import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';

const FEATURES = [
  {
    id: 'health',
    icon: '❤️',
    title: 'Salud Avanzada',
    subtitle: 'BioActive Sensor 4ª Gen',
    stats: [
      { label: 'Frecuencia Cardíaca', value: '72', unit: 'bpm', color: '#ff4444', percent: 72, icon: '💓' },
      { label: 'SpO2', value: '98', unit: '%', color: '#4488ff', percent: 98, icon: '🫁' },
      { label: 'Estrés', value: '28', unit: '/100', color: '#44cc44', percent: 28, icon: '🧘' },
      { label: 'Temperatura', value: '36.4', unit: '°C', color: '#ffaa00', percent: 65, icon: '🌡️' },
    ],
    detail: 'Monitoreo continuo 24/7 con sensores ópticos PPG multi-canal, impedancia bioeléctrica BIA, y detección de Apnea del Sueño aprobada por la FDA.',
  },
  {
    id: 'performance',
    icon: '⚡',
    title: 'Rendimiento',
    subtitle: 'Exynos W1000 · 3nm GAA',
    stats: [
      { label: 'CPU Performance', value: '3×', unit: 'más rápido', color: '#00C3FF', percent: 90, icon: '🧠' },
      { label: 'Eficiencia', value: '30', unit: '% menos consumo', color: '#44cc88', percent: 70, icon: '🔋' },
      { label: 'GPU', value: '2×', unit: 'vs anterior', color: '#aa66ff', percent: 80, icon: '🎮' },
      { label: 'RAM', value: '2', unit: 'GB LPDDR5', color: '#ffaa44', percent: 60, icon: '💾' },
    ],
    detail: 'Paquete SIP-ePoP con litografía de 3nm GAA. CPU Penta-Core: 1×Cortex-A78 @ 1.6GHz + 4×Cortex-A55 @ 1.5GHz.',
  },
  {
    id: 'battery',
    icon: '🔋',
    title: 'Batería',
    subtitle: '435 mAh · Carga WPC 10W',
    stats: [
      { label: 'Duración Normal', value: '40+', unit: 'horas', color: '#44cc44', percent: 85, icon: '⏱️' },
      { label: 'Carga Completa', value: '60', unit: 'min', color: '#00C3FF', percent: 95, icon: '⚡' },
      { label: 'AOD Activo', value: '30+', unit: 'horas', color: '#ffaa00', percent: 70, icon: '🖥️' },
      { label: 'Consumo Idle', value: '<1', unit: 'W', color: '#88ff88', percent: 15, icon: '💤' },
    ],
    detail: 'Motor AOD 2.5D dedicado que renderiza Always-On sin despertar la CPU. Gestión agresiva que migra apps de LPDDR5 a eMMC.',
  },
  {
    id: 'connectivity',
    icon: '📡',
    title: 'Conectividad',
    subtitle: 'LTE · GPS Dual · BT 5.3',
    stats: [
      { label: 'LTE Descarga', value: '150', unit: 'Mbps', color: '#00C3FF', percent: 75, icon: '📶' },
      { label: 'GPS Precisión', value: 'L1+L5', unit: 'dual-band', color: '#44cc44', percent: 95, icon: '🛰️' },
      { label: 'Bluetooth', value: '5.3', unit: 'LE+A2DP', color: '#4488ff', percent: 88, icon: '🔵' },
      { label: 'Wi-Fi', value: 'Dual', unit: '2.4+5GHz', color: '#aa66ff', percent: 70, icon: '📶' },
    ],
    detail: 'Modelo SM-L335F con eSIM integrada. GPS dual-band elimina errores por rebote en edificios. NFC circular para Samsung Pay.',
  },
];

function StatBar({ stat, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 + index * 0.06 }}
      style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        padding: '8px 0',
      }}
    >
      <span style={{ fontSize: '1.1rem', width: '24px', textAlign: 'center' }}>{stat.icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          marginBottom: '4px',
        }}>
          <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.5px' }}>
            {stat.label}
          </span>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', fontFamily: "'Space Grotesk', sans-serif" }}>
            {stat.value}<span style={{ fontSize: '0.6rem', fontWeight: 400, color: 'rgba(255,255,255,0.5)', marginLeft: '3px' }}>{stat.unit}</span>
          </span>
        </div>
        {/* Progress bar */}
        <div style={{
          height: '3px', background: 'rgba(255,255,255,0.06)',
          borderRadius: '4px', overflow: 'hidden',
        }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stat.percent}%` }}
            transition={{ delay: 0.3 + index * 0.08, duration: 0.8, ease: 'easeOut' }}
            style={{
              height: '100%', borderRadius: '4px',
              background: `linear-gradient(90deg, ${stat.color}88, ${stat.color})`,
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default function FeatureShowcase() {
  const { viewMode, activeHotspot } = useApp();
  const [activeFeature, setActiveFeature] = useState(null);

  if (viewMode !== 'explore' || activeHotspot) return null;

  return (
    <>
      {/* Feature pills — bottom left */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        style={{
          position: 'fixed', left: '28px', bottom: '90px', zIndex: 95,
          display: 'flex', flexDirection: 'column', gap: '5px',
        }}
      >
        {FEATURES.map((f, i) => (
          <motion.button
            key={f.id}
            onClick={() => setActiveFeature(activeFeature?.id === f.id ? null : f)}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.6 + i * 0.08 }}
            whileHover={{ x: 4 }}
            style={{
              background: activeFeature?.id === f.id
                ? 'rgba(0,195,255,0.1)'
                : 'rgba(12,12,20,0.6)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: activeFeature?.id === f.id
                ? '1px solid rgba(0,195,255,0.3)'
                : '1px solid rgba(255,255,255,0.05)',
              borderRadius: '10px',
              padding: '8px 14px',
              color: activeFeature?.id === f.id ? '#00C3FF' : 'rgba(255,255,255,0.6)',
              cursor: 'pointer',
              fontSize: '0.72rem',
              fontWeight: 500,
              fontFamily: 'Inter, sans-serif',
              textAlign: 'left',
              transition: 'all 0.3s ease',
              display: 'flex', alignItems: 'center', gap: '8px',
            }}
          >
            <span style={{ fontSize: '0.9rem' }}>{f.icon}</span>
            {f.title}
          </motion.button>
        ))}
      </motion.div>

      {/* Feature Detail Panel */}
      <AnimatePresence>
        {activeFeature && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{
              position: 'fixed', left: '28px', bottom: '310px', zIndex: 96,
              width: '300px',
              background: 'linear-gradient(135deg, rgba(12,12,20,0.85), rgba(8,8,16,0.8))',
              backdropFilter: 'blur(28px)',
              WebkitBackdropFilter: 'blur(28px)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '16px',
              padding: '20px',
              boxShadow: '0 16px 48px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)',
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span style={{ fontSize: '1.3rem' }}>{activeFeature.icon}</span>
              <div>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: '1rem', fontWeight: 700, color: '#fff',
                }}>{activeFeature.title}</div>
                <div style={{
                  fontSize: '0.6rem', color: 'rgba(255,255,255,0.35)',
                  letterSpacing: '1.5px', textTransform: 'uppercase',
                }}>{activeFeature.subtitle}</div>
              </div>
            </div>

            {/* Stats */}
            <div style={{ margin: '12px 0' }}>
              {activeFeature.stats.map((stat, i) => (
                <StatBar key={stat.label} stat={stat} index={i} />
              ))}
            </div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{
                fontSize: '0.72rem', lineHeight: 1.6,
                color: 'rgba(255,255,255,0.45)',
                borderTop: '1px solid rgba(255,255,255,0.05)',
                paddingTop: '10px', marginTop: '4px',
              }}
            >
              {activeFeature.detail}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
