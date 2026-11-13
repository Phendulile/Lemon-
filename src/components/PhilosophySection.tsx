/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, Wrench, LifeBuoy, Handshake } from 'lucide-react';

interface PhilosophySectionProps {
  onContactClick?: () => void;
}

export const PhilosophySection: React.FC<PhilosophySectionProps> = ({ onContactClick }) => {
  const approachPillars = [
    {
      step: '01',
      verb: 'BUILD',
      statement: 'We create professional digital platforms.',
    },
    {
      step: '02',
      verb: 'GROW',
      statement: 'We improve online visibility through SEO and GEO.',
    },
    {
      step: '03',
      verb: 'AUTOMATE',
      statement: 'We simplify business processes using AI.',
    },
    {
      step: '04',
      verb: 'CONNECT',
      statement: 'We integrate digital tools and systems.',
    },
  ];

  const whyUsReasons = [
    {
      icon: Wrench,
      title: 'Practical Solutions',
      description: 'We focus on solving real business challenges.',
    },
    {
      icon: LifeBuoy,
      title: 'Ongoing Support',
      description: 'We help clients maintain and improve their digital platforms.',
    },
    {
      icon: Handshake,
      title: 'Long-Term Partnership',
      description: 'We work with businesses as their digital needs grow.',
    },
  ];

  const handleContactScroll = () => {
    if (onContactClick) {
      onContactClick();
    } else {
      const el = document.getElementById('contact');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="about"
      className="py-24 sm:py-32 px-6 sm:px-12 lg:px-20 border-t border-white/5 bg-[#080808]"
    >
      <div className="max-w-7xl mx-auto w-full space-y-24">
        {/* Part A: About Us & Our Approach */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start pb-14 border-b border-white/5">
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-4">
                About Lemon Marketing
              </div>
              <h2
                className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.05]"
                style={{ textWrap: 'balance' }}
              >
                Small by design. <br />
                <span className="text-[#D4F631]">Big on impact.</span>
              </h2>
            </div>

            <div className="lg:col-span-6 space-y-4 text-base sm:text-lg text-neutral-300 leading-relaxed">
              <p>
                Lemon Marketing is a boutique digital growth and technology agency helping businesses build, manage and improve their digital presence.
              </p>
              <p className="text-neutral-400 text-sm sm:text-base">
                We combine website development, search visibility and practical technology solutions to help businesses operate more effectively.
              </p>
            </div>
          </div>

          {/* Our Approach: BUILD / GROW / AUTOMATE / CONNECT */}
          <div className="pt-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Our Approach
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 max-w-lg">
                Our approach is based on understanding each client&apos;s needs and providing solutions that deliver practical value.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {approachPillars.map((item) => (
                <div
                  key={item.step}
                  className="p-7 rounded-2xl border border-white/10 bg-[#0E0E0E] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-sm font-extrabold tracking-wide text-[#D4F631]">
                        {item.verb}
                      </span>
                      <span className="font-mono text-xs text-neutral-600 tabular-nums">
                        {item.step}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-white leading-snug">
                      {item.statement}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Part B: Why Lemon Marketing? */}
        <div className="pt-16 border-t border-white/5">
          <div className="mb-12">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-3">
              Why Lemon Marketing?
            </div>
            <h3
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Digital solutions without the complexity.
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {whyUsReasons.map((reason, idx) => {
              const Icon = reason.icon;
              return (
                <div
                  key={idx}
                  className="p-8 rounded-2xl border border-white/10 bg-[#0E0E0E] flex flex-col justify-between hover:border-[#D4F631]/40 transition-colors"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-[#D4F631] mb-6">
                      <Icon size={18} />
                    </div>
                    <h4 className="text-lg font-bold text-white mb-2.5">{reason.title}</h4>
                    <p className="text-sm text-neutral-400 leading-relaxed">
                      {reason.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Part C: Final Call to Action Banner */}
        <div className="p-8 sm:p-12 rounded-2xl border border-[#D4F631]/25 bg-[#0E0E0E] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              Ready to grow your business?
            </h3>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Let&apos;s discuss your goals and find the right digital solution for your business.
            </p>
          </div>

          <button
            onClick={handleContactScroll}
            className="px-8 py-4 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-wide hover:bg-[#c4e622] active:scale-[0.98] transition-all inline-flex items-center gap-2 shadow-xl shadow-[#D4F631]/15 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Let&apos;s talk</span>
            <ArrowRight size={16} className="stroke-[2.5]" />
          </button>
        </div>
      </div>
    </section>
  );
};
