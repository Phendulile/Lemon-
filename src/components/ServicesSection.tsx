/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface ServicesSectionProps {
  onSelectService: (serviceName: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onSelectService }) => {
  const services = [
    {
      number: '01',
      title: 'Websites',
      subtitle: 'High-Performance Web Architecture',
      description:
        'We build bespoke, ultra-fast websites designed to convert. Zero bloated page builders, zero sluggish plugins. Sub-second load times and flawless mobile experiences.',
      deliverables: ['Custom clean-code frontend', 'Core Web Vitals 99+', 'High-converting user flows'],
    },
    {
      number: '02',
      title: 'SEO & GEO',
      subtitle: 'Get Found Across Google & AI Engines',
      description:
        'Rock-solid search foundations engineered for peak commercial intent. We position your business to dominate Google rankings and secure primary recommendations across ChatGPT, Perplexity, and AI Overviews.',
      deliverables: ['Technical schema architecture', 'Commercial keyword strategy', 'Generative engine (GEO) citations'],
    },
    {
      number: '03',
      title: 'AI Automations',
      subtitle: 'Streamlined Systems & Workflows',
      description:
        'Automate lead qualification, client routing, and operational workflows. We deploy intelligent systems that save your team hours every week while accelerating deal cycles.',
      deliverables: ['Automated inquiry capture', 'CRM & pipeline synchronization', 'Custom AI agent integrations'],
    },
  ];

  return (
    <section id="services" className="py-24 sm:py-32 px-6 sm:px-12 lg:px-16 border-t border-white/5 bg-[#0A0A0A]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header: Minimal & confident */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4F631] mb-4">
              Core Disciplines
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Three pillars. <br />
              <span className="text-neutral-400">Zero unnecessary complexity.</span>
            </h2>
          </div>

          <p className="text-neutral-400 text-sm sm:text-base max-w-md leading-relaxed">
            We focus exclusively on where digital presence drives revenue: lightning-fast web foundations,
            dominant organic search, and Generative Engine Optimization.
          </p>
        </div>

        {/* 3 Pillars Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <div
              key={service.number}
              onClick={() => onSelectService(service.title)}
              className="group relative rounded-2xl border border-white/10 bg-[#0F0F0F] p-8 sm:p-10 flex flex-col justify-between hover:border-[#D4F631]/60 transition-all duration-300 hover:shadow-2xl hover:shadow-[#D4F631]/5 cursor-pointer"
            >
              <div>
                {/* Top Number & Arrow */}
                <div className="flex items-center justify-between pb-6 border-b border-white/10 mb-8">
                  <span className="font-mono text-xs font-bold text-neutral-500 group-hover:text-[#D4F631] transition-colors">
                    {service.number}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-neutral-900 flex items-center justify-center text-neutral-400 group-hover:bg-[#D4F631] group-hover:text-black transition-all">
                    <ArrowUpRight size={15} />
                  </div>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight group-hover:text-[#D4F631] transition-colors">
                  {service.title}
                </h3>
                <p className="text-xs text-neutral-400 font-medium tracking-wide mt-1.5">
                  {service.subtitle}
                </p>

                <p className="text-sm text-neutral-300 leading-relaxed mt-5">
                  {service.description}
                </p>
              </div>

              {/* Deliverable pills / clean text */}
              <div className="mt-8 pt-6 border-t border-white/5 space-y-2">
                {service.deliverables.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-neutral-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4F631]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
