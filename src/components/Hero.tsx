/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CREATOR_VIDEO_SCENES, CreatorVideoShowcase } from './CreatorVideoShowcase.tsx';

interface HeroProps {
  onCtaClick: () => void;
  onWorkClick: () => void;
  onCreateWebsiteClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onCtaClick,
  onWorkClick,
  onCreateWebsiteClick,
}) => {
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const ambientScene = CREATOR_VIDEO_SCENES[activeSceneIdx] ?? CREATOR_VIDEO_SCENES[0];

  return (
    <section
      id="home"
      className="relative min-h-[calc(100vh-5rem)] flex items-center justify-center overflow-hidden px-6 sm:px-10 lg:px-14 bg-[#0A0A0A]"
    >
      {/* Cohesive Ambient Studio Backdrop synchronized to the active creative film */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src={ambientScene.image}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-3xl opacity-22 transition-opacity duration-700"
        />

        {/* Subtle Architectural Grid Hairlines matching the creative builder world */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '88px 88px',
            maskImage: 'radial-gradient(ellipse 80% 70% at 65% 48%, black, transparent)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 65% 48%, black, transparent)',
          }}
        />

        {/* Deep Obsidian Left-to-Right Vignette framing the headline cleanly */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to right, rgba(10,10,10,0.98) 0%, rgba(10,10,10,0.92) 38%, rgba(10,10,10,0.78) 70%, rgba(10,10,10,0.88) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0A0A0A] to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent"
        />
      </div>

      {/* Balanced 12-Column Creative Agency Showcase Layout */}
      <div className="relative max-w-7xl mx-auto w-full z-10 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Typography & Primary Actions */}
          <div className="lg:col-span-5 flex flex-col items-start text-left">
            <h1
              className="text-5xl sm:text-6xl xl:text-[74px] font-extrabold tracking-[-0.035em] text-white leading-[0.98]"
              style={{ textWrap: 'balance' }}
            >
              Digital <br />
              growth <br />
              made <span className="text-[#D4F631]">simple.</span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-neutral-300 leading-relaxed max-w-md font-normal">
              Websites and search visibility built to win customers.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                onClick={onCtaClick}
                className="px-7 py-3.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm sm:text-base tracking-tight hover:bg-[#c4e622] active:scale-[0.98] transition-all duration-150 inline-flex items-center gap-2.5 shadow-xl shadow-[#D4F631]/20 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Let&apos;s grow</span>
                <ArrowRight size={17} className="stroke-[2.75]" />
              </button>

              <button
                onClick={onWorkClick}
                className="px-6 py-3.5 rounded-full bg-white/[0.04] hover:bg-white/[0.09] text-neutral-200 border border-white/15 text-sm font-semibold transition-all inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Our work</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* Right Creative Video Showcase Stage */}
          <div className="lg:col-span-7 w-full">
            <CreatorVideoShowcase
              onLaunchBuilder={onCreateWebsiteClick}
              onSceneChange={setActiveSceneIdx}
              variant="hero"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
