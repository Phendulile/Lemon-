/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import sceneCraftingImg from '../assets/images/creator_scene_crafting_1795173989832.jpg';
import sceneConceptImg from '../assets/images/creator_scene_concept_1795173971688.jpg';
import sceneLaunchImg from '../assets/images/creator_scene_launch_1795173970349.jpg';

interface CreatorVideoShowcaseProps {
  onLaunchBuilder: () => void;
  onSceneChange?: (sceneIdx: number) => void;
  variant?: 'hero' | 'studio';
}

export interface VideoScene {
  id: string;
  image: string;
  alt: string;
  stepNumber: string;
  phaseLabel: string;
  caption: string;
  subcaption: string;
  arrowLabel: string;
  arrowActionText: string;
  arrowPlacement: string;
  arrowVectorVariant: 'curve-up-right' | 'curve-down-left' | 'arc-right';
  kenBurnsVariant: 'a' | 'b';
}

export const CREATOR_VIDEO_SCENES: VideoScene[] = [
  {
    id: 'crafting',
    image: sceneCraftingImg,
    alt: 'Creative web designer sketching layout wireframes beside her laptop displaying a live website',
    stepNumber: '01',
    phaseLabel: 'Concept & Layout',
    caption: 'Sketching creative direction & flow',
    subcaption: 'Every page structured clearly from the first sketch',
    arrowLabel: 'Create your website',
    arrowActionText: 'Open live builder',
    arrowPlacement: 'bottom-20 right-4 sm:bottom-24 sm:right-6',
    arrowVectorVariant: 'curve-up-right',
    kenBurnsVariant: 'a',
  },
  {
    id: 'designing',
    image: sceneConceptImg,
    alt: 'Smiling web designer crafting typography, brand colours, and layout live on an architectural studio monitor',
    stepNumber: '02',
    phaseLabel: 'Visual Design',
    caption: 'Styling brand colours, logo & type live',
    subcaption: 'Watch your branding adapt across every section',
    arrowLabel: 'Try it with your logo',
    arrowActionText: 'Customize studio',
    arrowPlacement: 'top-6 right-4 sm:top-7 sm:right-7',
    arrowVectorVariant: 'curve-down-left',
    kenBurnsVariant: 'b',
  },
  {
    id: 'launch',
    image: sceneLaunchImg,
    alt: 'Smiling creative director presenting the finished responsive website across desktop and mobile',
    stepNumber: '03',
    phaseLabel: 'Desktop & Mobile',
    caption: 'Previewing across desktop & phone screens',
    subcaption: 'See your finished site ready to share in seconds',
    arrowLabel: 'Start building yours',
    arrowActionText: 'Enter create section',
    arrowPlacement: 'bottom-20 left-4 sm:bottom-24 sm:left-6',
    arrowVectorVariant: 'arc-right',
    kenBurnsVariant: 'a',
  },
];

const SCENE_DURATION_MS = 4400;

export const CreatorVideoShowcase: React.FC<CreatorVideoShowcaseProps> = ({
  onLaunchBuilder,
  onSceneChange,
  variant = 'hero',
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    onSceneChange?.(activeIdx);
  }, [activeIdx, onSceneChange]);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed >= SCENE_DURATION_MS) {
        setActiveIdx((prev) => (prev + 1) % CREATOR_VIDEO_SCENES.length);
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, elapsed / SCENE_DURATION_MS));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeIdx, isPlaying, reducedMotion]);

  const currentScene = CREATOR_VIDEO_SCENES[activeIdx];

  const handleSelectScene = (idx: number) => {
    setActiveIdx(idx);
    setProgress(0);
  };

  return (
    <div
      className={`group/reel relative w-full select-none ${
        variant === 'hero' ? '' : ''
      }`}
    >
      {/* Soft Studio Rim Backlight blending into #0A0A0A canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[32px] bg-[radial-gradient(ellipse_at_70%_35%,rgba(212,246,49,0.13),rgba(255,186,105,0.06)_45%,transparent_72%)] blur-2xl opacity-80 transition-opacity duration-500 group-hover/reel:opacity-100"
      />

      {/* Architectural Cinema Frame */}
      <div className="relative rounded-2xl sm:rounded-3xl border border-white/12 bg-[#0E0E0E] overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
        {/* Top Ambient Glass Specular Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px z-10 bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />

        {/* Video Aspect Stage */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0A0A]">
          {CREATOR_VIDEO_SCENES.map((scene, idx) => {
            const isActive = idx === activeIdx;
            return (
              <img
                key={scene.id}
                src={scene.image}
                alt={scene.alt}
                referrerPolicy="no-referrer"
                decoding="async"
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${
                  isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0'
                } ${
                  isActive && isPlaying && !reducedMotion
                    ? scene.kenBurnsVariant === 'a'
                      ? 'creator-kenburns-a'
                      : 'creator-kenburns-b'
                    : ''
                }`}
              />
            );
          })}

          {/* Multi-edge Cinema Scrim for seamless depth and >= 4.5:1 legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[2] pointer-events-none bg-gradient-to-t from-[#0A0A0A]/95 via-[#0A0A0A]/20 to-[#0A0A0A]/45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[2] pointer-events-none bg-gradient-to-r from-[#0A0A0A]/45 via-transparent to-[#0A0A0A]/30"
          />

          {/* Top Left Clean Unboxed Scene Progression */}
          <div className="absolute top-4 left-4 sm:top-5 sm:left-6 z-[4] flex items-center gap-2.5 text-xs pointer-events-none drop-shadow">
            <span className="font-mono tabular-nums font-bold text-[#D4F631]">
              {currentScene.stepNumber}
            </span>
            <span aria-hidden="true" className="text-white/35">
              /
            </span>
            <span className="font-medium text-white/95">
              {currentScene.phaseLabel}
            </span>
          </div>

          {/* Interactive Kinetic Popup Arrow Callout Inside the Video */}
          <div
            key={currentScene.id}
            className={`absolute ${currentScene.arrowPlacement} z-[6] popup-arrow-enter`}
          >
            <div className="flex items-center gap-2">
              {/* Hand-drawn Animated Guiding Arrow Vector */}
              {currentScene.arrowVectorVariant === 'curve-down-left' && (
                <svg
                  width="46"
                  height="38"
                  viewBox="0 0 46 38"
                  fill="none"
                  aria-hidden="true"
                  className="hidden sm:block text-[#D4F631] drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)] arrow-slide-hint shrink-0"
                >
                  <path
                    d="M42 6 C26 4, 14 14, 7 31 M7 31 L4 22 M7 31 L16 28"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="arrow-path-draw"
                  />
                </svg>
              )}

              <button
                type="button"
                onClick={onLaunchBuilder}
                aria-label={`${currentScene.arrowLabel} — open website creator`}
                className="group/btn relative flex items-center gap-3 pl-4 pr-2.5 py-2 rounded-2xl bg-[#0A0A0A]/82 hover:bg-[#141414]/95 backdrop-blur-xl border border-[#D4F631]/55 hover:border-[#D4F631] text-white shadow-[0_18px_42px_rgba(0,0,0,0.75)] transition-all duration-150 hover:scale-[1.03] active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631] min-h-[46px]"
              >
                <span className="flex flex-col items-start text-left leading-tight">
                  <span className="text-xs sm:text-sm font-bold tracking-tight text-white whitespace-nowrap">
                    {currentScene.arrowLabel}
                  </span>
                  <span className="text-[11px] font-medium text-[#D4F631] whitespace-nowrap">
                    {currentScene.arrowActionText}
                  </span>
                </span>

                <span className="w-8 h-8 rounded-xl bg-[#D4F631] text-[#0A0A0A] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
                  <ArrowUpRight size={16} className="stroke-[2.75]" />
                </span>
              </button>

              {currentScene.arrowVectorVariant !== 'curve-down-left' && (
                <svg
                  width="46"
                  height="34"
                  viewBox="0 0 46 34"
                  fill="none"
                  aria-hidden="true"
                  className="hidden sm:block text-[#D4F631] drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)] arrow-slide-hint shrink-0"
                >
                  {currentScene.arrowVectorVariant === 'curve-up-right' ? (
                    <path
                      d="M4 28 C16 28, 28 20, 40 7 M40 7 L31 7 M40 7 L40 16"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="arrow-path-draw"
                    />
                  ) : (
                    <path
                      d="M4 17 C16 12, 28 13, 41 19 M41 19 L34 13 M41 19 L33 24"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="arrow-path-draw"
                    />
                  )}
                </svg>
              )}
            </div>
          </div>

          {/* Bottom Cinema HUD Overlay */}
          <div className="absolute inset-x-0 bottom-0 z-[5] px-4 sm:px-6 pb-4 pt-10 flex flex-col gap-2.5">
            <div className="flex items-end justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause creator video' : 'Play creator video'}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631]"
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
                </button>

                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-bold text-white truncate">
                    {currentScene.caption}
                  </p>
                  <p className="text-xs text-neutral-300 truncate hidden sm:block">
                    {currentScene.subcaption}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLaunchBuilder}
                className="group/cta inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#D4F631] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631] rounded-md"
              >
                <span>Create yours</span>
                <ArrowRight
                  size={15}
                  className="stroke-[2.5] transition-transform duration-150 group-hover/cta:translate-x-1"
                />
              </button>
            </div>

            {/* Thin Film Progress Bar */}
            <div
              className="grid grid-cols-3 gap-2 pt-0.5"
              role="group"
              aria-label="Video scene timeline"
            >
              {CREATOR_VIDEO_SCENES.map((scene, idx) => {
                const fillPct =
                  idx < activeIdx ? 100 : idx === activeIdx ? Math.round(progress * 100) : 0;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => handleSelectScene(idx)}
                    aria-label={`Jump to step ${scene.stepNumber}: ${scene.caption}`}
                    className="py-1.5 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4F631] rounded"
                  >
                    <span className="block h-[3px] w-full rounded-full bg-white/20 overflow-hidden">
                      <span
                        className="block h-full bg-[#D4F631] transition-[width] duration-75"
                        style={{ width: `${fillPct}%` }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
