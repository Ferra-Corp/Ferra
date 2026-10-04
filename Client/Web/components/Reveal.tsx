'use client';

import { motion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

type RevealProps = { children: ReactNode; className?: string; style?: CSSProperties };

// Fades + slides a section up as it enters the viewport; replays when it re-enters.
export function Reveal({ children, className, style }: RevealProps) {
  return (
    <motion.section
      className={className}
      style={style}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.1, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}
