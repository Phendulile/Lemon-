/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface CreatorWorkspaceVisualProps {
  onEnterPlayground: () => void;
}

const SCREEN_STAGES = [
  {
    label: '1. Structuring layout grid & navigation',
    accent: '#D4F631',
    headlineW: 72,
    cardCount: 1,
  },
  {
    label: '2. Crafting headline & typography',
    accent: '#D4F631',
    headlineW: 94,
    cardCount: 2,
  },
  {
    label: '3. Styling imagery & brand colours',
    accent: '#38BDF8',
    headlineW: 88,
    cardCount: 3,
  },
  {
    label: '4. Adapting cleanly to mobile & launch',
    accent: '#D4F631',
    headlineW: 92,
    cardCount: 3,
  },
] as const;

export const CreatorWorkspaceVisual: React.FC<CreatorWorkspaceVisualProps> = ({
  onEnterPlayground,
}) => {
  const [stageIdx, setStageIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % SCREEN_STAGES.length);
    }, 1850);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const stage = SCREEN_STAGES[stageIdx];

  return (
    <div className="relative select-none">
      {/* Interactive Scene Card — Clicking opens the interactive builder */}
      <button
        type="button"
        onClick={onEnterPlayground}
        className="group w-full text-left rounded-2xl border border-white/10 bg-[#0F0F0F] p-5 sm:p-7 hover:border-[#D4F631]/45 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631]"
        aria-label="Open interactive website builder playground"
      >
        {/* Top Context Strip */}
        <div className="flex items-center justify-between gap-3 mb-5 text-xs font-mono text-neutral-400">
          <span>Workspace preview · {stage.label}</span>
          <span className="inline-flex items-center gap-1 text-[#D4F631] font-semibold opacity-80 group-hover:opacity-100 transition-opacity whitespace-nowrap shrink-0">
            <span>Click to try</span>
            <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
          </span>
        </div>

        {/* Clean Vector Scene: Designer Seated at Computer Monitor Building a Website */}
        <div className="relative rounded-xl border border-white/10 bg-[#080808] overflow-hidden">
          <svg
            viewBox="0 0 760 450"
            className="w-full h-auto block"
            role="img"
            aria-label="Illustration of a designer using a computer to build a website layout"
          >
            <defs>
              <radialGradient id="lampGlow" cx="78%" cy="18%" r="55%">
                <stop offset="0%" stopColor="#D4F631" stopOpacity="0.14" />
                <stop offset="65%" stopColor="#D4F631" stopOpacity="0.03" />
                <stop offset="100%" stopColor="#080808" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="screenBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#141414" />
                <stop offset="100%" stopColor="#0C0C0C" />
              </linearGradient>
              <linearGradient id="deskSurface" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#171717" />
                <stop offset="50%" stopColor="#1E1E1E" />
                <stop offset="100%" stopColor="#151515" />
              </linearGradient>
            </defs>

            {/* Studio Backdrop & Warm Desk Lamp Glow */}
            <rect width="760" height="450" fill="#080808" />
            <rect width="760" height="450" fill="url(#lampGlow)" />

            {/* Subtle Architectural Grid Lines */}
            <g stroke="#FFFFFF" strokeOpacity="0.035" strokeWidth="1">
              <line x1="120" y1="0" x2="120" y2="360" />
              <line x1="280" y1="0" x2="280" y2="360" />
              <line x1="440" y1="0" x2="440" y2="360" />
              <line x1="600" y1="0" x2="600" y2="360" />
              <line x1="0" y1="90" x2="760" y2="90" />
              <line x1="0" y1="180" x2="760" y2="180" />
              <line x1="0" y1="270" x2="760" y2="270" />
            </g>

            {/* Desk Lamp (Top Right) */}
            <g transform="translate(612, 46)">
              <path
                d="M 54 314 L 78 314 L 70 120 L 24 38"
                fill="none"
                stroke="#2C2C2C"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="70" cy="120" r="6" fill="#3B3B3B" />
              <path d="M 0 38 L 46 22 L 54 44 L -6 56 Z" fill="#272727" stroke="#3E3E3E" strokeWidth="1.5" />
              <ellipse cx="20" cy="50" rx="22" ry="5" fill="#D4F631" fillOpacity="0.45" />
            </g>

            {/* Large Desktop Monitor Showing Live Website Builder */}
            <g transform="translate(215, 58)">
              {/* Monitor Stand */}
              <rect x="192" y="256" width="56" height="48" rx="4" fill="#1F1F1F" />
              <rect x="148" y="298" width="144" height="10" rx="5" fill="#2A2A2A" />

              {/* Outer Aluminum Bezel */}
              <rect
                x="0"
                y="0"
                width="440"
                height="262"
                rx="16"
                fill="#18181B"
                stroke="#323236"
                strokeWidth="2.5"
              />

              {/* Active Display Canvas */}
              <rect x="12" y="12" width="416" height="238" rx="9" fill="url(#screenBg)" />

              {/* Browser Window Top Chrome */}
              <rect x="12" y="12" width="416" height="24" rx="9" fill="#1A1A1D" />
              <rect x="12" y="26" width="416" height="10" fill="#1A1A1D" />
              <circle cx="28" cy="24" r="3.2" fill="#3F3F46" />
              <circle cx="40" cy="24" r="3.2" fill="#3F3F46" />
              <circle cx="52" cy="24" r="3.2" fill="#3F3F46" />
              <rect x="145" y="18" width="150" height="12" rx="6" fill="#0E0E10" stroke="#27272A" />

              {/* Live Website Header Inside Screen */}
              <g transform="translate(28, 46)">
                <rect width="16" height="16" rx="4" fill={stage.accent} />
                <rect x="24" y="4" width="68" height="8" rx="4" fill="#F4F4F5" />
                <rect x="218" y="5" width="28" height="5" rx="2.5" fill="#71717A" />
                <rect x="256" y="5" width="28" height="5" rx="2.5" fill="#71717A" />
                <rect x="294" y="5" width="28" height="5" rx="2.5" fill="#71717A" />
                <rect x="334" y="1" width="50" height="14" rx="7" fill={stage.accent} />
              </g>

              {/* Website Split Hero Inside Screen */}
              <g transform="translate(28, 82)">
                {/* Headline Lines */}
                <rect
                  x="0"
                  y="4"
                  width={Math.round(stage.headlineW * 1.65)}
                  height="13"
                  rx="4"
                  fill="#FFFFFF"
                />
                <rect
                  x="0"
                  y="24"
                  width={Math.round(stage.headlineW * 1.25)}
                  height="13"
                  rx="4"
                  fill={stage.accent}
                />
                {/* Subcopy */}
                <rect x="0" y="48" width="156" height="6" rx="3" fill="#71717A" />
                <rect x="0" y="60" width="132" height="6" rx="3" fill="#52525B" />
                {/* Interactive Primary Button */}
                <rect x="0" y="78" width="76" height="20" rx="10" fill={stage.accent} />
                <rect x="86" y="78" width="64" height="20" rx="10" fill="none" stroke="#3F3F46" strokeWidth="1.5" />

                {/* Hero Photo Block on Right */}
                <rect x="196" y="0" width="188" height="106" rx="10" fill="#18181B" stroke="#2D2D32" />
                <path
                  d="M 206 94 L 246 56 L 284 82 L 324 44 L 374 94 Z"
                  fill={stage.accent}
                  fillOpacity="0.22"
                />
                <circle cx="242" cy="30" r="10" fill={stage.accent} fillOpacity="0.4" />
              </g>

              {/* Website Bottom Cards Row Inside Screen */}
              <g transform="translate(28, 200)">
                {[0, 1, 2].map((idx) => {
                  const active = idx < stage.cardCount;
                  return (
                    <g key={idx} transform={`translate(${idx * 132}, 0)`}>
                      <rect
                        width="120"
                        height="36"
                        rx="6"
                        fill={active ? '#1B1B1F' : '#121214'}
                        stroke={active ? stage.accent : '#27272A'}
                        strokeOpacity={active ? 0.55 : 0.7}
                      />
                      <rect
                        x="10"
                        y="10"
                        width="52"
                        height="5"
                        rx="2.5"
                        fill={active ? '#E4E4E7' : '#3F3F46'}
                      />
                      <rect
                        x="10"
                        y="21"
                        width="88"
                        height="4"
                        rx="2"
                        fill={active ? '#71717A' : '#27272A'}
                      />
                    </g>
                  );
                })}
              </g>

              {/* Moving Design Cursor on Screen */}
              <g
                transform={`translate(${stageIdx % 2 === 0 ? 310 : 122}, ${stageIdx < 2 ? 156 : 94})`}
                className="transition-transform duration-500 ease-out"
              >
                <polygon
                  points="0,0 0,18 5,14 9,22 12,20 8,12 14,12"
                  fill="#D4F631"
                  stroke="#0A0A0A"
                  strokeWidth="1.5"
                />
              </g>
            </g>

            {/* Desk Tabletop */}
            <rect x="24" y="362" width="712" height="18" rx="6" fill="url(#deskSurface)" stroke="#2C2C2E" />
            <rect x="48" y="380" width="664" height="70" fill="#0B0B0D" />

            {/* Wireless Keyboard & Mouse on Desk */}
            <rect x="275" y="352" width="164" height="10" rx="4" fill="#2A2A2E" stroke="#3F3F46" />
            <ellipse cx="478" cy="356" rx="18" ry="6" fill="#2A2A2E" stroke="#3F3F46" />

            {/* Designer Seated at the Computer (Foreground Left Profile, Natural Silhouette) */}
            <g transform="translate(38, 128)">
              {/* Office Chair Backrest */}
              <path
                d="M 16 110 Q 8 180 18 242 L 42 242 Q 36 178 40 114 Z"
                fill="#1A1A1E"
                stroke="#2E2E34"
                strokeWidth="1.5"
              />

              {/* Torso / Sweater */}
              <path
                d="M 52 118 Q 36 172 44 234 L 154 234 Q 150 176 132 132 Q 112 108 82 108 Z"
                fill="#222227"
                stroke="#35353D"
                strokeWidth="1.5"
              />

              {/* Forearm & Hand Reaching to Keyboard */}
              <path
                d="M 118 158 Q 162 204 246 226 L 266 228 Q 272 234 260 236 L 146 228 Q 108 214 98 180 Z"
                fill="#2D2D34"
                stroke="#3F3F48"
                strokeWidth="1.2"
              />
              <ellipse cx="264" cy="228" rx="14" ry="7" fill="#D8A98C" />

              {/* Neck & Head Looking Attentively at Monitor */}
              <path d="M 84 88 L 106 88 L 108 114 L 82 114 Z" fill="#C9987B" />
              <circle cx="98" cy="64" r="30" fill="#D8A98C" />
              {/* Hair */}
              <path
                d="M 68 62 Q 66 28 100 28 Q 128 28 128 54 Q 116 42 96 46 Q 78 50 74 68 Z"
                fill="#1F1D24"
              />
              {/* Modern Glasses Frame Caught in Monitor Glow */}
              <rect x="108" y="56" width="16" height="10" rx="3" fill="none" stroke="#D4F631" strokeWidth="1.8" />
              <line x1="94" y1="60" x2="108" y2="60" stroke="#D4F631" strokeWidth="1.5" />
            </g>

            {/* Coffee Mug & Notebook on Right Side of Desk */}
            <g transform="translate(556, 326)">
              <rect x="0" y="8" width="28" height="28" rx="5" fill="#232328" stroke="#383840" />
              <path d="M 28 14 Q 38 14 38 22 Q 38 30 28 30" fill="none" stroke="#383840" strokeWidth="3" />
              <rect x="-44" y="28" width="36" height="8" rx="2" fill="#D4F631" fillOpacity="0.85" />
            </g>
          </svg>
        </div>

        {/* Interactive Stage Selector Dots (Clickable to preview steps on screen) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {SCREEN_STAGES.map((item, idx) => {
              const active = idx === stageIdx;
              return (
                <span
                  key={item.label}
                  onClick={(e) => {
                    e.stopPropagation();
                    setStageIdx(idx);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      setStageIdx(idx);
                    }
                  }}
                  aria-label={`Preview screen stage ${idx + 1}: ${item.label}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active ? 'w-7 bg-[#D4F631]' : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-mono text-neutral-500">
            Live workflow preview on monitor
          </span>
        </div>
      </button>
    </div>
  );
};
