/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { useLanguage, type Language } from '../i18n/LanguageContext.tsx';
import veloPreview from '../assets/images/work_vanguard_web_1794559737325.jpg';
import veloPreviewWebp480 from '../assets/images/work_vanguard_web_1794559737325-480w.webp';
import veloPreviewWebp640 from '../assets/images/work_vanguard_web_1794559737325-640w.webp';
import veloPreviewWebp from '../assets/images/work_vanguard_web_1794559737325.webp';
import axonixPreview from '../assets/images/work_aethel_geo_1794559737895.jpg';
import axonixPreviewWebp480 from '../assets/images/work_aethel_geo_1794559737895-480w.webp';
import axonixPreviewWebp640 from '../assets/images/work_aethel_geo_1794559737895-640w.webp';
import axonixPreviewWebp from '../assets/images/work_aethel_geo_1794559737895.webp';
import obsidianPreview from '../assets/images/work_krona_arch_1794559737910.jpg';
import obsidianPreviewWebp480 from '../assets/images/work_krona_arch_1794559737910-480w.webp';
import obsidianPreviewWebp640 from '../assets/images/work_krona_arch_1794559737910-640w.webp';
import obsidianPreviewWebp from '../assets/images/work_krona_arch_1794559737910.webp';

const WORK_WEBP_SRCSETS: Record<string, string> = {
  obsidian: `${obsidianPreviewWebp480} 480w, ${obsidianPreviewWebp640} 640w, ${obsidianPreviewWebp} 800w`,
  velo: `${veloPreviewWebp480} 480w, ${veloPreviewWebp640} 640w, ${veloPreviewWebp} 800w`,
  axonix: `${axonixPreviewWebp480} 480w, ${axonixPreviewWebp640} 640w, ${axonixPreviewWebp} 800w`,
};

interface WorkSectionProps {
  onInquireProject: (serviceOption: string) => void;
}

interface CaseStudyProject {
  id: string;
  indexLabel: string;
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

const PROJECTS_BY_LANG: Record<Language, CaseStudyProject[]> = {
  en: [
    {
      id: 'obsidian',
      indexLabel: '01',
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
    {
      id: 'velo',
      indexLabel: '02',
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
      indexLabel: '03',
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
  ],
  de: [
    {
      id: 'obsidian',
      indexLabel: '01',
      projectName: 'Website-Relaunch und lokale SEO',
      client: 'Studio Obsidian',
      industry: 'Architektur',
      pillarTag: 'AUFBAU · LOKALE SEO',
      serviceOption: 'Website + Visibility Package',
      image: obsidianPreview,
      challenge:
        'Die Website lud langsam, und im Google-Unternehmensprofil fehlten Angaben. Dadurch gingen dem Studio Anfragen aus der Region verloren.',
      ourWork: [
        'Neue, schnell ladende Website für alle Geräte',
        'Google-Unternehmensprofil vollständig eingerichtet und geschärft',
        'Laufende Betreuung und regelmäßige Updates',
      ],
      evidence: 'Dreifache Verweildauer und ein bestätigtes Profil auf Google Maps',
    },
    {
      id: 'velo',
      indexLabel: '02',
      projectName: 'B2B-Website und technische SEO',
      client: 'Velo Mobility',
      industry: 'Flottenmobilität',
      pillarTag: 'AUFBAU · SEO',
      serviceOption: 'Website Development & Management',
      image: veloPreview,
      challenge:
        'Geschäftskunden besuchten die alte Website, fragten aber nur selten nach einer Lösung für ihre Flotte.',
      ourWork: [
        'Neue Website für Mobilgeräte und Desktop',
        'Verständliche Leistungsseiten und ein einfacher Weg zur Anfrage',
        'Seitentitel, Überschriften und Indexierung sauber aufgesetzt',
      ],
      evidence: '210 % mehr B2B-Anfragen über die organische Suche in sechs Monaten',
    },
    {
      id: 'axonix',
      indexLabel: '03',
      projectName: 'Optimierung für Suchmaschinen und KI',
      client: 'Axonix Precision',
      industry: 'Ingenieurwesen',
      pillarTag: 'WACHSTUM · SEO & GEO',
      serviceOption: 'SEO, GEO & Google Business Profile',
      image: axonixPreview,
      challenge:
        'Google und KI-Suchdienste konnten die komplexen Fachseiten nur schwer einordnen. Wichtige Leistungen wurden dadurch kaum gefunden.',
      ourWork: [
        'SEO-Analyse und gezielte Auswahl relevanter Suchbegriffe',
        'Strukturierte Daten und verständliche Leistungsfakten',
        'Indexierungsfehler in der Search Console behoben',
      ],
      evidence: 'Google und KI-Suchdienste geben das Angebot korrekt wieder',
    },
  ],
};

interface StageGeometry {
  rx: number;
  ry: number;
  nodeW: number;
  hubSize: number;
  stageH: number;
  isMobile: boolean;
}

function computeGeometry(width: number): StageGeometry {
  if (width >= 960) {
    const rx = Math.min(320, width * 0.29);
    return { rx, ry: 240, nodeW: 226, hubSize: 160, stageH: 730, isMobile: false };
  }
  if (width >= 600) {
    const nodeW = 174;
    const rx = Math.min(228, (width - nodeW) * 0.48);
    return { rx, ry: 200, nodeW, hubSize: 132, stageH: 600, isMobile: false };
  }
  const nodeW = 104;
  const rx = Math.max(90, Math.min(118, (width - nodeW) * 0.48));
  return { rx, ry: 156, nodeW, hubSize: 100, stageH: 452, isMobile: true };
}

export const WorkSection: React.FC<WorkSectionProps> = ({ onInquireProject }) => {
  const { lang } = useLanguage();
  const projects = PROJECTS_BY_LANG[lang];
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isUserPaused, setIsUserPaused] = useState<boolean>(false);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [stageWidth, setStageWidth] = useState<number>(1120);

  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const angleRef = useRef<number>(-0.35);
  const speedRef = useRef<number>(1);
  const isInViewRef = useRef<boolean>(true);
  const hoveredIdRef = useRef<string | null>(null);
  const pausedStateRef = useRef<boolean>(false);

  hoveredIdRef.current = hoveredId;
  pausedStateRef.current =
    isUserPaused || prefersReducedMotion || selectedIndex !== null || hoveredId !== null;

  const geometry = computeGeometry(stageWidth);
  const geometryRef = useRef<StageGeometry>(geometry);
  geometryRef.current = geometry;

  // Responsive container measurement (persists cleanly across stage switches & resizes)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      if (w > 0) setStageWidth(w);
    };

    updateWidth();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateWidth) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateWidth);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  // Pause RAF when scrolled off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        isInViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Smooth orbital RAF physics (zero React re-renders per frame)
  useEffect(() => {
    if (selectedIndex !== null) return;

    let rafId = 0;
    let lastMs = performance.now();
    let elapsed = 0;

    const applyPositions = (t: number) => {
      const { rx, ry, isMobile } = geometryRef.current;
      const baseAngle = angleRef.current;

      for (let i = 0; i < projects.length; i += 1) {
        const nodeEl = nodeRefs.current[i];
        if (!nodeEl) continue;

        const theta = baseAngle + (i * Math.PI * 2) / projects.length;
        const x = Math.sin(theta) * rx;
        const y = -Math.cos(theta) * ry;

        const bob =
          prefersReducedMotion || isUserPaused
            ? 0
            : Math.sin(t * 1.45 + i * 2.094) * (isMobile ? 3 : 5.5);

        // Dimensional depth scale: subtle foreground lift when swinging forward
        const depth = (Math.cos(theta - Math.PI) + 1) * 0.5;
        const isHovered = hoveredIdRef.current === projects[i].id;
        const depthScale = isHovered ? 1.0 : 0.92 + depth * 0.12;

        nodeEl.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${(y + bob).toFixed(2)}px), 0) scale(${depthScale.toFixed(4)})`;
        nodeEl.style.zIndex = String(isHovered ? 35 : Math.round(10 + depth * 12));
      }
    };

    if (prefersReducedMotion) {
      angleRef.current = 0;
      applyPositions(0);
      const id = requestAnimationFrame(() => applyPositions(0));
      return () => cancelAnimationFrame(id);
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) / 1000));
      lastMs = now;

      if (isInViewRef.current) {
        const targetSpeed = pausedStateRef.current ? 0 : 1;
        speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, dt * 8);

        if (speedRef.current > 0.001) {
          // ~0.18 rad/s -> calm ~35s cinematic full rotation
          angleRef.current += dt * 0.18 * speedRef.current;
        }
        if (!isUserPaused) {
          elapsed += dt;
        }
        applyPositions(elapsed);
      }

      rafId = requestAnimationFrame(tick);
    };

    applyPositions(0);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [selectedIndex, prefersReducedMotion, isUserPaused, stageWidth]);

  // Keyboard navigation in Exploration View & Lightbox
  useEffect(() => {
    if (selectedIndex === null && !lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
        } else {
          setSelectedIndex(null);
        }
      } else if (selectedIndex !== null && !lightboxOpen) {
        if (e.key === 'ArrowRight') {
          setSelectedIndex((prev) =>
            prev === null ? 0 : (prev + 1) % projects.length
          );
        } else if (e.key === 'ArrowLeft') {
          setSelectedIndex((prev) =>
            prev === null ? 0 : (prev - 1 + projects.length) % projects.length
          );
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, lightboxOpen, projects.length]);

  const activeProject = selectedIndex !== null ? projects[selectedIndex] : null;
  const isRotationEffectivelyPaused =
    isUserPaused || prefersReducedMotion || hoveredId !== null || selectedIndex !== null;

  const openProject = (index: number) => {
    setHoveredId(null);
    setSelectedIndex(index);
  };

  const handleStepProject = (delta: number) => {
    setSelectedIndex((prev) => {
      if (prev === null) return 0;
      return (prev + delta + projects.length) % projects.length;
    });
  };

  return (
    <section
      id="work"
      className="scroll-mt-20 py-16 sm:py-20 lg:py-28 px-5 sm:px-10 lg:px-20 border-t border-white/5 bg-[#090909] overflow-hidden"
    >
      <div ref={containerRef} className="max-w-7xl mx-auto w-full">
        {/* Section Header + Animation Control */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8 mb-8 sm:mb-12">
          <div className="space-y-2">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight whitespace-nowrap">
              {lang === 'de' ? (
                <>
                  Unsere <span className="text-[#DFFF00]">Projekte.</span>
                </>
              ) : (
                <>
                  What we <span className="text-[#DFFF00]">do.</span>
                </>
              )}
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base max-w-md leading-relaxed">
              {lang === 'de'
                ? 'Ausgewählte Projekte zu Webdesign und SEO.'
                : 'Websites, SEO, and local visibility.'}
            </p>
          </div>

          {selectedIndex === null && !prefersReducedMotion && (
            <div className="flex items-center gap-3 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setIsUserPaused((prev) => !prev)}
                aria-pressed={isUserPaused}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/15 bg-[#101010] hover:border-[#DFFF00]/60 text-xs font-semibold text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                {isUserPaused ? (
                  <>
                    <Play size={13} className="text-[#DFFF00]" />
                    <span>{lang === 'de' ? 'Animation fortsetzen' : 'Resume orbit'}</span>
                  </>
                ) : (
                  <>
                    <Pause size={13} className="text-[#DFFF00]" />
                    <span>{lang === 'de' ? 'Animation pausieren' : 'Pause orbit'}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {selectedIndex === null ? (
            /* =========================================================
             * STAGE 1: CIRCULAR ROTATING PROJECT SHOWCASE
             * ========================================================= */
            <motion.div
              key="orbital-stage"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <div
                ref={stageRef}
                className="relative w-full mx-auto select-none"
                style={{ height: `${geometry.stageH}px` }}
                aria-label={
                  lang === 'de'
                    ? 'Interaktive Projektübersicht'
                    : 'Interactive circular project showcase'
                }
              >
                {/* Ambient Electric Lemon Stage Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-500"
                  style={{
                    width: `${geometry.rx * 2.15}px`,
                    height: `${geometry.ry * 2.15}px`,
                    background:
                      'radial-gradient(circle, rgba(223,255,0,0.12) 0%, rgba(223,255,0,0.03) 42%, transparent 72%)',
                  }}
                />

                {/* Outer Glowing Orbital Path */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#DFFF00]/30 shadow-[0_0_55px_rgba(223,255,0,0.08)]"
                  style={{
                    width: `${geometry.rx * 2}px`,
                    height: `${geometry.ry * 2}px`,
                  }}
                />

                {/* Secondary Inner Concentric Dashed Track */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10 ${
                    isRotationEffectivelyPaused ? '' : 'animate-orbit-ring-slow'
                  }`}
                  style={{
                    width: `${Math.round(geometry.rx * 1.38)}px`,
                    height: `${Math.round(geometry.ry * 1.38)}px`,
                  }}
                />

                {/* Central Prominent Button: "Discover" */}
                <div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-25"
                  style={{
                    width: `${geometry.hubSize + (geometry.isMobile ? 22 : 34)}px`,
                    height: `${geometry.hubSize + (geometry.isMobile ? 22 : 34)}px`,
                  }}
                >
                  {/* Subtle Rotating Circular Dashed Border */}
                  <svg
                    viewBox="0 0 220 220"
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 w-full h-full ${
                      isRotationEffectivelyPaused ? '' : 'animate-orbit-ring'
                    }`}
                    style={{
                      animationPlayState: isRotationEffectivelyPaused ? 'paused' : 'running',
                    }}
                  >
                    <circle
                      cx="110"
                      cy="110"
                      r="102"
                      fill="none"
                      stroke="rgba(223,255,0,0.34)"
                      strokeWidth="1.25"
                      strokeDasharray="6 8"
                    />
                    <circle cx="110" cy="8" r="3" fill="#DFFF00" />
                  </svg>

                  {/* Center Hub CTA */}
                  <button
                    type="button"
                    onClick={() => openProject(0)}
                    aria-label={lang === 'de' ? 'Projekte entdecken' : 'Discover portfolio projects'}
                    className="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0C0C0C] border-2 border-[#DFFF00] flex items-center justify-center text-center px-3 shadow-[0_0_36px_rgba(223,255,0,0.22)] hover:shadow-[0_0_58px_rgba(223,255,0,0.45)] hover:scale-[1.06] active:scale-[0.97] transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#DFFF00]/45"
                    style={{
                      width: `${geometry.hubSize}px`,
                      height: `${geometry.hubSize}px`,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1.5 rounded-full border border-[#DFFF00]/25 group-hover:border-[#DFFF00]/60 transition-colors"
                    />
                    <span className="relative text-[#DFFF00] font-extrabold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-[11px] sm:text-sm lg:text-base leading-none">
                      {lang === 'de' ? 'Entdecken' : 'Discover'}
                    </span>
                  </button>
                </div>

                {/* 3 Orbiting Project Previews */}
                {projects.map((project, idx) => {
                  const isHovered = hoveredId === project.id;
                  const isAnotherHovered = hoveredId !== null && !isHovered;

                  return (
                    <div
                      key={project.id}
                      ref={(el) => {
                        nodeRefs.current[idx] = el;
                      }}
                      className="absolute left-1/2 top-1/2 will-change-transform"
                    >
                      <div style={{ width: `${geometry.nodeW}px` }}>
                      <button
                        type="button"
                        onClick={() => openProject(idx)}
                        onMouseEnter={() => setHoveredId(project.id)}
                        onMouseLeave={() => setHoveredId((prev) => (prev === project.id ? null : prev))}
                        onFocus={() => setHoveredId(project.id)}
                        onBlur={() => setHoveredId((prev) => (prev === project.id ? null : prev))}
                        aria-label={
                          lang === 'de'
                            ? `${project.client} – ${project.projectName}`
                            : `${project.client} — ${project.projectName}`
                        }
                        className={`w-full text-left rounded-2xl overflow-hidden border bg-[#0F0F0F] transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFFF00] ${
                          isHovered
                            ? 'scale-[1.08] border-[#DFFF00] shadow-[0_18px_48px_rgba(0,0,0,0.8),0_0_32px_rgba(223,255,0,0.28)]'
                            : isAnotherHovered
                            ? 'scale-[0.96] border-white/10 opacity-60 shadow-xl'
                            : 'border-white/15 hover:border-[#DFFF00]/75 shadow-[0_14px_34px_rgba(0,0,0,0.72)]'
                        }`}
                      >
                        {/* Project Thumbnail Frame */}
                        <div className="relative aspect-[4/3] w-full bg-neutral-900 overflow-hidden border-b border-white/10">
                          <picture className="block w-full h-full">
                            <source
                              type="image/webp"
                              srcSet={WORK_WEBP_SRCSETS[project.id]}
                              sizes="(max-width: 639px) 190px, 260px"
                            />
                            <img
                              src={project.image}
                              alt={
                                lang === 'de'
                                  ? `Projektvorschau: ${project.client} – ${project.projectName}`
                                  : `${project.client} — ${project.projectName}`
                              }
                              width={1200}
                              height={896}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover transition-transform duration-500 ${
                                isHovered ? 'scale-[1.06]' : 'scale-100'
                              }`}
                            />
                          </picture>
                          <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                              isHovered
                                ? 'bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-100'
                                : 'bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-80'
                            }`}
                          />

                          {/* Project Index + Hover Pill Indicator */}
                          <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1 pointer-events-none">
                            <span className="px-1.5 py-0.5 rounded bg-black/75 border border-white/15 font-mono text-[9px] sm:text-[10px] font-bold text-[#DFFF00]">
                              {project.indexLabel}
                            </span>
                            {isHovered && !geometry.isMobile && (
                              <span className="px-2 py-0.5 rounded bg-[#DFFF00] text-[#0A0A0A] font-bold text-[10px] inline-flex items-center gap-1 shadow-md">
                                <span>{lang === 'de' ? 'Mehr erfahren' : 'Explore Project'}</span>
                                <ArrowRight size={10} className="stroke-[2.75]" />
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Node Label — Always Recognizable; Richer Details on Hover */}
                        <div className="px-2.5 py-2 sm:px-3.5 sm:py-3 bg-[#0E0E0E]">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[11px] sm:text-xs font-bold text-white truncate">
                              {project.client}
                            </span>
                            <span className="hidden sm:inline-block font-mono text-[8.5px] tracking-tight font-semibold text-[#DFFF00] shrink-0">
                              {project.pillarTag}
                            </span>
                          </div>

                          <div
                            className={`overflow-hidden transition-all duration-300 ${
                              isHovered && !geometry.isMobile
                                ? 'max-h-14 opacity-100 mt-1'
                                : 'max-h-0 sm:max-h-6 opacity-80 mt-0.5'
                            }`}
                          >
                            <div className="text-[10px] sm:text-[11px] font-medium text-neutral-300 truncate">
                              {project.projectName}
                            </div>
                          </div>
                        </div>
                      </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            /* =========================================================
             * STAGE 2: EXPANDED INTERACTIVE PORTFOLIO EXPLORATION VIEW
             * ========================================================= */
            activeProject && (
              <motion.div
                key="exploration-view"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                {/* Exploration Navigation Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(null)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/15 bg-[#111111] hover:border-[#DFFF00] text-xs font-bold text-white hover:text-[#DFFF00] transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    <span>{lang === 'de' ? 'Zurück zur Übersicht' : 'Back to Orbit'}</span>
                  </button>

                  {/* Project Selector Strip */}
                  <div
                    className="flex flex-wrap items-center gap-2"
                    role="tablist"
                    aria-label={lang === 'de' ? 'Projekt auswählen' : 'Select portfolio project'}
                  >
                    {projects.map((project, idx) => {
                      const active = idx === selectedIndex;
                      return (
                        <button
                          key={project.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedIndex(idx)}
                          className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                            active
                              ? 'bg-[#DFFF00] text-[#0A0A0A] shadow-md shadow-[#DFFF00]/20'
                              : 'bg-[#111111] border border-white/10 text-neutral-300 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          <span
                            className={`font-mono text-[10px] ${
                              active ? 'text-[#0A0A0A]/80' : 'text-[#DFFF00]'
                            }`}
                          >
                            {project.indexLabel}
                          </span>
                          <span>{project.client}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Prev / Next + Close */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStepProject(-1)}
                      aria-label={lang === 'de' ? 'Vorheriges Projekt' : 'Previous project'}
                      className="w-9 h-9 rounded-full border border-white/15 bg-[#111111] hover:border-[#DFFF00] text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepProject(1)}
                      aria-label={lang === 'de' ? 'Nächstes Projekt' : 'Next project'}
                      className="w-9 h-9 rounded-full border border-white/15 bg-[#111111] hover:border-[#DFFF00] text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(null)}
                      aria-label={lang === 'de' ? 'Projektansicht schließen' : 'Close project exploration'}
                      className="w-9 h-9 rounded-full border border-white/15 bg-[#111111] hover:border-white/40 text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>

                {/* Animated Project Spotlight Card */}
                <AnimatePresence mode="wait">
                  <motion.article
                    key={activeProject.id}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -16 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.24,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="rounded-2xl border border-[#DFFF00]/30 bg-[#0F0F0F] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                      {/* Left Visual Preview Stage */}
                      <div className="lg:col-span-6 p-5 sm:p-8 bg-[#0A0A0A] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => setLightboxOpen(true)}
                          className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-neutral-900 border border-white/15 hover:border-[#DFFF00]/60 transition-colors cursor-pointer block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFFF00]"
                          aria-label={
                            lang === 'de'
                              ? `Größere Vorschau von ${activeProject.client} anzeigen`
                              : `View larger preview of ${activeProject.client}`
                          }
                        >
                          <picture className="block w-full h-full">
                            <source
                              type="image/webp"
                              srcSet={WORK_WEBP_SRCSETS[activeProject.id]}
                              sizes="(max-width: 1023px) 92vw, 520px"
                            />
                            <img
                              src={activeProject.image}
                              alt={
                                lang === 'de'
                                  ? `Projektansicht: ${activeProject.client} – ${activeProject.projectName}`
                                  : `${activeProject.client} — ${activeProject.projectName}`
                              }
                              width={1200}
                              height={896}
                              loading="eager"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </picture>
                        </button>

                        <div className="text-xs font-mono text-[#D4F631]">
                          {activeProject.indexLabel} / 0{projects.length} · {activeProject.industry}
                        </div>
                      </div>

                      {/* Right Structured Case Details */}
                      <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                        <div className="space-y-6">
                          <div>
                            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-neutral-400 mb-2">
                              <span className="font-bold text-white">{activeProject.client}</span>
                              <span aria-hidden="true" className="text-neutral-600">·</span>
                              <span>{activeProject.industry}</span>
                              <span aria-hidden="true" className="text-neutral-600">·</span>
                              <span className="text-[#DFFF00] font-mono text-[11px]">
                                {activeProject.pillarTag}
                              </span>
                            </div>
                            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
                              {activeProject.projectName}
                            </h3>
                          </div>

                          {/* Challenge */}
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                              {lang === 'de' ? 'Ausgangslage' : 'Challenge'}
                            </div>
                            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                              {activeProject.challenge}
                            </p>
                          </div>

                          {/* What We Build */}
                          <div className="pt-4 border-t border-white/10 space-y-2.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                              {lang === 'de' ? 'Was wir umgesetzt haben' : 'What We Build'}
                            </div>
                            <ul className="space-y-2">
                              {activeProject.ourWork.map((item, iIdx) => (
                                <li
                                  key={iIdx}
                                  className="flex items-start gap-2.5 text-sm text-neutral-200"
                                >
                                  <Check
                                    size={15}
                                    className="text-[#DFFF00] shrink-0 mt-0.5"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Outcome */}
                          <div className="pt-4 border-t border-white/10 space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                              {lang === 'de' ? 'Ergebnis' : 'Outcome'}
                            </div>
                            <p className="text-sm font-semibold text-white leading-relaxed">
                              {activeProject.evidence}
                            </p>
                          </div>
                        </div>

                        {/* Actions Footer */}
                        <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                          <button
                            type="button"
                            onClick={() => onInquireProject(activeProject.serviceOption)}
                            className="px-6 py-3 rounded-full bg-[#DFFF00] text-[#0A0A0A] font-extrabold text-xs sm:text-sm tracking-tight hover:bg-[#d2f200] active:scale-[0.98] transition-all inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-lg shadow-[#DFFF00]/15"
                          >
                            <span>
                              {lang === 'de'
                                ? 'Ähnliches Projekt besprechen'
                                : 'Discuss a similar project'}
                            </span>
                            <ArrowUpRight size={15} className="stroke-[2.5]" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStepProject(1)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-300 hover:text-[#DFFF00] transition-colors cursor-pointer"
                          >
                            <span>{lang === 'de' ? 'Nächstes Projekt' : 'Next project'}</span>
                            <ArrowRight size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>

      {/* Image Preview Lightbox */}
      {lightboxOpen && activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={
            lang === 'de' ? `Vorschau: ${activeProject.client}` : `${activeProject.client} preview`
          }
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl border border-white/15 bg-[#0E0E0E] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/80 text-neutral-300 hover:text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
              aria-label={lang === 'de' ? 'Vorschau schließen' : 'Close preview'}
            >
              <X size={18} />
            </button>

            <div className="aspect-[16/9] w-full bg-neutral-900 overflow-hidden">
              <img
                src={activeProject.image}
                alt={
                  lang === 'de'
                    ? `Großansicht: ${activeProject.client} – ${activeProject.projectName}`
                    : `${activeProject.client} — ${activeProject.projectName}`
                }
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain bg-[#0A0A0A]"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
