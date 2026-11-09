/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight } from 'lucide-react';
import heroBgImage from '../assets/images/hero_coastal_twilight_1794211507956.jpg';

interface HeroProps {
  onCtaClick: () => void;
  onExploreClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onCtaClick, onExploreClick }) => {
  return (
    <section id="home" className="relative min-h-[92vh] flex items-center justify-center overflow-hidden px-6 sm:px-12 lg:px-20 bg-[#0A0A0A]">
      {/* 
        Ultra High-Resolution Cinematic Photographic Background (8K Quality)
        Spans 100% of the viewport width and height with zero vertical division.
      */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        {/* Full-bleed, high-resolution continuous photograph */}
        <img
          src={heroBgImage}
          alt="Lone traveler standing on coastal cliff overlooking the ocean at sunset"
          className="absolute inset-0 w-full h-full object-cover object-[68%_40%] sm:object-[72%_35%] lg:object-[75%_35%] brightness-[0.88] contrast-[1.08]"
        />

        {/* 
          Continuous, seamless horizontal vignette:
          Naturally darkens the left side for crisp typography while keeping the sunset
          and traveler luminous on the right. 100% full-width, zero hard dividing lines.
        */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to right, rgba(10,10,10,0.96) 0%, rgba(10,10,10,0.85) 30%, rgba(10,10,10,0.45) 55%, rgba(10,10,10,0.15) 75%, transparent 100%)',
          }}
        />

        {/* Subtle top & bottom edge blend into dark canvas */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0A0A0A] via-[#0A0A0A]/60 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent pointer-events-none" />
      </div>

      {/* Hero Foreground Content: Exact text from the image draft */}
      <div className="relative max-w-7xl mx-auto w-full z-10 py-16 lg:py-24">
        <div className="max-w-2xl lg:max-w-3xl flex flex-col items-start text-left">
          
          {/* Desktop Headline (Exact line cadence from laptop mockup in image draft) */}
          <div className="hidden sm:block">
            <h1
              className="text-6xl sm:text-7xl lg:text-[90px] font-extrabold tracking-[-0.035em] text-white leading-[0.98]"
              style={{ textWrap: 'balance' }}
            >
              Digital <br />
              growth <br />
              made <span className="text-[#D4F631]">simple.</span>
            </h1>

            {/* Subtitle from the laptop screen mockup */}
            <div className="mt-8 space-y-1.5">
              <p className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Websites. SEO. AI Automations.
              </p>
              <p className="text-base sm:text-lg text-neutral-300 font-normal">
                Real results for modern businesses.
              </p>
            </div>

            {/* Primary CTA Button: Exact pill shape from laptop screen */}
            <div className="mt-9 flex items-center gap-4">
              <button
                onClick={onCtaClick}
                className="px-8 py-4 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-base tracking-tight hover:bg-[#c4e622] active:scale-[0.98] transition-all duration-150 inline-flex items-center gap-2.5 shadow-xl shadow-[#D4F631]/25 cursor-pointer whitespace-nowrap"
              >
                <span>Let&apos;s grow</span>
                <ArrowRight size={18} className="stroke-[3]" />
              </button>

              <button
                onClick={onExploreClick}
                className="px-6 py-4 rounded-full bg-neutral-900/80 hover:bg-neutral-800 text-neutral-200 border border-white/10 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap"
              >
                Explore Services
              </button>
            </div>
          </div>

          {/* Mobile Headline (Exact layout from smartphone mockup in image draft) */}
          <div className="block sm:hidden space-y-6">
            <h1 className="text-5xl font-extrabold tracking-tight text-white leading-[1.05]">
              Smarter <br />
              Marketing <br />
              with <span className="text-[#D4F631]">AI.</span>
            </h1>

            <p className="text-base text-neutral-200 leading-relaxed max-w-xs font-normal">
              We build websites, automate processes and help your business get found online.
            </p>

            <button
              onClick={onCtaClick}
              className="w-full py-3.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-tight hover:bg-[#c4e622] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 shadow-lg shadow-[#D4F631]/20 cursor-pointer"
            >
              <span>Get started</span>
              <ArrowRight size={16} className="stroke-[3]" />
            </button>
          </div>

        </div>
      </div>
    </section>
  );
};
