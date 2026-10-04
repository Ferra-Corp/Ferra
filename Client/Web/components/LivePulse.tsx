'use client';

import { motion } from 'motion/react';

export function LivePulse({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      className="condensed"
      style={{ display: 'inline-block', fontSize: 26 }}
      animate={{ scale: [1, 1.06, 1] }}
      transition={{ duration: 1.8, ease: 'easeInOut', repeat: Infinity }}
    >
      {children}
    </motion.div>
  );
}
