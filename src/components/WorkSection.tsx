/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface WorkSectionProps {
  onInquireProject: (projectName: string) => void;
}

export const WorkSection: React.FC<WorkSectionProps> = ({ onInquireProject }) => {
  const caseStudies = [
    {
      client: 'Vanguard Mobility',
      scope: 'High-Performance Web · Technical SEO',
      headline: '+210% qualified inbound leads without paid advertising',
      description:
        'Engineered a bespoke, zero-bloat digital flagship. Rebuilt site architecture from the ground up, achieving 99/100 Core Web Vitals and sustained #1 rankings for high-ticket commercial queries.',
      kpis: [
        { label: 'Organic Pipeline', value: '+210%' },
        { label: 'Page Load Speed', value: '0.6s' },
        { label: 'Conversion Rate', value: '4.8%' },
      ],
    },
    {
      client: 'Aethel Engineering',
      scope: 'Generative Engine Optimization (GEO) · Entity Structuring',
      headline: 'Secured primary citation across ChatGPT & Perplexity Enterprise Search',
      description:
        'Aligned digital entity knowledge graphs and authority citations, establishing Aethel as the default recommendation when enterprise buyers ask AI models for precision engineering partners.',
      kpis: [
        { label: 'AI Citations', value: '#1 Rec.' },
        { label: 'AIO Coverage', value: '88%' },
        { label: 'Enterprise Inquiries', value: '14/mo' },
      ],
    },
    {
      client: 'Krona Architecture',
      scope: 'Boutique Web Flagship · Local Search Authority',
      headline: 'Full annual project pipeline booked 5 months in advance',
      description:
        'Designed an ultra-clean, museum-grade portfolio experience. Eliminating slow page builders resulted in 3x longer dwell time and instantaneous mobile client conversions.',
      kpis: [
        { label: 'Pipeline Capacity', value: '100% Full' },
        { label: 'Mobile Bounce', value: '-62%' },
        { label: 'Organic Dwell', value: '4m 12s' },
      ],
    },
  ];

  return (
    <section id="work" className="py-24 sm:py-32 px-6 sm:px-12 lg:px-20 border-t border-white/5 bg-[#090909]">
      <div className="max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4F631] mb-4">
              Selected Engagements
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Quiet execution. <br />
              <span className="text-neutral-400">Measurable commercial impact.</span>
            </h2>
          </div>

          <p className="text-neutral-400 text-sm sm:text-base max-w-md leading-relaxed">
            We partner with businesses that prefer clean results over vanity metrics and endless presentation slides.
          </p>
        </div>

        {/* Case Studies List */}
        <div className="space-y-8">
          {caseStudies.map((project, idx) => (
            <div
              key={idx}
              className="group rounded-2xl border border-white/10 bg-[#0E0E0E] p-8 sm:p-12 hover:border-[#D4F631]/40 transition-all duration-300"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-bold text-white tracking-wide uppercase">{project.client}</span>
                    <span className="text-neutral-600">·</span>
                    <span className="text-[#D4F631] font-mono">{project.scope}</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight group-hover:text-[#D4F631] transition-colors">
                    {project.headline}
                  </h3>

                  <p className="text-sm text-neutral-400 leading-relaxed max-w-xl">
                    {project.description}
                  </p>
                </div>

                <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col justify-between items-start lg:items-end gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/5">
                  <div className="grid grid-cols-3 gap-4 w-full">
                    {project.kpis.map((kpi, kIdx) => (
                      <div key={kIdx} className="p-3 rounded-xl bg-neutral-900/80 border border-white/5 text-center">
                        <div className="text-[10px] text-neutral-400 uppercase tracking-wider">{kpi.label}</div>
                        <div className="text-base font-extrabold text-white font-mono mt-1">{kpi.value}</div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => onInquireProject(project.client)}
                    className="inline-flex items-center gap-2 text-xs font-bold text-neutral-300 group-hover:text-[#D4F631] transition-colors cursor-pointer self-start lg:self-end"
                  >
                    <span>Request Similar Strategy</span>
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
