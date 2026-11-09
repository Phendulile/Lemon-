/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, UserCheck, Zap, Target, ArrowRight } from 'lucide-react';

interface PhilosophySectionProps {
  onContactClick?: () => void;
}

export const PhilosophySection: React.FC<PhilosophySectionProps> = ({ onContactClick }) => {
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

  const handleCardScroll = () => {
    if (onContactClick) {
      onContactClick();
    } else {
      const el = document.getElementById('contact');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="about" className="py-24 sm:py-32 px-6 sm:px-12 lg:px-20 border-t border-white/5 bg-[#080808]">
      <div className="max-w-7xl mx-auto w-full">
        {/* Brand Motto from Merch: "Good ideas grow business." */}
        <div className="mb-16 pb-14 border-b border-white/5">
          <div className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4F631] mb-4">
            Agency Philosophy
          </div>
          <h2 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.05] max-w-4xl">
            Good ideas <br />
            <span className="text-[#D4F631]">grow</span> business.
          </h2>
          <p className="mt-6 text-base sm:text-xl text-neutral-400 max-w-2xl font-normal leading-relaxed">
            Less is more. When every piece of information, line of code, and search signal is brought
            to perfection, growth ceases to be an expensive experiment and becomes compounding infrastructure.
          </p>
        </div>

        {/* 4 Principles Grid across full width */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {principles.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-7 rounded-2xl border border-white/10 bg-[#0E0E0E] flex flex-col justify-between hover:border-[#D4F631]/40 transition-colors"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-[#D4F631] mb-5">
                    <Icon size={18} />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2.5">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Page CTA Box */}
        <div className="mt-14 p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0E0E0E] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-bold text-white">Experience boutique collaboration</h3>
            <p className="text-xs text-neutral-400 mt-1">
              Direct point of contact with zero agency bureaucracy.
            </p>
          </div>
          <button
            onClick={handleCardScroll}
            className="px-6 py-3 rounded-full bg-[#D4F631] text-black font-bold text-xs tracking-wide hover:bg-[#c4e622] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View Online Business Card</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
};
