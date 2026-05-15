import { motion } from 'framer-motion';

export default function InteractionHint() {
  return (
    <motion.div
      className="interaction-hint"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 2, duration: 0.6 }}
    >
      <div className="interaction-hint-icon">↻</div>
      Arrastra para rotar · Scroll para zoom
    </motion.div>
  );
}
