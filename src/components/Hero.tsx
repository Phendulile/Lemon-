/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { HeroWaterCanvas } from './HeroWaterCanvas.tsx';
import { useLanguage } from '../i18n/LanguageContext.tsx';

interface HeroProps {
  onCtaClick: () => void;
  onWorkClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onCtaClick, onWorkClick }) => {
  const { lang } = useLanguage();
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
      className="relative min-h-[calc(100svh-5rem)] flex flex-col justify-center overflow-hidden px-6 sm:px-10 lg:px-20 bg-[#0A0A0A]"
    >
      {/* WebGL flowing water & moving #DFFF00 light surface */}
      <HeroWaterCanvas
        pointerTargetRef={pointerTargetRef}
        rippleTriggerRef={rippleTriggerRef}
      />

      {/* Soft readability vignette behind left-aligned hero typography */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none [background:radial-gradient(ellipse_96%_44%_at_44%_48%,rgba(10,10,10,0.82)_0%,rgba(10,10,10,0.44)_56%,transparent_90%)] sm:[background:radial-gradient(ellipse_62%_78%_at_20%_50%,rgba(10,10,10,0.78)_0%,rgba(10,10,10,0.28)_52%,transparent_82%)]"
      />

      {/* Seamless fade into the header above and Services section below */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-20 pointer-events-none bg-gradient-to-b from-[#0A0A0A]/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 sm:h-36 pointer-events-none bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/55 to-transparent"
      />

      {/* Hero Foreground Content */}
      <div className="relative max-w-7xl mx-auto w-full z-10 pt-10 pb-20 sm:py-20 lg:py-24">
        <div className="flex flex-col items-start text-left max-w-3xl">
          <h1 className="text-[clamp(2.2rem,9.8vw,3.25rem)] sm:text-6xl lg:text-[78px] xl:text-[84px] font-extrabold tracking-[-0.035em] text-white leading-[1.03]">
            {lang === 'de' ? 'Digitales Wachstum' : 'Digital Growth'}
            <span className="block mt-2.5 text-[clamp(1.5rem,6.5vw,2.15rem)] sm:text-4xl lg:text-[44px] font-bold tracking-[-0.02em] leading-[1.15] text-[#DFFF00]">
              {lang === 'de' ? 'Menschlich gedacht.' : 'Human Approach.'}
            </span>
          </h1>

          <p className="mt-5 sm:mt-7 text-[15px] sm:text-xl text-neutral-200 leading-relaxed max-w-[34ch] sm:max-w-xl font-normal text-balance">
            {lang === 'de'
              ? 'Wir gestalten Websites und Sichtbarkeit, die aus Besuchern echte Kunden machen.'
              : 'Websites and search visibility that help businesses grow.'}
          </p>

          <div className="mt-7 sm:mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onCtaClick}
                className="px-6 py-3.5 sm:px-8 sm:py-4 rounded-full bg-[#DFFF00] text-[#0A0A0A] font-extrabold text-sm sm:text-base tracking-tight hover:bg-[#d2f200] active:scale-[0.98] transition-all duration-150 inline-flex items-center gap-2 sm:gap-2.5 shadow-xl shadow-[#DFFF00]/20 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{lang === 'de' ? 'Gespräch starten' : "Let's Talk"}</span>
                <ArrowRight size={17} className="stroke-[2.75] sm:w-[18px] sm:h-[18px]" />
              </button>

              <button
                type="button"
                onClick={onWorkClick}
                className="px-5 py-3.5 sm:px-6 sm:py-4 rounded-full bg-[#121212]/90 hover:bg-[#1B1B1B] text-neutral-100 border border-white/15 text-sm font-semibold transition-all inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 backdrop-blur-sm"
              >
                <span>{lang === 'de' ? 'Projekte ansehen' : 'Explore'}</span>
                <ArrowRight size={15} />
              </button>
          </div>
        </div>
      </div>
    </section>
  );
};
