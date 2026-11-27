/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Search,
  MapPin,
  Sparkles,
  Star,
  Clock,
  Globe,
} from 'lucide-react';
import studioPreviewImg from '../assets/images/coastal_timber_studio_1794989977015.jpg';

export type ServiceId = 'build' | 'grow';

interface ServicesSectionProps {
  activeServiceId: ServiceId | null;
  onChangeActiveService: (id: ServiceId | null) => void;
  onSelectService: (contactServiceOption: string) => void;
}

const BUILD_DELIVERABLES = [
  'Business & corporate websites',
  'Landing pages & redesigns',
  'Responsive mobile-first builds',
  'Clear structure & page flow',
  'Ongoing updates & maintenance',
  'Hosting & domain setup',
];

const WEBSITE_JOURNEY = [
  {
    step: '01',
    name: 'Discover',
    detail: 'Goals, audience, and scope.',
  },
  {
    step: '02',
    name: 'Plan',
    detail: 'Sitemap and key features.',
  },
  {
    step: '03',
    name: 'Design & build',
    detail: 'Build and refine pages.',
  },
  {
    step: '04',
    name: 'Test & launch',
    detail: 'QA, forms, and go-live.',
  },
  {
    step: '05',
    name: 'Maintain',
    detail: 'Updates and ongoing care.',
  },
];

const GROW_COLUMNS = [
  {
    heading: 'SEO & technical visibility',
    plainSummary: 'Help Google index and rank your core service pages.',
    items: [
      'SEO audits & keyword mapping',
      'Crawlability & indexing fixes',
      'Titles, headings & internal links',
      'Speed & Search Console tracking',
    ],
  },
  {
    heading: 'Google Business Profile',
    plainSummary: 'Help local customers find you on Maps and call fast.',
    items: [
      'Profile setup & optimisation',
      'Accurate hours, address & areas',
      'Categories, photos & services',
      'Local citations & review guidance',
    ],
  },
  {
    heading: 'GEO — AI search visibility',
    plainSummary: 'Help ChatGPT, Gemini, and AI Overviews quote you accurately.',
    items: [
      'Clear service facts & copy',
      'Structured JSON-LD schema',
      'AI crawler access & metadata',
      'Consistent web & directory info',
    ],
  },
];

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  activeServiceId,
  onChangeActiveService,
  onSelectService,
}) => {
  const [growSurface, setGrowSurface] = useState<'google' | 'gbp' | 'geo'>('gbp');

  const scrollToSeoChecker = () => {
    const el = document.getElementById('seo-check');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="services"
      className="scroll-mt-20 py-24 sm:py-32 px-6 sm:px-12 lg:px-20 border-t border-white/5 bg-[#0A0A0A]"
    >
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-3">
              Services
            </div>
            <h2
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Built to work. Found when it matters.
            </h2>
          </div>

          <p className="text-sm sm:text-base text-neutral-400 max-w-md leading-relaxed">
            Two focused services. Zero bloat.
          </p>
        </div>

        {/* Interactive 2-Pillar Switcher Bar */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          role="tablist"
          aria-label="Core service pillars"
        >
          <button
            role="tab"
            aria-selected={activeServiceId === 'build'}
            aria-expanded={activeServiceId === 'build'}
            onClick={() => onChangeActiveService(activeServiceId === 'build' ? null : 'build')}
            className={`p-6 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
              activeServiceId === 'build'
                ? 'bg-[#D4F631] border-[#D4F631] text-[#0A0A0A] shadow-lg shadow-[#D4F631]/10'
                : 'bg-[#101010] border-white/10 text-neutral-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between w-full mb-2">
              <span
                className={`font-mono text-xs font-bold tabular-nums ${
                  activeServiceId === 'build' ? 'text-[#0A0A0A]/75' : 'text-neutral-500'
                }`}
              >
                01 / BUILD
              </span>
              <span
                className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                  activeServiceId === 'build' ? 'text-[#0A0A0A]' : 'text-[#D4F631]'
                }`}
              >
                <span>Websites</span>
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${
                    activeServiceId === 'build' ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </div>
            <div className="text-base sm:text-lg font-extrabold leading-snug">
              Website Development &amp; Management
            </div>
          </button>

          <button
            role="tab"
            aria-selected={activeServiceId === 'grow'}
            aria-expanded={activeServiceId === 'grow'}
            onClick={() => onChangeActiveService(activeServiceId === 'grow' ? null : 'grow')}
            className={`p-6 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
              activeServiceId === 'grow'
                ? 'bg-[#D4F631] border-[#D4F631] text-[#0A0A0A] shadow-lg shadow-[#D4F631]/10'
                : 'bg-[#101010] border-white/10 text-neutral-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between w-full mb-2">
              <span
                className={`font-mono text-xs font-bold tabular-nums ${
                  activeServiceId === 'grow' ? 'text-[#0A0A0A]/75' : 'text-neutral-500'
                }`}
              >
                02 / GROW
              </span>
              <span
                className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                  activeServiceId === 'grow' ? 'text-[#0A0A0A]' : 'text-[#D4F631]'
                }`}
              >
                <span>Search Visibility</span>
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${
                    activeServiceId === 'grow' ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </div>
            <div className="text-base sm:text-lg font-extrabold leading-snug">
              SEO, GEO &amp; Google Business Profile
            </div>
          </button>
        </div>

        <AnimatePresence mode="wait" initial={false}>
        {/* SERVICE 01: BUILD */}
        {activeServiceId === 'build' && (
          <motion.div
            key="service-panel-build"
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 32 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
          <div
            role="tabpanel"
            className="rounded-2xl border border-white/10 bg-[#0F0F0F] p-7 sm:p-11 lg:p-12 space-y-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Narrative + Deliverables */}
              <div className="lg:col-span-6 space-y-7">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-[#D4F631] mb-3">
                    <span>01 / BUILD</span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span>Website Development &amp; Management</span>
                  </div>

                  <h3
                    className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12]"
                    style={{ textWrap: 'balance' }}
                  >
                    Websites built to work for your business.
                  </h3>

                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed mt-4">
                    Fast websites built to turn visitors into enquiries.
                  </p>
                </div>

                {/* What this includes */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4F631] pb-3 border-b border-white/10 mb-4">
                    Included
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                    {BUILD_DELIVERABLES.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-neutral-200">
                        <Check size={15} className="text-[#D4F631] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <button
                    onClick={() => onSelectService('Website Development & Management')}
                    className="px-7 py-3.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-tight hover:bg-[#c4e622] active:scale-[0.98] transition-all inline-flex items-center gap-2 shadow-lg shadow-[#D4F631]/15 cursor-pointer whitespace-nowrap"
                  >
                    <span>Start a website project</span>
                    <ArrowRight size={16} className="stroke-[2.5]" />
                  </button>
                </div>
              </div>

              {/* Right Native Responsive Showcase */}
              <div className="lg:col-span-6">
                <div className="rounded-xl border border-white/10 bg-[#111111] overflow-hidden shadow-2xl">
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs text-neutral-300 bg-[#151515]">
                    <span className="font-bold text-white">Krona Architects</span>
                    <button
                      type="button"
                      onClick={() => onSelectService('Website Development & Management')}
                      className="px-3 py-1 rounded-full bg-[#D4F631] text-[#0A0A0A] font-bold hover:bg-[#c4e622] transition-colors cursor-pointer"
                    >
                      Enquire
                    </button>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="aspect-[16/10] rounded-lg overflow-hidden bg-neutral-900 border border-white/10">
                      <img
                        src={studioPreviewImg}
                        alt="Architectural house by water designed for responsive web presentation"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[#D4F631]">
                        Clear messaging · Built for enquiries
                      </div>
                      <div className="text-lg font-bold text-white leading-snug">
                        Spaces designed around how people actually live.
                      </div>
                      <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                        Responsive across phone, tablet, and desktop with fast loads.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-white/5">
                      {['Easy navigation', 'Fast loading', 'Ongoing updates'].map((tag) => (
                        <div
                          key={tag}
                          className="px-3 py-2 rounded-lg bg-neutral-900/90 border border-white/5 text-xs text-neutral-300 flex items-center gap-1.5"
                        >
                          <Check size={12} className="text-[#D4F631] shrink-0" />
                          <span className="truncate">{tag}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Website Project Journey (5 Steps) */}
            <div className="pt-10 border-t border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4F631] mb-1">
                    Website Project Journey
                  </div>
                  <h4 className="text-lg sm:text-xl font-bold text-white">
                    Idea to launch in five steps
                  </h4>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {WEBSITE_JOURNEY.map((stage) => (
                  <div
                    key={stage.step}
                    className="p-5 rounded-xl border border-white/10 bg-[#131313] flex flex-col justify-between"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-[#D4F631] tabular-nums">
                        {stage.step}
                      </span>
                      <h5 className="text-base font-bold text-white mt-2 mb-1.5">
                        {stage.name}
                      </h5>
                      <p className="text-xs text-neutral-400 leading-relaxed">
                        {stage.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </motion.div>
        )}

        {/* SERVICE 02: GROW */}
        {activeServiceId === 'grow' && (
          <motion.div
            key="service-panel-grow"
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 32 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
          <div
            role="tabpanel"
            className="rounded-2xl border border-white/10 bg-[#0F0F0F] p-7 sm:p-11 lg:p-12 space-y-12"
          >
            {/* Top Row: Narrative + Visual Search Surface Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-[#D4F631] mb-3">
                    <span>02 / GROW</span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span>SEO, GEO &amp; Online Visibility</span>
                  </div>

                  <h3
                    className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12]"
                    style={{ textWrap: 'balance' }}
                  >
                    Get found when customers are looking.
                  </h3>

                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed mt-4">
                    Get found on Google Search, Maps, and AI answers.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#141414] border border-white/10">
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    Strong technical SEO, accurate Maps listings, and clear AI-readable content. Rankings depend on platform algorithms—we focus on sound foundations.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => onSelectService('SEO, GEO & Google Business Profile')}
                    className="px-7 py-3.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-tight hover:bg-[#c4e622] active:scale-[0.98] transition-all inline-flex items-center gap-2 shadow-lg shadow-[#D4F631]/15 cursor-pointer whitespace-nowrap"
                  >
                    <span>Improve your visibility</span>
                    <ArrowRight size={16} className="stroke-[2.5]" />
                  </button>

                  <button
                    type="button"
                    onClick={scrollToSeoChecker}
                    className="px-6 py-3.5 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/15 text-neutral-200 text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Search size={14} className="text-[#D4F631]" />
                    <span>Check your website score</span>
                  </button>
                </div>
              </div>

              {/* Right Interactive Visual Preview: Search Surfaces */}
              <div className="lg:col-span-6">
                <div className="rounded-xl border border-white/10 bg-[#0A0A0A] overflow-hidden">
                  <div className="px-4 py-3 bg-[#141414] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-300">
                      Where Customers Look
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          { id: 'gbp', label: 'Google Business Profile', icon: MapPin },
                          { id: 'google', label: 'Google Search', icon: Search },
                          { id: 'geo', label: 'AI Search (GEO)', icon: Sparkles },
                        ] as const
                      ).map((tab) => {
                        const Icon = tab.icon;
                        const active = growSurface === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setGrowSurface(tab.id)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#D4F631] text-[#0A0A0A]'
                                : 'bg-neutral-900 text-neutral-400 hover:text-white'
                            }`}
                          >
                            <Icon size={12} />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Surface Preview Content */}
                  <div className="p-6 min-h-[275px] flex items-center justify-center">
                    {growSurface === 'gbp' && (
                      <div className="w-full rounded-xl border border-white/10 bg-[#121212] p-5 space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="text-xs font-mono text-[#D4F631]">
                              Google Business Profile · Example
                            </div>
                            <h4 className="text-lg font-bold text-white mt-0.5">
                              Harbour Dental Practice
                            </h4>
                            <div className="flex items-center gap-1.5 text-xs text-neutral-300 mt-1">
                              <span className="font-bold text-white">4.9</span>
                              <div className="flex items-center text-[#D4F631]">
                                <Star size={12} fill="currentColor" />
                                <Star size={12} fill="currentColor" />
                                <Star size={12} fill="currentColor" />
                                <Star size={12} fill="currentColor" />
                                <Star size={12} fill="currentColor" />
                              </div>
                              <span className="text-neutral-400">· Family &amp; Cosmetic Dentist</span>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-md bg-neutral-900 border border-white/10 text-[10px] font-mono text-neutral-300 shrink-0">
                            Consistent details
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-neutral-300 pt-2 border-t border-white/5">
                          <div className="flex items-center gap-2">
                            <MapPin size={13} className="text-[#D4F631] shrink-0" />
                            <span>Accurate address &amp; service area</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock size={13} className="text-[#D4F631] shrink-0" />
                            <span>Up-to-date opening hours</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Globe size={13} className="text-[#D4F631] shrink-0" />
                            <span>Clear categories &amp; services list</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Check size={13} className="text-[#D4F631] shrink-0" />
                            <span>Photos &amp; helpful review replies</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {growSurface === 'google' && (
                      <div className="w-full rounded-xl border border-white/10 bg-[#121212] p-5 space-y-4">
                        <div className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/10 flex items-center gap-2 text-xs text-neutral-300">
                          <Search size={13} className="text-[#D4F631]" />
                          <span>commercial architect coastal studio</span>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <div className="text-[11px] font-mono text-neutral-400">
                            https://studio-example.com &rsaquo; services
                          </div>
                          <div className="text-base font-bold text-[#D4F631]">
                            Commercial Architecture &amp; Planning | Clear Page Titles
                          </div>
                          <p className="text-xs text-neutral-300 leading-relaxed">
                            Clear titles and descriptions help searchers pick your link first.
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5 text-[10px] text-neutral-400 font-mono">
                          <span>✓ Found on Google</span>
                          <span>✓ Clear headings</span>
                          <span>✓ Fast on mobile</span>
                        </div>
                      </div>
                    )}

                    {growSurface === 'geo' && (
                      <div className="w-full rounded-xl border border-white/10 bg-[#121212] p-5 space-y-3.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#D4F631]">
                          <Sparkles size={14} />
                          <span>AI Search Summary (ChatGPT · Gemini · Google AI)</span>
                        </div>
                        <p className="text-xs text-neutral-300 leading-relaxed">
                          &ldquo;Custom timber interiors and commercial installations, backed by verified service pages.&rdquo;
                        </p>
                        <div className="p-3 rounded-lg bg-[#0A0A0A] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="text-neutral-300 font-medium">
                            Clear business facts
                          </span>
                          <span className="font-mono text-[#D4F631]">AI-ready</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row: All 3 Search & Visibility Deliverable Columns */}
            <div className="pt-10 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-8">
              {GROW_COLUMNS.map((col, idx) => (
                <div key={idx}>
                  <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4F631] pb-2 mb-2">
                    {col.heading}
                  </h4>
                  <p className="text-xs text-neutral-400 leading-relaxed pb-3 border-b border-white/10 mb-4">
                    {col.plainSummary}
                  </p>
                  <ul className="space-y-3">
                    {col.items.map((item, iIdx) => (
                      <li key={iIdx} className="flex items-start gap-2.5 text-sm text-neutral-200">
                        <Check size={15} className="text-[#D4F631] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </section>
  );
};
