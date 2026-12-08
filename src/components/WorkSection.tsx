/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowUpRight, ExternalLink, X, Check } from 'lucide-react';
import veloPreview from '../assets/images/work_vanguard_web_1794559737325.jpg';
import axonixPreview from '../assets/images/work_aethel_geo_1794559737895.jpg';
import obsidianPreview from '../assets/images/work_krona_arch_1794559737910.jpg';

interface WorkSectionProps {
  onInquireProject: (serviceOption: string) => void;
}

interface CaseStudyProject {
  id: string;
  projectName: string;
  client: string;
  industry: string;
  pillarTag: string;
  serviceOption: string;
  image: string;
  challenge: string;
  ourWork: string[];
  evidence: string;
}

const PROJECTS: CaseStudyProject[] = [
  {
    id: 'velo',
    projectName: 'B2B Website & Technical SEO',
    client: 'Velo Mobility',
    industry: 'Fleet Mobility',
    pillarTag: 'BUILD · SEO',
    serviceOption: 'Website Development & Management',
    image: veloPreview,
    challenge:
      'Outdated site failed to turn commercial traffic into fleet enquiries.',
    ourWork: [
      'Responsive desktop & mobile rebuild',
      'Focused service pages & enquiry flow',
      'Titles, headings & indexing fixes',
    ],
    evidence: '+210% organic B2B enquiries in 6 months',
  },
  {
    id: 'axonix',
    projectName: 'Search Clarity & AI Readiness',
    client: 'Axonix Precision',
    industry: 'Engineering',
    pillarTag: 'GROW · SEO & GEO',
    serviceOption: 'SEO, GEO & Google Business Profile',
    image: axonixPreview,
    challenge:
      'Technical pages were hard for Google and AI search to summarise.',
    ourWork: [
      'SEO audit & keyword alignment',
      'Structured data & clear service facts',
      'Search Console indexing fixes',
    ],
    evidence: 'Accurate summaries across Google & AI search',
  },
  {
    id: 'obsidian',
    projectName: 'Studio Redesign & Local SEO',
    client: 'Studio Obsidian',
    industry: 'Architecture',
    pillarTag: 'BUILD · LOCAL SEO',
    serviceOption: 'Website + Visibility Package',
    image: obsidianPreview,
    challenge:
      'Slow portfolio site and incomplete Maps profile limited local leads.',
    ourWork: [
      'Fast responsive portfolio redesign',
      'Google Business Profile setup',
      'Ongoing maintenance & updates',
    ],
    evidence: '3x session dwell time & verified Maps presence',
  },
];

export const WorkSection: React.FC<WorkSectionProps> = ({ onInquireProject }) => {
  const [previewProject, setPreviewProject] = useState<CaseStudyProject | null>(null);

  useEffect(() => {
    if (!previewProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewProject]);

  return (
    <section
      id="work"
      className="scroll-mt-20 py-16 sm:py-20 lg:py-28 px-5 sm:px-10 lg:px-20 border-t border-white/5 bg-[#090909]"
    >
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8 mb-10 sm:mb-14">
          <h2
            className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight whitespace-nowrap"
          >
            What we <span className="text-[#D4F631]">do.</span>
          </h2>

          <p className="text-neutral-400 text-sm sm:text-base max-w-md leading-relaxed">
            Example website, SEO, and local visibility setups we craft for your business.
          </p>
        </div>

        {/* Case Study Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {PROJECTS.map((project, idx) => (
            <article
              key={project.id}
              className={`group rounded-2xl border border-white/10 bg-[#0F0F0F] overflow-hidden flex flex-col justify-between hover:border-[#D4F631]/50 transition-all duration-300 ${
                idx === 2 ? 'md:col-span-2 md:max-w-[calc(50%-0.75rem)] md:mx-auto md:w-full lg:col-span-1 lg:max-w-none' : ''
              }`}
            >
              <div>
                {/* Project Visual Screenshot */}
                <button
                  type="button"
                  onClick={() => setPreviewProject(project)}
                  className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-900 border-b border-white/10 block cursor-pointer text-left"
                  aria-label={`Inspect ${project.client} case study`}
                >
                  <img
                    src={project.image}
                    alt={`${project.client} — ${project.projectName}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4F631]">
                      <span>Explore setup</span>
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </button>

                {/* Structured Case Study Content */}
                <div className="p-7 sm:p-8 space-y-5">
                  {/* Project Meta */}
                  <div>
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-neutral-400 mb-2">
                      <span className="font-bold text-white">{project.client}</span>
                      <span aria-hidden="true" className="text-neutral-600">·</span>
                      <span>{project.industry}</span>
                      <span aria-hidden="true" className="text-neutral-600">·</span>
                      <span className="text-[#D4F631] font-mono text-[11px]">{project.pillarTag}</span>
                    </div>
                    <h3 className="text-xl font-bold text-white tracking-tight">
                      {project.projectName}
                    </h3>
                  </div>

                  {/* Challenge */}
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                      Challenge
                    </div>
                    <p className="text-sm text-neutral-400 leading-relaxed">
                      {project.challenge}
                    </p>
                  </div>

                  {/* Scope Included */}
                  <div className="pt-4 border-t border-white/5 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                      What We Build
                    </div>
                    <ul className="space-y-1.5">
                      {project.ourWork.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-neutral-300">
                          <Check size={13} className="text-[#D4F631] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Evidence */}
                  <div className="pt-4 border-t border-white/5 space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                      Evidence
                    </div>
                    <p className="text-xs font-medium text-neutral-200 leading-relaxed">
                      {project.evidence}
                    </p>
                  </div>
                </div>
              </div>

              {/* Next Step Footer */}
              <div className="px-7 sm:px-8 pb-7 pt-4 border-t border-white/5 flex items-center justify-between gap-4">
                <button
                  onClick={() => setPreviewProject(project)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-[#D4F631] transition-colors cursor-pointer"
                >
                  <span>View details</span>
                  <ExternalLink size={13} />
                </button>

                <button
                  onClick={() => onInquireProject(project.serviceOption)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4F631] hover:underline transition-colors cursor-pointer"
                >
                  <span>Discuss a similar project</span>
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Case Study Detail Modal */}
      {previewProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90"
          onClick={() => setPreviewProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={previewProject.projectName}
        >
          <div
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0E0E0E] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewProject(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/80 text-neutral-300 hover:text-white border border-white/15 transition-colors cursor-pointer"
              aria-label="Close case study"
            >
              <X size={18} />
            </button>

            <div className="aspect-[16/9] w-full bg-neutral-900 border-b border-white/10 overflow-hidden">
              <img
                src={previewProject.image}
                alt={`${previewProject.client} preview`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-7 sm:p-10 space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1.5">
                  <span className="font-bold text-white">{previewProject.client}</span>
                  <span aria-hidden="true">·</span>
                  <span>{previewProject.industry}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#D4F631] font-mono">{previewProject.pillarTag}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {previewProject.projectName}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-[#141414] border border-white/10 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#D4F631]">
                    Challenge
                  </div>
                  <p className="text-sm text-neutral-300 leading-relaxed">
                    {previewProject.challenge}
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-[#141414] border border-white/10 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#D4F631]">
                    Evidence
                  </div>
                  <p className="text-sm text-white font-medium leading-relaxed">
                    {previewProject.evidence}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  What We Build
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {previewProject.ourWork.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg bg-[#121212] border border-white/5 flex items-start gap-2 text-xs text-neutral-200"
                    >
                      <Check size={14} className="text-[#D4F631] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                <span className="text-xs text-neutral-400">
                  Apply a similar scope to your business
                </span>
                <button
                  onClick={() => {
                    const option = previewProject.serviceOption;
                    setPreviewProject(null);
                    onInquireProject(option);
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
      )}
    </section>
  );
};
