/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  RotateCcw,
  Upload,
  X,
  ArrowRight,
  Check,
  Sparkles,
  Palette,
  ChevronDown,
} from 'lucide-react';
import timberKitchenImg from '../assets/images/nordic_timber_kitchen_1794989976827.jpg';
import coastalHouseImg from '../assets/images/coastal_timber_studio_1794989977015.jpg';
import coastalHorizonImg from '../assets/images/hero_coastal_twilight_1794211507956.jpg';

export interface CustomSiteDraft {
  templateName: string;
  businessName: string;
  headline: string;
}

interface BuildReelPlayerProps {
  launchKey?: number;
  onStartProject: (draft: CustomSiteDraft) => void;
}

interface SiteTemplate {
  id: 'timber' | 'studio' | 'service';
  name: string;
  tagline: string;
  defaultBusiness: string;
  defaultHeadline: string;
  defaultSubcopy: string;
  defaultCta: string;
  image: string;
  thumb: string;
  features: Array<{ title: string; detail: string }>;
}

const TEMPLATES: SiteTemplate[] = [
  {
    id: 'timber',
    name: 'Craft & Interiors',
    tagline: 'Kitchens, trades & showrooms',
    defaultBusiness: 'Nordic Timber Studio',
    defaultHeadline: 'Bespoke oak kitchens built to last.',
    defaultSubcopy:
      'Handcrafted European oak interiors and stone islands designed around how you actually live.',
    defaultCta: 'Book consultation',
    image: timberKitchenImg,
    thumb: coastalHouseImg,
    features: [
      { title: 'Clear Quote Request', detail: 'Turn visitors into showroom bookings' },
      { title: 'Google Maps Ready', detail: 'Optimised for local customers' },
      { title: 'Fast on Every Phone', detail: 'Crisp photos without slow loading' },
    ],
  },
  {
    id: 'studio',
    name: 'Architecture & Design',
    tagline: 'Studios, practices & property',
    defaultBusiness: 'Krona Architecture',
    defaultHeadline: 'Calm spaces shaped by light and timber.',
    defaultSubcopy:
      'Residential and commercial architectural design delivered with clear stages and transparent budgets.',
    defaultCta: 'Discuss your project',
    image: coastalHouseImg,
    thumb: timberKitchenImg,
    features: [
      { title: 'Portfolio Showcase', detail: 'Present finished buildings cleanly' },
      { title: 'Trusted First Impression', detail: 'Clear process from concept to build' },
      { title: 'Built to Update Easily', detail: 'Add new projects anytime' },
    ],
  },
  {
    id: 'service',
    name: 'Modern Local Business',
    tagline: 'Consultants, clinics & services',
    defaultBusiness: 'Harbour Advisory',
    defaultHeadline: 'Clear guidance when your business needs it.',
    defaultSubcopy:
      'Practical local expertise, plain-language service pages, and an instant way for clients to get in touch.',
    defaultCta: 'Request a call',
    image: coastalHorizonImg,
    thumb: coastalHouseImg,
    features: [
      { title: 'Simple Service Pages', detail: 'Clients understand what you offer fast' },
      { title: 'Local & AI Visibility', detail: 'Structured so search engines find you' },
      { title: 'Direct Contact Flow', detail: 'Works seamlessly on mobile' },
    ],
  },
];

const SPECTRUM_PRESETS = [
  '#D4F631', '#EAB308', '#F59E0B', '#F97316', '#EF4444', '#DC2626',
  '#F43F5E', '#EC4899', '#D946EF', '#A855F7', '#7C3AED', '#6366F1',
  '#3B82F6', '#0EA5E9', '#06B6D4', '#14B8A6', '#10B981', '#22C55E',
  '#FFFFFF', '#E5E7EB', '#9CA3AF', '#D6B98C', '#1E3A8A', '#0F766E',
] as const;

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 212, g: 246, b: 49 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function getContrastTextColor(hex: string): '#0A0A0A' | '#FFFFFF' {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.56 ? '#0A0A0A' : '#FFFFFF';
}

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;
  return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
}

function hsvToHex(h: number, s: number, v: number): string {
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const vNorm = Math.max(0, Math.min(100, v)) / 100;
  const c = vNorm * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vNorm - c;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (h < 60) [r1, g1, b1] = [c, x, 0];
  else if (h < 120) [r1, g1, b1] = [x, c, 0];
  else if (h < 180) [r1, g1, b1] = [0, c, x];
  else if (h < 240) [r1, g1, b1] = [0, x, c];
  else if (h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`;
}

export const BuildReelPlayer: React.FC<BuildReelPlayerProps> = ({
  launchKey = 0,
  onStartProject,
}) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<SiteTemplate['id']>('timber');
  const [businessName, setBusinessName] = useState<string>(TEMPLATES[0].defaultBusiness);
  const [headline, setHeadline] = useState<string>(TEMPLATES[0].defaultHeadline);
  const [accentHex, setAccentHex] = useState<string>(SPECTRUM_PRESETS[0]);
  const [hexDraft, setHexDraft] = useState<string>(SPECTRUM_PRESETS[0]);
  const [hsv, setHsv] = useState<{ h: number; s: number; v: number }>(() =>
    hexToHsv(SPECTRUM_PRESETS[0])
  );
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [uploadedLogoUrl, setUploadedLogoUrl] = useState<string | null>(null);

  // Interactive from-scratch assembly state:
  // 'blank' shows the "Do you want a website?" start canvas;
  // 'building' runs the organic 3.6s build reveal;
  // 'ready' shows the complete live customizable website.
  const [buildPhase, setBuildPhase] = useState<'blank' | 'building' | 'ready'>('blank');
  const [buildProgress, setBuildProgress] = useState<number>(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pickerContainerRef = useRef<HTMLDivElement>(null);
  const satValBoxRef = useRef<HTMLDivElement>(null);
  const hueBarRef = useRef<HTMLDivElement>(null);

  const applyHexColor = (rawHex: string, syncHsv = true) => {
    const formatted = rawHex.startsWith('#') ? rawHex.toUpperCase() : `#${rawHex.toUpperCase()}`;
    setAccentHex(formatted);
    setHexDraft(formatted);
    if (syncHsv) {
      setHsv(hexToHsv(formatted));
    }
  };

  useEffect(() => {
    if (!colorPickerOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        pickerContainerRef.current &&
        !pickerContainerRef.current.contains(e.target as Node)
      ) {
        setColorPickerOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setColorPickerOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [colorPickerOpen]);

  const updateSvFromPointer = (clientX: number, clientY: number) => {
    const rect = satValBoxRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const s = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
    const v = Math.max(
      0,
      Math.min(100, Math.round((1 - (clientY - rect.top) / rect.height) * 100))
    );
    const nextHsv = { h: hsv.h, s, v };
    setHsv(nextHsv);
    const nextHex = hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v);
    setAccentHex(nextHex);
    setHexDraft(nextHex);
  };

  const updateHueFromPointer = (clientX: number) => {
    const rect = hueBarRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const h = Math.max(0, Math.min(359, Math.round(((clientX - rect.left) / rect.width) * 360)));
    const nextHsv = { h, s: hsv.s, v: hsv.v };
    setHsv(nextHsv);
    const nextHex = hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v);
    setAccentHex(nextHex);
    setHexDraft(nextHex);
  };

  const contrastTextHex = getContrastTextColor(accentHex);

  const activeTemplate =
    TEMPLATES.find((t) => t.id === selectedTemplateId) || TEMPLATES[0];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    if (mq.matches) {
      setBuildPhase('ready');
      setBuildProgress(1);
    }
    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) {
        setBuildPhase('ready');
        setBuildProgress(1);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // External trigger from "Do you want a website?" popup
  useEffect(() => {
    if (launchKey > 0) {
      if (prefersReducedMotion) {
        setBuildPhase('ready');
        setBuildProgress(1);
      } else {
        setBuildPhase('building');
        setBuildProgress(0);
      }
    }
  }, [launchKey, prefersReducedMotion]);

  // Smooth from-scratch build reveal loop (~3.6s)
  useEffect(() => {
    if (buildPhase !== 'building' || prefersReducedMotion) return;

    let rafId = 0;
    const durationMs = 3600;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      setBuildProgress(t);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setBuildPhase('ready');
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [buildPhase, prefersReducedMotion]);

  // Clean up object URL on unmount or logo change
  useEffect(() => {
    return () => {
      if (uploadedLogoUrl) {
        URL.revokeObjectURL(uploadedLogoUrl);
      }
    };
  }, [uploadedLogoUrl]);

  const handleSelectTemplate = (tpl: SiteTemplate) => {
    setSelectedTemplateId(tpl.id);
    // If business/headline still matches another template default, swap cleanly to new template defaults
    if (TEMPLATES.some((t) => t.defaultBusiness === businessName) || !businessName.trim()) {
      setBusinessName(tpl.defaultBusiness);
    }
    if (TEMPLATES.some((t) => t.defaultHeadline === headline) || !headline.trim()) {
      setHeadline(tpl.defaultHeadline);
    }
    if (buildPhase === 'blank') {
      startAssembly();
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedLogoUrl) URL.revokeObjectURL(uploadedLogoUrl);
    const nextUrl = URL.createObjectURL(file);
    setUploadedLogoUrl(nextUrl);
    if (buildPhase === 'blank') {
      startAssembly();
    }
  };

  const handleClearLogo = () => {
    if (uploadedLogoUrl) URL.revokeObjectURL(uploadedLogoUrl);
    setUploadedLogoUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startAssembly = () => {
    if (prefersReducedMotion) {
      setBuildPhase('ready');
      setBuildProgress(1);
    } else {
      setBuildProgress(0);
      setBuildPhase('building');
    }
  };

  const handleReplayFromBlank = () => {
    if (prefersReducedMotion) {
      setBuildPhase('ready');
      setBuildProgress(1);
      return;
    }
    setBuildPhase('blank');
    window.setTimeout(() => {
      setBuildProgress(0);
      setBuildPhase('building');
    }, 350);
  };

  // Continuous reveal stages (0..1)
  const p = buildPhase === 'ready' ? 1 : buildPhase === 'blank' ? 0 : buildProgress;
  const navReveal = Math.min(1, p / 0.25);
  const headlineChars = Math.round(
    Math.max(0, Math.min(1, (p - 0.18) / 0.35)) * (headline || activeTemplate.defaultHeadline).length
  );
  const copyReveal = Math.max(0, Math.min(1, (p - 0.45) / 0.2));
  const photoWipe = Math.max(0, Math.min(1, (p - 0.5) / 0.32));
  const footerStripReveal = Math.max(0, Math.min(1, (p - 0.72) / 0.25));

  const displayName = businessName.trim() || activeTemplate.defaultBusiness;
  const displayHeadline = headline.trim() || activeTemplate.defaultHeadline;

  return (
    <div className="space-y-6">
      {/* Interactive Customizer Controls — Appears once the user clicks to build */}
      {buildPhase !== 'blank' && (
        <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 sm:p-6 space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4F631]">
              Try Building Your Own Website
            </div>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              Pick a template, type your business name, or upload your own logo—it adapts automatically to your screen size.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReplayFromBlank}
              className="px-4 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/15 text-xs font-semibold text-neutral-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw size={13} />
              <span>Replay build from blank</span>
            </button>
          </div>
        </div>

        {/* 1. Template Picker */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {TEMPLATES.map((tpl) => {
            const selected = tpl.id === selectedTemplateId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3.5 ${
                  selected
                    ? 'bg-[#D4F631]/10 border-[#D4F631] text-white'
                    : 'bg-[#0B0B0B] border-white/10 text-neutral-300 hover:border-white/25'
                }`}
              >
                <img
                  src={tpl.image}
                  alt={tpl.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-lg object-cover border border-white/10 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate">{tpl.name}</div>
                  <div className="text-[11px] text-neutral-400 truncate mt-0.5">{tpl.tagline}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 2. Live Brand Inputs: Business Name, Headline, Upload Logo, Accent Colour */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-3">
            <label
              htmlFor="studio-biz-name"
              className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5"
            >
              Your Business Name
            </label>
            <input
              id="studio-biz-name"
              type="text"
              maxLength={36}
              value={businessName}
              onChange={(e) => {
                setBusinessName(e.target.value);
              }}
              placeholder="e.g. Oak & Stone Co."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-white/10 text-xs sm:text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-[#D4F631]"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="studio-headline"
              className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5"
            >
              Your Main Headline
            </label>
            <input
              id="studio-headline"
              type="text"
              maxLength={65}
              value={headline}
              onChange={(e) => {
                setHeadline(e.target.value);
              }}
              placeholder="What do you build or offer?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-white/10 text-xs sm:text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-[#D4F631]"
            />
          </div>

          <div className="md:col-span-3">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              Your Logo
            </span>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
                id="studio-logo-upload"
              />
              <label
                htmlFor="studio-logo-upload"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0A0A0A] border border-white/15 hover:border-[#D4F631] text-xs font-semibold text-neutral-200 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Upload size={14} className="text-[#D4F631]" />
                <span>{uploadedLogoUrl ? 'Change logo' : 'Add your logo'}</span>
              </label>
              {uploadedLogoUrl && (
                <button
                  type="button"
                  onClick={handleClearLogo}
                  aria-label="Remove uploaded logo"
                  className="p-2.5 rounded-xl bg-[#0A0A0A] border border-white/10 text-neutral-400 hover:text-white cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-2 relative" ref={pickerContainerRef}>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              Highlight Colour
            </span>

            <button
              type="button"
              onClick={() => setColorPickerOpen((open) => !open)}
              aria-expanded={colorPickerOpen}
              aria-label="Open full color picker for highlight colour"
              className={`w-full px-3 py-2.5 rounded-xl bg-[#0A0A0A] border text-xs font-mono text-white inline-flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                colorPickerOpen ? 'border-[#D4F631]' : 'border-white/15 hover:border-white/35'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <span
                  className="w-4 h-4 rounded-full border border-white/25 shrink-0"
                  style={{ backgroundColor: accentHex }}
                />
                <span className="truncate">{accentHex}</span>
              </span>
              <ChevronDown
                size={14}
                className={`text-neutral-400 shrink-0 transition-transform ${
                  colorPickerOpen ? 'rotate-180 text-[#D4F631]' : ''
                }`}
              />
            </button>

            {colorPickerOpen && (
              <div
                className="absolute right-0 top-full mt-2 z-50 w-72 sm:w-80 rounded-2xl border border-white/15 bg-[#121212] p-4 shadow-2xl space-y-3.5"
                role="dialog"
                aria-label="Full color picker"
              >
                {/* 2D Saturation / Brightness Spectrum Area */}
                <div
                  ref={satValBoxRef}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateSvFromPointer(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons === 1) updateSvFromPointer(e.clientX, e.clientY);
                  }}
                  className="relative h-36 w-full rounded-xl overflow-hidden cursor-crosshair select-none touch-none border border-white/15"
                  style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
                >
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(to right, #FFFFFF, rgba(255,255,255,0))',
                    }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(to top, #000000, rgba(0,0,0,0))',
                    }}
                  />
                  <div
                    className="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.6)] pointer-events-none"
                    style={{
                      left: `${hsv.s}%`,
                      top: `${100 - hsv.v}%`,
                      backgroundColor: accentHex,
                    }}
                  />
                </div>

                {/* 360-Degree Full Rainbow Hue Bar */}
                <div className="space-y-1">
                  <div
                    ref={hueBarRef}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      updateHueFromPointer(e.clientX);
                    }}
                    onPointerMove={(e) => {
                      if (e.buttons === 1) updateHueFromPointer(e.clientX);
                    }}
                    className="relative h-3.5 w-full rounded-full cursor-ew-resize select-none touch-none border border-white/15"
                    style={{
                      background:
                        'linear-gradient(to right, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)',
                    }}
                  >
                    <div
                      className="absolute top-1/2 w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#121212] shadow pointer-events-none"
                      style={{ left: `${(hsv.h / 360) * 100}%` }}
                    />
                  </div>
                </div>

                {/* 24 Full-Spectrum Quick Swatches */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block">
                    All Spectrum Presets
                  </span>
                  <div className="grid grid-cols-8 gap-1.5">
                    {SPECTRUM_PRESETS.map((hex) => {
                      const active = accentHex.toUpperCase() === hex;
                      return (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => applyHexColor(hex)}
                          aria-label={`Select color ${hex}`}
                          className={`w-full aspect-square rounded-lg border transition-transform cursor-pointer ${
                            active
                              ? 'border-white scale-110 ring-1 ring-white'
                              : 'border-white/15 hover:scale-105'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Hex Input + Native System Color Wheel */}
                <div className="flex items-center gap-2 pt-1 border-t border-white/10">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={hexDraft}
                      maxLength={7}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase();
                        setHexDraft(val);
                        if (/^#[0-9A-F]{6}$/.test(val)) {
                          applyHexColor(val);
                        }
                      }}
                      placeholder="#D4F631"
                      aria-label="Custom hex color code"
                      className="w-full pl-8 pr-2.5 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-[#D4F631]"
                    />
                    <span
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border border-white/25 pointer-events-none"
                      style={{ backgroundColor: accentHex }}
                    />
                  </div>

                  <label
                    className="px-2.5 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 hover:border-[#D4F631] text-xs font-semibold text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    title="Open system color wheel / eyedropper"
                  >
                    <Palette size={13} className="text-[#D4F631]" />
                    <span>Wheel</span>
                    <input
                      type="color"
                      value={accentHex}
                      onChange={(e) => applyHexColor(e.target.value)}
                      className="sr-only"
                      aria-label="System color wheel"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      )}

      {/* Responsive Live Website Canvas (Mobile on mobile, Tablet on tablet, Desktop on desktop — NO fake device boxes) */}
      <div className="rounded-2xl border border-white/15 bg-[#0A0A0A] overflow-hidden shadow-2xl">
        {buildPhase === 'blank' ? (
          <div className="min-h-[380px] sm:min-h-[440px] p-8 sm:p-14 flex flex-col items-center justify-center text-center relative">
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(212,246,49,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,246,49,0.15) 1px, transparent 1px)',
                backgroundSize: '44px 44px',
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-md space-y-4">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4F631]">
                Empty Page Canvas
              </span>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Do you want a website?
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Start with an empty page—click below to pick a template, upload your logo, and watch your website assemble live on your screen.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={startAssembly}
                  className="px-7 py-3.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm inline-flex items-center gap-2 hover:bg-[#c4e622] transition-all cursor-pointer shadow-xl shadow-[#D4F631]/20"
                >
                  <Play size={14} className="fill-current" />
                  <span>Build from scratch</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative p-6 sm:p-10 lg:p-12 space-y-10 transition-all duration-300">
            {/* Architect Grid gently fading out as site finishes */}
            {buildPhase === 'building' && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  opacity: Math.max(0, 0.25 - p * 0.22),
                  backgroundImage:
                    'linear-gradient(to right, rgba(212,246,49,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,246,49,0.18) 1px, transparent 1px)',
                  backgroundSize: '44px 44px',
                }}
                aria-hidden="true"
              />
            )}

            {/* Real Website Navigation Header */}
            <div
              className="relative z-10 flex items-center justify-between gap-4 pb-5 border-b border-white/10 transition-all duration-300"
              style={{
                opacity: navReveal,
                transform: `translateY(${(1 - navReveal) * -10}px)`,
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                {uploadedLogoUrl ? (
                  <img
                    src={uploadedLogoUrl}
                    alt={`${displayName} logo`}
                    className="h-8 sm:h-9 w-auto max-w-[120px] object-contain rounded"
                  />
                ) : (
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0"
                    style={{ backgroundColor: accentHex, color: contrastTextHex }}
                  >
                    {displayName.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="text-sm sm:text-base font-extrabold text-white tracking-tight truncate">
                  {displayName}
                </span>
              </div>

              <div className="hidden md:flex items-center gap-7 text-xs font-medium text-neutral-300">
                <span>Services</span>
                <span>Projects</span>
                <span>About</span>
                <span>Contact</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onStartProject({
                    templateName: activeTemplate.name,
                    businessName: displayName,
                    headline: displayHeadline,
                  })
                }
                className="px-4 py-2 rounded-full text-xs font-bold transition-transform hover:scale-[1.02] cursor-pointer whitespace-nowrap shrink-0"
                style={{ backgroundColor: accentHex, color: contrastTextHex }}
              >
                {activeTemplate.defaultCta}
              </button>
            </div>

            {/* Real Responsive Split Hero (Stacks on mobile, 2 columns on tablet/desktop naturally) */}
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div
                  className="text-xs font-mono uppercase tracking-[0.18em]"
                  style={{ color: accentHex, opacity: navReveal }}
                >
                  {activeTemplate.name}
                </div>

                <h3 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-white tracking-tight leading-[1.1] min-h-[2.3em]">
                  {buildPhase === 'building'
                    ? displayHeadline.slice(0, headlineChars)
                    : displayHeadline}
                  {buildPhase === 'building' && headlineChars < displayHeadline.length && (
                    <span
                      className="inline-block w-0.5 h-8 ml-1 align-middle animate-pulse"
                      style={{ backgroundColor: accentHex }}
                    />
                  )}
                </h3>

                <p
                  className="text-sm sm:text-base text-neutral-300 leading-relaxed transition-all duration-300"
                  style={{
                    opacity: copyReveal,
                    transform: `translateY(${(1 - copyReveal) * 8}px)`,
                  }}
                >
                  {activeTemplate.defaultSubcopy}
                </p>

                <div
                  className="flex flex-wrap items-center gap-3 pt-1 transition-all duration-300"
                  style={{
                    opacity: copyReveal,
                    transform: `translateY(${(1 - copyReveal) * 8}px)`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onStartProject({
                        templateName: activeTemplate.name,
                        businessName: displayName,
                        headline: displayHeadline,
                      })
                    }
                    className="px-6 py-3 rounded-full font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer transition-transform hover:scale-[1.02]"
                    style={{ backgroundColor: accentHex, color: contrastTextHex }}
                  >
                    <span>{activeTemplate.defaultCta}</span>
                    <ArrowRight size={15} className="stroke-[2.5]" />
                  </button>

                  <span className="px-5 py-3 rounded-full text-xs sm:text-sm border border-white/15 text-neutral-200">
                    View recent work
                  </span>
                </div>
              </div>

              {/* Clean Photography Frame */}
              <div className="lg:col-span-6">
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#121212]">
                  <img
                    src={activeTemplate.image}
                    alt={`${displayName} preview photography`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    style={{
                      clipPath: `inset(0 ${Math.round((1 - photoWipe) * 100)}% 0 0)`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Responsive Value / Capability Strip */}
            <div
              className="relative z-10 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 transition-all duration-300"
              style={{
                opacity: footerStripReveal,
                transform: `translateY(${(1 - footerStripReveal) * 10}px)`,
              }}
            >
              {activeTemplate.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#111111] border border-white/10 space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Check size={13} style={{ color: accentHex }} />
                    <span>{feat.title}</span>
                  </div>
                  <p className="text-xs text-neutral-400">{feat.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Studio Action Strip (appears once built) */}
        {buildPhase !== 'blank' && (
          <div className="px-6 py-4 bg-[#111111] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-neutral-300">
              <Sparkles size={14} className="text-[#D4F631] shrink-0" />
              <span>
                Interactive concept preview · Resize your window or view on mobile to see how it adapts automatically
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                onStartProject({
                  templateName: activeTemplate.name,
                  businessName: displayName,
                  headline: displayHeadline,
                })
              }
              className="px-5 py-2.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-xs tracking-wide hover:bg-[#c4e622] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Build this for my business</span>
              <ArrowRight size={14} className="stroke-[2.5]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
