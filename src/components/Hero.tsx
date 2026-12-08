/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Waves } from 'lucide-react';
import { HeroWaterCanvas } from './HeroWaterCanvas.tsx';
import { ClientMarquee } from './ClientMarquee.tsx';

interface HeroProps {
  onCtaClick: () => void;
  onWorkClick: () => void;
}

const PLAYFUL_WHISPERS = [
  'Your website called. It wants more visitors.',
  'Still hiding on page 10?',
  "Let's make Google notice you.",
] as const;

export const Hero: React.FC<HeroProps> = ({ onCtaClick, onWorkClick }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0, active: false });
  const rippleTriggerRef = useRef({ x: 0.25, y: 0.15, seq: 0 });
  const lastMoveRippleMsRef = useRef(0);

  const [whisperIdx, setWhisperIdx] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const updatePointerCoordinates = (clientX: number, clientY: number) => {
    const el = sectionRef.current;
    if (!el) return { nx: 0, ny: 0 };
    const rect = el.getBoundingClientRect();
    const nx = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = -(((clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
    pointerTargetRef.current = { x: nx, y: ny, active: true };
    return { nx, ny };
  };

  const triggerWaterRipple = (nx: number, ny: number, cycleWhisper: boolean) => {
    rippleTriggerRef.current = {
      x: nx,
      y: ny,
      seq: rippleTriggerRef.current.seq + 1,
    };
    if (cycleWhisper) {
      setWhisperIdx((prev) => (prev + 1) % PLAYFUL_WHISPERS.length);
      setHasInteracted(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const { nx, ny } = updatePointerCoordinates(e.clientX, e.clientY);
    const now = performance.now();
    if (now - lastMoveRippleMsRef.current > 420) {
      lastMoveRippleMsRef.current = now;
      triggerWaterRipple(nx, ny, false);
    }
  };

  const handlePointerLeave = () => {
    pointerTargetRef.current.active = false;
  };

  const handleBackgroundClick = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    const { nx, ny } = updatePointerCoordinates(e.clientX, e.clientY);
    triggerWaterRipple(nx, ny, true);
  };

  const handleWhisperClick = () => {
    triggerWaterRipple(0.45, -0.1, true);
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleBackgroundClick}
      className="relative min-h-[72svh] md:min-h-[720px] lg:min-h-[calc(100svh-5rem)] flex flex-col overflow-hidden px-5 sm:px-10 lg:px-20 bg-[#0A0A0A]"
    >
      {/* Realistic Three.js flowing water & moving #DFFF00 light surface */}
      <HeroWaterCanvas
        pointerTargetRef={pointerTargetRef}
        rippleTriggerRef={rippleTriggerRef}
      />

      {/* Soft readability vignette behind hero typography */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 72% at 22% 48%, rgba(10,10,10,0.68) 0%, rgba(10,10,10,0.22) 56%, transparent 100%)',
        }}
      />

      {/* Hero Foreground Content */}
      <div className="relative flex-1 max-w-7xl mx-auto w-full z-10 pt-8 sm:pt-10 lg:pt-14 pb-6 sm:pb-8 lg:pb-10 flex flex-col justify-between gap-7 sm:gap-8 lg:gap-10">
        <div className="my-auto py-2 sm:py-4 lg:py-6 max-w-2xl lg:max-w-3xl flex flex-col items-start text-left">
          <h1
            className="text-5xl sm:text-7xl lg:text-[84px] font-extrabold tracking-[-0.035em] text-white leading-[0.98]"
            style={{ textWrap: 'balance' }}
          >
            Digital <br />
            Growth
            <span className="block mt-2.5 text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.02em] leading-[1.15] text-[#DFFF00]">
              Human Approach.
            </span>
          </h1>

          <p className="mt-7 text-base sm:text-xl text-neutral-200 leading-relaxed max-w-xl font-normal">
            We build websites and improve online visibility, helping businesses get noticed and grow.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onCtaClick}
              className="px-8 py-4 rounded-full bg-[#DFFF00] text-[#0A0A0A] font-extrabold text-sm sm:text-base tracking-tight hover:bg-[#d2f200] active:scale-[0.98] transition-all duration-150 inline-flex items-center gap-2.5 shadow-xl shadow-[#DFFF00]/20 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Let&apos;s Talk</span>
              <ArrowRight size={18} className="stroke-[2.75]" />
            </button>

            <button
              type="button"
              onClick={onWorkClick}
              className="px-6 py-4 rounded-full bg-[#121212] hover:bg-[#1B1B1B] text-neutral-100 border border-white/15 text-sm font-semibold transition-all inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Explore</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Sandweg-style moving client marquee (Soluna, ATW, Kintscher Immobilien) */}
        <ClientMarquee />

        {/* Bottom Architectural Identity + Playful Interactive Ripple Micro-Interaction */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4 font-mono uppercase tracking-[0.18em] text-neutral-400">
            <span className="text-white font-bold">Build</span>
            <span className="text-neutral-600">·</span>
            <span className="text-[#DFFF00] font-bold">Grow</span>
          </div>

          <button
            type="button"
            onClick={handleWhisperClick}
            className="group inline-flex items-center gap-2.5 text-left text-neutral-300 hover:text-[#DFFF00] transition-colors cursor-pointer self-start sm:self-auto"
            aria-label="Send a ripple across the water and reveal a playful SEO message"
          >
            <Waves size={15} className="text-[#DFFF00] shrink-0 transition-transform group-hover:scale-110" />
            <AnimatePresence mode="wait">
              <motion.span
                key={whisperIdx}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="font-medium tracking-tight"
              >
                {PLAYFUL_WHISPERS[whisperIdx]}
              </motion.span>
            </AnimatePresence>
            <span className="text-[11px] font-mono text-neutral-500 group-hover:text-neutral-300 hidden md:inline">
              {hasInteracted ? '· Ripple again' : '· Click water'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
