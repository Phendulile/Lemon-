/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowUpRight, ExternalLink, X, Check } from 'lucide-react';
import veloPreview from '../assets/images/work_vanguard_web_1794559737325.jpg';
import axonixPreview from '../assets/images/work_aethel_geo_1794559737895.jpg';
import obsidianPreview from '../assets/images/work_krona_arch_1794559737910.jpg';

interface WorkSectionProps {
  onInquireProject: (projectName: string) => void;
}

interface PortfolioProject {
  id: string;
  projectName: string;
  client: string;
  category: string;
  image: string;
  overview: string;
  servicesDelivered: string[];
  outcome: string;
  liveUrl: string;
}

const PROJECTS: PortfolioProject[] = [
  {
    id: 'velo',
    projectName: 'Corporate B2B Mobility Platform',
    client: 'Velo Mobility',
    category: 'Web Development · Technical SEO',
    image: veloPreview,
    overview:
      'Designed and built a high-speed B2B corporate platform to position Velo Mobility for enterprise fleet partnerships, paired with technical SEO foundations and automated demo lead capture.',
    servicesDelivered: [
      'Website design and development',
      'Technical and on-page SEO',
      'Automated customer enquiries',
    ],
    outcome: '+210% qualified organic B2B enquiries within 6 months',
    liveUrl: 'https://velomobility.com/b2b',
  },
  {
    id: 'axonix',
    projectName: 'Industrial Systems & AI Visibility',
    client: 'Axonix Precision',
    category: 'SEO & GEO · Digital Systems',
    image: axonixPreview,
    overview:
      'Engineered an enterprise product showcase with interactive technical dashboards, structured entity data for AI search visibility (GEO), and direct CRM pipeline integration.',
    servicesDelivered: [
      'Custom business web architecture',
      'GEO structured data & AI visibility',
      'CRM setup and reporting dashboards',
    ],
    outcome: 'Featured citation across enterprise AI search & 99/100 Web Vitals',
    liveUrl: 'https://axonix-precision.example.com',
  },
  {
    id: 'obsidian',
    projectName: 'Architectural Studio Flagship',
    client: 'Studio Obsidian',
    category: 'Web Redesign · Local SEO',
    image: obsidianPreview,
    overview:
      'Transformed a slow legacy showcase into a clean, minimalist portfolio website built around architectural photography, Google Business Profile optimization, and streamlined project booking.',
    servicesDelivered: [
      'Website redesign & performance optimization',
      'Local SEO & content optimisation',
      'Appointment and booking automation',
    ],
    outcome: '3x longer organic session dwell time & streamlined client intake',
    liveUrl: 'https://studio-obsidian.example.com',
  },
];

export const WorkSection: React.FC<WorkSectionProps> = ({ onInquireProject }) => {
  const [previewProject, setPreviewProject] = useState<PortfolioProject | null>(null);

  return (
    <section
      id="work"
      className="py-24 sm:py-32 px-6 sm:px-12 lg:px-20 border-t border-white/5 bg-[#090909]"
    >
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631] mb-3">
              Selected Work
            </div>
            <h2
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Ideas brought to life.
            </h2>
            <p className="text-base sm:text-lg text-neutral-400 font-medium mt-3">
              Our work speaks for itself.
            </p>
          </div>

          <p className="text-neutral-400 text-sm sm:text-base max-w-md leading-relaxed">
            Selected client engagements demonstrating practical website engineering, search visibility and integrated digital systems.
          </p>
        </div>

        {/* Portfolio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              className="group rounded-2xl border border-white/10 bg-[#0F0F0F] overflow-hidden flex flex-col justify-between hover:border-[#D4F631]/50 transition-all duration-300"
            >
              <div>
                {/* Website Preview / Screenshot */}
                <button
                  type="button"
                  onClick={() => setPreviewProject(project)}
                  className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-900 border-b border-white/10 block cursor-pointer text-left"
                  aria-label={`Preview ${project.client} website showcase`}
                >
                  <img
                    src={project.image}
                    alt={`${project.client} — ${project.projectName} website screenshot`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4F631]">
                      <span>Inspect project overview</span>
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </button>

                {/* Project Info */}
                <div className="p-7 sm:p-8 space-y-4">
                  <div className="flex items-center gap-2 text-xs text-neutral-400">
                    <span className="font-bold text-white">{project.client}</span>
                    <span aria-hidden="true" className="text-neutral-600">·</span>
                    <span className="text-[#D4F631] font-mono text-[11px]">{project.category}</span>
                  </div>

                  <h3 className="text-xl font-bold text-white tracking-tight">
                    {project.projectName}
                  </h3>

                  <p className="text-sm text-neutral-400 leading-relaxed">
                    {project.overview}
                  </p>

                  {/* Services Delivered */}
                  <div className="pt-4 border-t border-white/5 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                      Services Delivered
                    </div>
                    <ul className="space-y-1.5">
                      {project.servicesDelivered.map((srv, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-xs text-neutral-300">
                          <Check size={13} className="text-[#D4F631] shrink-0" />
                          <span>{srv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-7 sm:px-8 pb-7 pt-4 border-t border-white/5 flex items-center justify-between gap-4">
                <button
                  onClick={() => setPreviewProject(project)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  <span>View showcase</span>
                  <ExternalLink size={13} />
                </button>

                <button
                  onClick={() => onInquireProject(project.client)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4F631] hover:underline transition-colors cursor-pointer"
                >
                  <span>Similar project</span>
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Interactive Website Preview Modal */}
      {previewProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-sm"
          onClick={() => setPreviewProject(null)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0E0E0E] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewProject(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/70 text-neutral-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
              aria-label="Close showcase preview"
            >
              <X size={18} />
            </button>

            <div className="aspect-[16/10] w-full bg-neutral-900 border-b border-white/10 overflow-hidden">
              <img
                src={previewProject.image}
                alt={`${previewProject.client} preview`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-7 sm:p-10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
                    <span className="font-bold text-white">{previewProject.client}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D4F631] font-mono">{previewProject.category}</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {previewProject.projectName}
                  </h3>
                </div>

                <div className="text-xs font-mono text-neutral-400">
                  {previewProject.outcome}
                </div>
              </div>

              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                {previewProject.overview}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-6 pt-4 border-t border-white/10">
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {previewProject.servicesDelivered.map((srv, idx) => (
                    <span key={idx} className="inline-flex items-center gap-2 text-xs text-neutral-300">
                      <Check size={13} className="text-[#D4F631]" />
                      {srv}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      const clientName = previewProject.client;
                      setPreviewProject(null);
                      onInquireProject(clientName);
                    }}
                    className="px-6 py-3 rounded-full bg-[#D4F631] text-[#0A0A0A] font-bold text-xs tracking-wide hover:bg-[#c4e622] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <span>Discuss a similar project</span>
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
