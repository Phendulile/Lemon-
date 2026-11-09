/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, UserCheck, Zap, Target } from 'lucide-react';
import { MARCEL_PROFILE } from '../utils/vcard.ts';

export const PhilosophySection: React.FC = () => {
  const principles = [
    {
      icon: UserCheck,
      title: 'Direct Partner Access',
      text: 'No account handlers or intermediaries. You collaborate directly with Marcel Sandweg and senior technical engineers.',
    },
    {
      icon: ShieldCheck,
      title: 'Strict Capacity Cap',
      text: 'We limit our active partner roster to six retained clients at any time. When capacity is reached, new engagements wait.',
    },
    {
      icon: Zap,
      title: 'Zero Plugin Bloat',
      text: 'We engineer bespoke modern web applications that load in milliseconds, score 99+ on Google Web Vitals, and remain secure.',
    },
    {
      icon: Target,
      title: 'High-Intent Revenue',
      text: 'We prioritize high-commercial-intent search queries and generative AI citations over hollow vanity pageviews.',
    },
  ];

  return (
    <section id="about" className="py-24 sm:py-32 px-6 sm:px-12 lg:px-16 border-t border-white/5 bg-[#080808]">
      <div className="max-w-7xl mx-auto">
        {/* Brand Motto from Merch: "Good ideas grow business." */}
        <div className="mb-20 pb-16 border-b border-white/5">
          <div className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4F631] mb-4">
            Agency Philosophy
          </div>
          <h2 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08] max-w-4xl">
            Good ideas <br />
            <span className="text-[#D4F631]">grow</span> business.
          </h2>
          <p className="mt-6 text-base sm:text-xl text-neutral-400 max-w-2xl font-normal leading-relaxed">
            Less is more. When every piece of information, line of code, and search signal is brought
            to perfection, growth ceases to be an expensive experiment and becomes compounding infrastructure.
          </p>
        </div>

        {/* 4 Pillars & Director Quote */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Managing Director Card */}
          <div className="lg:col-span-5 p-8 rounded-2xl border border-white/10 bg-[#0E0E0E] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4F631]/5 rounded-full blur-2xl pointer-events-none" />
            
            <p className="text-base text-neutral-300 italic font-light leading-relaxed">
              &ldquo;We deliberately keep our client roster small. That allows us to deliver high-performance
              websites, technical SEO, and GEO with obsessive precision. No fluff, no endless decks—just
              tangible commercial results.&rdquo;
            </p>

            <div className="mt-8 pt-6 border-t border-white/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold flex items-center justify-center text-sm shadow-md">
                MS
              </div>
              <div>
                <div className="text-sm font-bold text-white">{MARCEL_PROFILE.name}</div>
                <div className="text-xs text-neutral-400 font-mono">{MARCEL_PROFILE.role}</div>
                <div className="text-[11px] text-[#D4F631] mt-0.5">Lemon Marketing · Germany</div>
              </div>
            </div>
          </div>

          {/* 4 Principles Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {principles.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-white/10 bg-[#0E0E0E] flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-[#D4F631] mb-4">
                      <Icon size={18} />
                    </div>
                    <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
