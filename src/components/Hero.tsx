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
    <section
      id="home"
      className="relative min-h-[90vh] flex items-center justify-center overflow-hidden px-6 sm:px-12 lg:px-20 bg-[#0A0A0A]"
    >
      {/* Full-bleed undivided 8K photographic background with continuous vignette overlay */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src={heroBgImage}
          alt="Coastal twilight vista overlooking the ocean horizon"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[68%_40%] sm:object-[72%_35%] lg:object-[75%_35%] brightness-[0.86] contrast-[1.08]"
        />

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to right, rgba(10,10,10,0.96) 0%, rgba(10,10,10,0.86) 32%, rgba(10,10,10,0.52) 58%, rgba(10,10,10,0.18) 80%, transparent 100%)',
          }}
        />

        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0A0A0A] via-[#0A0A0A]/60 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent pointer-events-none" />
      </div>

      {/* Hero Foreground Content */}
      <div className="relative max-w-7xl mx-auto w-full z-10 py-20 lg:py-28">
        <div className="max-w-2xl lg:max-w-3xl flex flex-col items-start text-left">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-5">
            Boutique Digital Growth &amp; Technology Agency
          </div>

          <h1
            className="text-5xl sm:text-7xl lg:text-[84px] font-extrabold tracking-[-0.035em] text-white leading-[1.0]"
            style={{ textWrap: 'balance' }}
          >
            Digital growth. <br />
            <span className="text-[#D4F631]">Made simple.</span>
          </h1>

          <p className="mt-7 text-base sm:text-xl text-neutral-200 leading-relaxed max-w-xl font-normal">
            We build professional websites, improve online visibility and help businesses work smarter through technology.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              onClick={onCtaClick}
              className="px-8 py-4 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm sm:text-base tracking-tight hover:bg-[#c4e622] active:scale-[0.98] transition-all duration-150 inline-flex items-center gap-2.5 shadow-xl shadow-[#D4F631]/20 cursor-pointer whitespace-nowrap"
            >
              <span>Let&apos;s talk</span>
              <ArrowRight size={18} className="stroke-[2.75]" />
            </button>

            <button
              onClick={onExploreClick}
              className="px-6 py-4 rounded-full bg-neutral-900/80 hover:bg-neutral-800 text-neutral-200 border border-white/10 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap"
            >
              Explore our services
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
