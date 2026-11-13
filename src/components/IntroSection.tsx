/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight } from 'lucide-react';

export type ServiceId = 'build' | 'grow' | 'automate' | 'connect';

interface IntroSectionProps {
  onLearnMoreService: (serviceId: ServiceId) => void;
}

export const IntroSection: React.FC<IntroSectionProps> = ({ onLearnMoreService }) => {
  const overviewPillars: Array<{
    id: ServiceId;
    index: string;
    verb: string;
    name: string;
    description: string;
  }> = [
    {
      id: 'build',
      index: '01.',
      verb: 'BUILD',
      name: 'Website Development & Management',
      description:
        'We design, develop and maintain professional websites that help businesses establish their online presence.',
    },
    {
      id: 'grow',
      index: '02.',
      verb: 'GROW',
      name: 'SEO & GEO',
      description:
        'We help businesses improve their visibility on Google and AI-powered search platforms.',
    },
    {
      id: 'automate',
      index: '03.',
      verb: 'AUTOMATE',
      name: 'AI Integration',
      description:
        'We implement practical AI tools and automation to simplify everyday business processes.',
    },
    {
      id: 'connect',
      index: '04.',
      verb: 'CONNECT',
      name: 'Digital Systems & Integrations',
      description:
        'We connect business applications and develop digital systems that make business operations easier.',
    },
  ];

  return (
    <section className="py-24 sm:py-28 px-6 sm:px-12 lg:px-20 border-t border-white/5 bg-[#0B0B0B]">
      <div className="max-w-7xl mx-auto w-full">
        {/* Section 2: Introduction */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-16 border-b border-white/5">
          <div className="lg:col-span-7">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-4">
              Digital Presence
            </div>
            <h2
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Your business deserves a stronger digital presence.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base sm:text-lg text-neutral-300 leading-relaxed font-normal">
              From building your website to improving your visibility on Google, we provide practical digital solutions that help businesses grow and operate more efficiently.
            </p>
          </div>
        </div>

        {/* Section 3: Our Services Summary (01. BUILD, 02. GROW, 03. AUTOMATE, 04. CONNECT) */}
        <div className="pt-16">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Our Services
            </h3>
            <span className="text-xs text-neutral-400">
              Four core capabilities built for lasting commercial value
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {overviewPillars.map((pillar) => (
              <div
                key={pillar.id}
                onClick={() => onLearnMoreService(pillar.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onLearnMoreService(pillar.id);
                  }
                }}
                className="group rounded-2xl border border-white/10 bg-[#101010] p-7 flex flex-col justify-between hover:border-[#D4F631]/60 transition-all duration-200 cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider mb-4">
                    <span className="text-neutral-500 tabular-nums">{pillar.index}</span>
                    <span className="text-[#D4F631]">{pillar.verb}</span>
                  </div>

                  <h4 className="text-lg font-bold text-white tracking-tight leading-snug group-hover:text-[#D4F631] transition-colors">
                    {pillar.name}
                  </h4>

                  <p className="text-sm text-neutral-400 leading-relaxed mt-3">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-7 pt-5 border-t border-white/5 flex items-center justify-between text-xs font-bold text-neutral-200 group-hover:text-[#D4F631] transition-colors">
                  <span>Learn more</span>
                  <ArrowRight
                    size={14}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
