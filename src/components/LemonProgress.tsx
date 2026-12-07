/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  durationMs?: number;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  suffix = '',
  durationMs = 750,
}) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const startVal = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (value - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
};

interface LemonProgressBadgeProps {
  mode?: 'idle' | 'scanning' | 'ready';
  progress?: number; // 0..100
  size?: 'sm' | 'md';
}

/**
 * Crisp geometric lemon mark & progress ring — playful yet executive, tailored to #D4F631 / #0A0A0A.
 */
export const LemonProgressRing: React.FC<LemonProgressBadgeProps> = ({
  mode = 'ready',
  progress = 72,
  size = 'md',
}) => {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, progress));
  const strokeDashoffset = circumference * (1 - clamped / 100);
  const dimClass = size === 'sm' ? 'w-12 h-12' : 'w-16 h-16';

  return (
    <div
      className={`relative ${dimClass} shrink-0 flex items-center justify-center`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="rgba(212, 246, 49, 0.05)"
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth="2.5"
        />
        <motion.circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="#D4F631"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeDasharray={circumference}
          animate={
            mode === 'scanning'
              ? {
                  strokeDashoffset: [
                    circumference * 0.78,
                    circumference * 0.16,
                    circumference * 0.56,
                  ],
                  rotate: [0, 360],
                }
              : mode === 'idle'
              ? {
                  strokeDashoffset: [circumference * 0.65, circumference * 0.35, circumference * 0.65],
                }
              : { strokeDashoffset }
          }
          transition={
            mode === 'scanning'
              ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
              : mode === 'idle'
              ? { duration: 4, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
          }
          style={{ transformOrigin: '32px 32px' }}
        />
      </svg>

      {/* Geometric lemon character emblem */}
      <motion.svg
        viewBox="0 0 32 32"
        className={size === 'sm' ? 'w-6 h-6 absolute' : 'w-8 h-8 absolute'}
        animate={
          mode === 'scanning'
            ? { y: [0, -2, 0], rotate: [-4, 4, -4] }
            : mode === 'idle'
            ? { y: [0, -1.5, 0] }
            : { y: 0, rotate: 0 }
        }
        transition={
          mode === 'scanning'
            ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
            : mode === 'idle'
            ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.3 }
        }
      >
        {/* Minimalist leaf */}
        <path
          d="M17.5 6.8C19.6 4.7 22.8 4.8 23.6 5.4C23.1 7.6 20.8 9.2 18 9.1"
          fill="#D4F631"
          fillOpacity="0.85"
        />
        {/* Clean lemon silhouette */}
        <path
          d="M8.4 16.5C8.4 11.9 12.1 8.8 16.4 8.8C20.9 8.8 24.4 11.7 24.4 16.2C24.4 20.8 20.6 23.8 16.2 23.8C11.9 23.8 8.4 20.9 8.4 16.5Z"
          fill="#D4F631"
          fillOpacity="0.14"
          stroke="#D4F631"
          strokeWidth="1.6"
        />
        {/* Subtle minimal eyes & expression */}
        <circle cx="13.8" cy="15.5" r="1.05" fill="#D4F631" />
        <circle cx="18.6" cy="15.5" r="1.05" fill="#D4F631" />
        <path
          d={mode === 'scanning' ? 'M14.5 18.7H17.9' : 'M14.2 18.2C15 19.3 17.4 19.3 18.2 18.2'}
          stroke="#D4F631"
          strokeWidth="1.35"
          strokeLinecap="round"
          fill="none"
        />
      </motion.svg>
    </div>
  );
};
