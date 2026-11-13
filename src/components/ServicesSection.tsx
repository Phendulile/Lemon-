/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { ServiceId } from './IntroSection.tsx';

interface ServicesSectionProps {
  activeServiceId: ServiceId;
  onChangeActiveService: (id: ServiceId) => void;
  onSelectService: (contactServiceOption: string) => void;
}

interface ServiceCategoryData {
  id: ServiceId;
  number: string;
  tag: string;
  title: string;
  headline: string;
  description: string;
  ctaLabel: string;
  contactOption: string;
  items?: string[];
  columns?: Array<{
    heading: string;
    items: string[];
  }>;
}

export const SERVICE_CATEGORIES: ServiceCategoryData[] = [
  {
    id: 'build',
    number: '01',
    tag: 'BUILD',
    title: 'Website Development & Management',
    headline: 'Websites built for your business.',
    description:
      'We create professional, responsive websites and provide ongoing support to keep them functional, secure and up to date.',
    ctaLabel: 'Start a website project',
    contactOption: 'Website Development',
    items: [
      'Website design and development',
      'Business and corporate websites',
      'Landing pages',
      'Website redesigns',
      'WordPress and custom development',
      'Website maintenance and security',
      'Performance optimization',
      'Technical support and troubleshooting',
    ],
  },
  {
    id: 'grow',
    number: '02',
    tag: 'GROW',
    title: 'SEO, GEO & Online Visibility',
    headline: 'Get found online.',
    description:
      'We help businesses improve their online visibility through search engine optimisation and AI search visibility strategies.',
    ctaLabel: 'Improve your visibility',
    contactOption: 'SEO & GEO',
    columns: [
      {
        heading: 'SEO Services',
        items: [
          'SEO audits',
          'Keyword research',
          'Technical and on-page SEO',
          'Website content optimisation',
          'Local SEO',
          'Google Business Profile optimisation',
          'Search performance monitoring',
        ],
      },
      {
        heading: 'GEO Services',
        items: [
          'AI search visibility assessments',
          'Website content optimisation for AI search',
          'Brand information optimization',
          'Structured data implementation',
          'AI crawler accessibility checks',
        ],
      },
    ],
  },
  {
    id: 'automate',
    number: '03',
    tag: 'AUTOMATE',
    title: 'AI Integration & Business Automation',
    headline: 'Make your business work smarter.',
    description:
      'We help businesses implement AI tools and automation to reduce repetitive tasks and improve everyday operations.',
    ctaLabel: 'Explore AI solutions',
    contactOption: 'AI Integration & Automation',
    items: [
      'Website AI assistants and chatbots',
      'Automated customer enquiries',
      'Email notifications and follow-ups',
      'Appointment and booking automation',
      'AI-powered information processing',
      'Automated reporting',
      'Business workflow automation',
    ],
  },
  {
    id: 'connect',
    number: '04',
    tag: 'CONNECT',
    title: 'Digital Systems & Integrations',
    headline: 'Connect your business systems.',
    description:
      'We help businesses connect their digital tools and develop systems that make managing information and daily processes easier.',
    ctaLabel: 'Discuss your requirements',
    contactOption: 'Digital Systems & Integrations',
    items: [
      'CRM setup and integration',
      'Booking and appointment systems',
      'Customer enquiry management systems',
      'Custom business applications',
      'Inventory and information management',
      'Reporting dashboards',
      'Payment and application integrations',
      'API and third-party integrations',
    ],
  },
];

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  activeServiceId,
  onChangeActiveService,
  onSelectService,
}) => {
  const activeService =
    SERVICE_CATEGORIES.find((s) => s.id === activeServiceId) || SERVICE_CATEGORIES[0];

  return (
    <section
      id="services"
      className="py-24 sm:py-32 px-6 sm:px-12 lg:px-20 border-t border-white/5 bg-[#0A0A0A]"
    >
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-3">
              Capabilities &amp; Scope
            </div>
            <h2
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Services designed for real business growth.
            </h2>
          </div>

          <p className="text-sm sm:text-base text-neutral-400 max-w-md leading-relaxed">
            Explore our four service areas to see how we help build, grow, automate and connect your digital infrastructure.
          </p>
        </div>

        {/* Interactive Category Switcher Bar */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8"
          role="tablist"
          aria-label="Service categories"
        >
          {SERVICE_CATEGORIES.map((category) => {
            const isSelected = category.id === activeService.id;
            return (
              <button
                key={category.id}
                role="tab"
                aria-selected={isSelected}
                onClick={() => onChangeActiveService(category.id)}
                className={`p-5 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#D4F631] border-[#D4F631] text-[#0A0A0A] shadow-lg shadow-[#D4F631]/10'
                    : 'bg-[#101010] border-white/10 text-neutral-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-2">
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      isSelected ? 'text-[#0A0A0A]/75' : 'text-neutral-500'
                    }`}
                  >
                    Service {category.number}
                  </span>
                  <span
                    className={`text-[11px] font-bold tracking-wider uppercase ${
                      isSelected ? 'text-[#0A0A0A]' : 'text-[#D4F631]'
                    }`}
                  >
                    {category.tag}
                  </span>
                </div>
                <div className="text-sm sm:text-base font-extrabold leading-snug">
                  {category.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Service Detailed View */}
        <div
          role="tabpanel"
          className="rounded-2xl border border-white/10 bg-[#0F0F0F] p-8 sm:p-12 lg:p-14 transition-all"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Info Column */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-[#D4F631] mb-3">
                  <span className="tabular-nums">Service {activeService.number}</span>
                  <span aria-hidden="true" className="text-neutral-600">·</span>
                  <span>{activeService.title}</span>
                </div>

                <h3
                  className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.15]"
                  style={{ textWrap: 'balance' }}
                >
                  {activeService.headline}
                </h3>

                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed mt-5">
                  {activeService.description}
                </p>
              </div>

              <div className="pt-4">
                <button
                  onClick={() => onSelectService(activeService.contactOption)}
                  className="px-7 py-3.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-tight hover:bg-[#c4e622] active:scale-[0.98] transition-all inline-flex items-center gap-2 shadow-lg shadow-[#D4F631]/15 cursor-pointer whitespace-nowrap"
                >
                  <span>{activeService.ctaLabel}</span>
                  <ArrowRight size={16} className="stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* Right Deliverables Column */}
            <div className="lg:col-span-7 lg:border-l lg:border-white/10 lg:pl-12">
              {activeService.columns ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {activeService.columns.map((col, idx) => (
                    <div key={idx}>
                      <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4F631] pb-3 border-b border-white/10 mb-5">
                        {col.heading}
                      </h4>
                      <ul className="space-y-3.5">
                        {col.items.map((item, iIdx) => (
                          <li key={iIdx} className="flex items-start gap-3 text-sm text-neutral-200">
                            <Check size={15} className="text-[#D4F631] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4F631] pb-3 border-b border-white/10 mb-5">
                    Included Capabilities
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                    {activeService.items?.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm text-neutral-200">
                        <Check size={15} className="text-[#D4F631] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
