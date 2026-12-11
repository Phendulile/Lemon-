/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { HeroWaterCanvas } from './HeroWaterCanvas.tsx';
import teamFaceConversation from '../assets/images/team_face_conversation_1796978977828.jpg';
import teamFaceConversationWebp480 from '../assets/images/team_face_conversation_1796978977828-480w.webp';
import teamFaceConversationWebp800 from '../assets/images/team_face_conversation_1796978977828-800w.webp';
import teamFaceConversationWebp from '../assets/images/team_face_conversation_1796978977828.webp';

interface HeroProps {
  onCtaClick: () => void;
  onWorkClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onCtaClick, onWorkClick }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0, active: false });
  const rippleTriggerRef = useRef({ x: 0.25, y: 0.15, seq: 0 });
  const lastMoveRippleMsRef = useRef(0);

  const updatePointerCoordinates = (clientX: number, clientY: number) => {
    const el = sectionRef.current;
    if (!el) return { nx: 0, ny: 0 };
    const rect = el.getBoundingClientRect();
    const nx = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = -(((clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
    pointerTargetRef.current = { x: nx, y: ny, active: true };
    return { nx, ny };
  };

  const triggerWaterRipple = (nx: number, ny: number) => {
    rippleTriggerRef.current = {
      x: nx,
      y: ny,
      seq: rippleTriggerRef.current.seq + 1,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const { nx, ny } = updatePointerCoordinates(e.clientX, e.clientY);
    const now = performance.now();
    if (now - lastMoveRippleMsRef.current > 420) {
      lastMoveRippleMsRef.current = now;
      triggerWaterRipple(nx, ny);
    }
  };

  const handlePointerLeave = () => {
    pointerTargetRef.current.active = false;
  };

  const handleBackgroundClick = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    const { nx, ny } = updatePointerCoordinates(e.clientX, e.clientY);
    triggerWaterRipple(nx, ny);
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleBackgroundClick}
      className="relative min-h-[72svh] md:min-h-[680px] lg:min-h-[calc(100svh-5rem)] flex flex-col justify-center overflow-hidden px-5 sm:px-10 lg:px-20 bg-[#0A0A0A]"
    >
      {/* WebGL flowing water & moving #DFFF00 light surface */}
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
      <div className="relative max-w-7xl mx-auto w-full z-10 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-12 items-center">
          {/* Headline & Primary Actions */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <h1 className="text-[38px] sm:text-6xl lg:text-[76px] xl:text-[80px] font-extrabold tracking-[-0.035em] text-white leading-[1.02] whitespace-nowrap">
              Digital Growth
              <span className="block mt-2.5 text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.02em] leading-[1.15] text-[#DFFF00]">
                Human Approach.
              </span>
            </h1>

            <p className="mt-6 sm:mt-7 text-base sm:text-xl text-neutral-200 leading-relaxed max-w-xl font-normal">
              Websites and search visibility that help businesses grow.
            </p>

            <div className="mt-8 sm:mt-9 flex flex-wrap items-center gap-4">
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

          {/* Human Team Photo */}
          <div className="lg:col-span-5">
            <div className="relative w-full max-w-md lg:max-w-none mx-auto aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 bg-neutral-900 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
              <picture className="block w-full h-full">
                <source
                  type="image/webp"
                  srcSet={`${teamFaceConversationWebp480} 480w, ${teamFaceConversationWebp800} 800w, ${teamFaceConversationWebp} 1200w`}
                  sizes="(max-width: 1023px) 92vw, 42vw"
                />
                <img
                  src={teamFaceConversation}
                  alt="Lemon Marketing strategists and designers talking directly with a client"
                  width={1200}
                  height={896}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </picture>
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/10 rounded-2xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
