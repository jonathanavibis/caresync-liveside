'use client';

import { motion, useScroll, useSpring } from 'motion/react';

/**
 * Subtle top reading/scroll progress bar driven by window scroll position.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-primary via-teal-400 to-cyan-500"
    />
  );
}

/**
 * Smooth scroll-triggered reveal animation for page sections and content blocks.
 */
export function ScrollReveal({ children, className = '', delay = 0, y = 20 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle hover lift and tactile click press wrapper for interactive cards.
 */
export function InteractiveCardMotion({ children, className = '' }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
