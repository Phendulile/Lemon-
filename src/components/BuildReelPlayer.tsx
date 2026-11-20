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
  Palette,
  ChevronDown,
  Image as ImageIcon,
  Type,
  LayoutGrid,
  SlidersHorizontal,
  Undo2,
  Redo2,
  Move,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowLeft,
  Eye,
  Lock,
} from 'lucide-react';
import timberKitchenImg from '../assets/images/nordic_timber_kitchen_1794989976827.jpg';
import coastalHouseImg from '../assets/images/coastal_timber_studio_1794989977015.jpg';
import coastalHorizonImg from '../assets/images/hero_coastal_twilight_1794211507956.jpg';
import aethelGeoImg from '../assets/images/work_aethel_geo_1794559737895.jpg';
import kronaArchImg from '../assets/images/work_krona_arch_1794559737910.jpg';
import vanguardWebImg from '../assets/images/work_vanguard_web_1794559737325.jpg';

export interface CustomSiteDraft {
  templateName: string;
  businessName: string;
  headline: string;
  accentHex?: string;
  surfaceTheme?: 'dark' | 'light' | 'slate';
  hasBackgroundImage?: boolean;
}

interface BuildReelPlayerProps {
  launchKey?: number;
  onStartProject: (draft: CustomSiteDraft) => void;
}

interface FeatureItem {
  title: string;
  detail: string;
}

interface SiteTemplate {
  id: 'timber' | 'studio' | 'service';
  name: string;
  tagline: string;
  defaultBusiness: string;
  defaultHeadline: string;
  defaultSubcopy: string;
  defaultCta: string;
  defaultSecondaryCta: string;
  image: string;
  defaultBackground: string;
  features: [FeatureItem, FeatureItem, FeatureItem];
}

interface BlockOffset {
  x: number;
  y: number;
}

interface EditorState {
  templateId: SiteTemplate['id'];
  surfaceTheme: 'dark' | 'light' | 'slate';
  accentHex: string;
  businessName: string;
  kicker: string;
  headline: string;
  subcopy: string;
  primaryCta: string;
  secondaryCta: string;
  navItems: [string, string, string, string];
  features: [FeatureItem, FeatureItem, FeatureItem];
  heroImageUrl: string;
  backgroundImageUrl: string | null;
  backgroundOverlay: number; // 0.25 .. 0.9
  backgroundBlur: number; // 0 .. 10 px
  showSidePhoto: boolean;
  heroPhotoSide: 'right' | 'left';
  featuresPosition: 'bottom' | 'top';
  blockOffsets: Record<string, BlockOffset>;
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
    defaultSecondaryCta: 'View recent work',
    image: timberKitchenImg,
    defaultBackground: timberKitchenImg,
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
    defaultSecondaryCta: 'Explore portfolio',
    image: coastalHouseImg,
    defaultBackground: kronaArchImg,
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
    defaultSecondaryCta: 'How we help',
    image: vanguardWebImg,
    defaultBackground: coastalHorizonImg,
    features: [
      { title: 'Simple Service Pages', detail: 'Clients understand what you offer fast' },
      { title: 'Local & AI Visibility', detail: 'Structured so search engines find you' },
      { title: 'Direct Contact Flow', detail: 'Works seamlessly on mobile' },
    ],
  },
];

const CURATED_BACKGROUNDS = [
  { id: 'coastal', label: 'Coastal Horizon', url: coastalHorizonImg },
  { id: 'kitchen', label: 'Oak Kitchen', url: timberKitchenImg },
  { id: 'studio', label: 'Timber Studio', url: coastalHouseImg },
  { id: 'krona', label: 'Architecture', url: kronaArchImg },
  { id: 'aethel', label: 'Warm Editorial', url: aethelGeoImg },
  { id: 'vanguard', label: 'Modern Workspace', url: vanguardWebImg },
] as const;

const SPECTRUM_PRESETS = [
  '#D4F631', '#EAB308', '#F59E0B', '#F97316', '#EF4444', '#DC2626',
  '#F43F5E', '#EC4899', '#D946EF', '#A855F7', '#7C3AED', '#6366F1',
  '#3B82F6', '#0EA5E9', '#06B6D4', '#14B8A6', '#10B981', '#22C55E',
  '#FFFFFF', '#E5E7EB', '#9CA3AF', '#D6B98C', '#1E3A8A', '#0F766E',
] as const;

function createStateFromTemplate(tpl: SiteTemplate): EditorState {
  return {
    templateId: tpl.id,
    surfaceTheme: 'dark',
    accentHex: SPECTRUM_PRESETS[0],
    businessName: tpl.defaultBusiness,
    kicker: tpl.name,
    headline: tpl.defaultHeadline,
    subcopy: tpl.defaultSubcopy,
    primaryCta: tpl.defaultCta,
    secondaryCta: tpl.defaultSecondaryCta,
    navItems: ['Services', 'Projects', 'About', 'Contact'],
    features: [
      { ...tpl.features[0] },
      { ...tpl.features[1] },
      { ...tpl.features[2] },
    ],
    heroImageUrl: tpl.image,
    backgroundImageUrl: null,
    backgroundOverlay: 0.68,
    backgroundBlur: 0,
    showSidePhoto: true,
    heroPhotoSide: 'right',
    featuresPosition: 'bottom',
    blockOffsets: {},
  };
}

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

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
}

async function extractColorsFromLogoFile(file: File, imageUrl: string): Promise<string[]> {
  // 1. Sample rendered pixels on an offscreen 64x64 canvas (works for PNG, JPG, WebP, SVG)
  const canvasColors = await new Promise<string[]>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve([]);
          return;
        }
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        type Bucket = { score: number; sumR: number; sumG: number; sumB: number; count: number; isNeutral: boolean };
        const buckets = new Map<string, Bucket>();

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 96) continue;

          // Ignore near-pure white & near-pure black canvas backgrounds when chromatic hues exist
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const delta = max - min;
          const saturation = max === 0 ? 0 : delta / max;
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          const isExtremeBg = (r > 242 && g > 242 && b > 242) || (r < 18 && g < 18 && b < 18);
          if (isExtremeBg) continue;

          const qR = Math.round(r / 24) * 24;
          const qG = Math.round(g / 24) * 24;
          const qB = Math.round(b / 24) * 24;
          const key = `${qR},${qG},${qB}`;

          const isNeutral = saturation < 0.16;
          // Strongly favor vibrant, medium-to-bright brand colors
          const brightnessBoost = luma > 45 && luma < 235 ? 1.35 : 0.75;
          const weight = (isNeutral ? 0.35 : 1 + saturation * 5) * brightnessBoost;

          const prev = buckets.get(key);
          if (prev) {
            prev.score += weight;
            prev.sumR += r;
            prev.sumG += g;
            prev.sumB += b;
            prev.count += 1;
          } else {
            buckets.set(key, { score: weight, sumR: r, sumG: g, sumB: b, count: 1, isNeutral });
          }
        }

        const chromatic = Array.from(buckets.values())
          .filter((b) => !b.isNeutral)
          .sort((a, b) => b.score - a.score);
        const neutral = Array.from(buckets.values())
          .filter((b) => b.isNeutral)
          .sort((a, b) => b.score - a.score);

        const ranked = chromatic.length > 0 ? [...chromatic, ...neutral] : neutral;
        const distinct: string[] = [];
        for (const bucket of ranked) {
          const avgR = bucket.sumR / bucket.count;
          const avgG = bucket.sumG / bucket.count;
          const avgB = bucket.sumB / bucket.count;
          const hex = rgbToHex(avgR, avgG, avgB);
          if (!distinct.includes(hex)) {
            distinct.push(hex);
          }
          if (distinct.length >= 4) break;
        }
        resolve(distinct);
      } catch {
        resolve([]);
      }
    };
    img.onerror = () => resolve([]);
    img.src = imageUrl;
  });

  if (canvasColors.length > 0) return canvasColors;

  // 2. Fallback for SVG files if canvas rasterization didn't yield pixels
  if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
    try {
      const svgText = await file.text();
      const matches = svgText.match(/#[0-9a-fA-F]{6}\b/g) || [];
      const unique = Array.from(new Set(matches.map((h) => h.toUpperCase()))).filter(
        (h) => h !== '#FFFFFF' && h !== '#000000'
      );
      if (unique.length > 0) return unique.slice(0, 4);
    } catch {
      // Ignore SVG text read failures
    }
  }

  return [];
}

type InspectorTab = 'content' | 'background' | 'style' | 'blocks';
type DropZoneId = 'logo' | 'background' | 'hero' | 'canvas-bg';

export const BuildReelPlayer: React.FC<BuildReelPlayerProps> = ({
  launchKey = 0,
  onStartProject,
}) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [editor, setEditor] = useState<EditorState>(() => createStateFromTemplate(TEMPLATES[0]));
  const [historyPast, setHistoryPast] = useState<EditorState[]>([]);
  const [historyFuture, setHistoryFuture] = useState<EditorState[]>([]);

  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('content');
  const [activeCanvasBlock, setActiveCanvasBlock] = useState<string | null>(null);
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState<boolean>(true);
  const [dragOverZone, setDragOverZone] = useState<DropZoneId | null>(null);
  const [draggingBlockId, setDraggingBlockId] = useState<string | null>(null);

  const [hexDraft, setHexDraft] = useState<string>(SPECTRUM_PRESETS[0]);
  const [hsv, setHsv] = useState<{ h: number; s: number; v: number }>(() =>
    hexToHsv(SPECTRUM_PRESETS[0])
  );
  const [colorPickerOpen, setColorPickerOpen] = useState(false);

  const [uploadedLogoUrl, setUploadedLogoUrl] = useState<string | null>(null);
  const [logoPalette, setLogoPalette] = useState<string[]>([]);
  const [uploadedBgUrl, setUploadedBgUrl] = useState<string | null>(null);
  const [uploadedHeroUrl, setUploadedHeroUrl] = useState<string | null>(null);

  const [buildPhase, setBuildPhase] = useState<'blank' | 'building' | 'ready'>('blank');
  const [buildProgress, setBuildProgress] = useState<number>(0);
  const [previewPopupOpen, setPreviewPopupOpen] = useState<boolean>(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const heroFileInputRef = useRef<HTMLInputElement>(null);
  const pickerContainerRef = useRef<HTMLDivElement>(null);
  const satValBoxRef = useRef<HTMLDivElement>(null);
  const hueBarRef = useRef<HTMLDivElement>(null);

  const bizInputRef = useRef<HTMLInputElement>(null);
  const kickerInputRef = useRef<HTMLInputElement>(null);
  const headlineInputRef = useRef<HTMLTextAreaElement>(null);
  const subcopyInputRef = useRef<HTMLTextAreaElement>(null);
  const ctaInputRef = useRef<HTMLInputElement>(null);
  const secCtaInputRef = useRef<HTMLInputElement>(null);

  const commitEditor = (updater: (prev: EditorState) => EditorState, recordHistory = true) => {
    setEditor((prev) => {
      const next = updater(prev);
      if (recordHistory) {
        setHistoryPast((h) => [...h.slice(-24), prev]);
        setHistoryFuture([]);
      }
      return next;
    });
  };

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryPast((h) => h.slice(0, -1));
    setHistoryFuture((f) => [editor, ...f.slice(0, 24)]);
    setEditor(previous);
    setHexDraft(previous.accentHex);
    setHsv(hexToHsv(previous.accentHex));
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryFuture((f) => f.slice(1));
    setHistoryPast((h) => [...h.slice(-24), editor]);
    setEditor(next);
    setHexDraft(next.accentHex);
    setHsv(hexToHsv(next.accentHex));
  };

  const applyHexColor = (rawHex: string, syncHsv = true) => {
    const formatted = rawHex.startsWith('#') ? rawHex.toUpperCase() : `#${rawHex.toUpperCase()}`;
    commitEditor((prev) => ({ ...prev, accentHex: formatted }));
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

  useEffect(() => {
    if (!previewPopupOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewPopupOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewPopupOpen]);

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
    commitEditor((prev) => ({ ...prev, accentHex: nextHex }), false);
    setHexDraft(nextHex);
  };

  const updateHueFromPointer = (clientX: number) => {
    const rect = hueBarRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const h = Math.max(0, Math.min(359, Math.round(((clientX - rect.left) / rect.width) * 360)));
    const nextHsv = { h, s: hsv.s, v: hsv.v };
    setHsv(nextHsv);
    const nextHex = hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v);
    commitEditor((prev) => ({ ...prev, accentHex: nextHex }), false);
    setHexDraft(nextHex);
  };

  const activeTemplate =
    TEMPLATES.find((t) => t.id === editor.templateId) || TEMPLATES[0];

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

  useEffect(() => {
    if (buildPhase !== 'building' || prefersReducedMotion) return;
    let rafId = 0;
    const durationMs = 1000;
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

  useEffect(() => {
    return () => {
      if (uploadedLogoUrl) URL.revokeObjectURL(uploadedLogoUrl);
      if (uploadedBgUrl) URL.revokeObjectURL(uploadedBgUrl);
      if (uploadedHeroUrl) URL.revokeObjectURL(uploadedHeroUrl);
    };
  }, [uploadedLogoUrl, uploadedBgUrl, uploadedHeroUrl]);

  const handleSelectTemplate = (tpl: SiteTemplate) => {
    commitEditor((prev) => ({
      ...createStateFromTemplate(tpl),
      surfaceTheme: prev.surfaceTheme,
      accentHex: prev.accentHex,
      backgroundImageUrl: prev.backgroundImageUrl,
      backgroundOverlay: prev.backgroundOverlay,
      backgroundBlur: prev.backgroundBlur,
    }));
    if (buildPhase === 'blank') startAssembly();
  };

  const handleResetAll = () => {
    const fresh = createStateFromTemplate(activeTemplate);
    commitEditor(() => fresh);
    setHexDraft(fresh.accentHex);
    setHsv(hexToHsv(fresh.accentHex));
    handleClearLogo();
    setActiveCanvasBlock(null);
  };

  const isValidImageFile = (file: File) =>
    file.type.startsWith('image/') || /\.(png|jpe?g|svg|webp|gif)$/i.test(file.name);

  const applyUploadedFile = async (
    file: File | undefined,
    target: 'logo' | 'background' | 'hero'
  ) => {
    if (!file || !isValidImageFile(file)) return;
    const nextUrl = URL.createObjectURL(file);

    if (target === 'logo') {
      if (uploadedLogoUrl) URL.revokeObjectURL(uploadedLogoUrl);
      setUploadedLogoUrl(nextUrl);
      if (buildPhase === 'blank') startAssembly();

      // Automatically extract dominant brand color(s) from the uploaded logo & apply by default
      const extracted = await extractColorsFromLogoFile(file, nextUrl);
      if (extracted.length > 0) {
        setLogoPalette(extracted);
        applyHexColor(extracted[0], true);
      } else {
        setLogoPalette([]);
      }
      return;
    }

    if (target === 'background') {
      if (uploadedBgUrl) URL.revokeObjectURL(uploadedBgUrl);
      setUploadedBgUrl(nextUrl);
      commitEditor((prev) => ({ ...prev, backgroundImageUrl: nextUrl }));
    } else {
      if (uploadedHeroUrl) URL.revokeObjectURL(uploadedHeroUrl);
      setUploadedHeroUrl(nextUrl);
      commitEditor((prev) => ({ ...prev, heroImageUrl: nextUrl, showSidePhoto: true }));
    }

    if (buildPhase === 'blank') startAssembly();
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    void applyUploadedFile(e.target.files?.[0], 'logo');
  };

  const handleClearLogo = () => {
    if (uploadedLogoUrl) URL.revokeObjectURL(uploadedLogoUrl);
    setUploadedLogoUrl(null);
    setLogoPalette([]);
    if (logoInputRef.current) logoInputRef.current.value = '';
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    void applyUploadedFile(e.target.files?.[0], 'background');
  };

  const handleHeroUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    void applyUploadedFile(e.target.files?.[0], 'hero');
  };

  const handleDropZoneDragOver = (e: React.DragEvent, zone: DropZoneId) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (dragOverZone !== zone) {
      setDragOverZone(zone);
    }
  };

  const handleDropZoneDragLeave = (e: React.DragEvent, zone: DropZoneId) => {
    e.preventDefault();
    e.stopPropagation();
    const related = e.relatedTarget as Node | null;
    if (related && e.currentTarget.contains(related)) return;
    if (dragOverZone === zone) {
      setDragOverZone(null);
    }
  };

  const handleDropZoneDrop = (
    e: React.DragEvent,
    target: 'logo' | 'background' | 'hero'
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverZone(null);
    const file = e.dataTransfer?.files?.[0];
    void applyUploadedFile(file, target);
  };

  // Drag-to-move any canvas element freely & cleanly via its Move handle
  const startBlockDrag = (blockId: string, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const origin = editor.blockOffsets[blockId] || { x: 0, y: 0 };

    // Push clean history snapshot before shifting begins
    setHistoryPast((h) => [...h.slice(-24), editor]);
    setHistoryFuture([]);
    setDraggingBlockId(blockId);
    setActiveCanvasBlock(blockId);

    const clamp = (val: number, min: number, max: number) =>
      Math.max(min, Math.min(max, val));

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      const nextX = clamp(Math.round(origin.x + dx), -260, 260);
      const nextY = clamp(Math.round(origin.y + dy), -180, 180);

      setEditor((prev) => ({
        ...prev,
        blockOffsets: {
          ...prev.blockOffsets,
          [blockId]: { x: nextX, y: nextY },
        },
      }));
    };

    const onPointerUp = () => {
      setDraggingBlockId(null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const resetBlockOffset = (blockId: string) => {
    commitEditor((prev) => {
      const next = { ...prev.blockOffsets };
      delete next[blockId];
      return { ...prev, blockOffsets: next };
    });
  };

  const resetAllOffsets = () => {
    commitEditor((prev) => ({
      ...prev,
      blockOffsets: {},
      heroPhotoSide: 'right',
      featuresPosition: 'bottom',
    }));
  };

  const moveFeatureCard = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= 3) return;
    commitEditor((prev) => {
      const next = [...prev.features] as [FeatureItem, FeatureItem, FeatureItem];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, features: next };
    });
  };

  const moveNavItem = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= 4) return;
    commitEditor((prev) => {
      const next = [...prev.navItems] as [string, string, string, string];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, navItems: next };
    });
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
    }, 80);
  };

  // Focus sidebar field cleanly when user clicks a block on the canvas
  const focusInspectorFor = (
    tab: InspectorTab,
    blockKey: string,
    inputRef?: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>
  ) => {
    setInspectorTab(tab);
    setActiveCanvasBlock(blockKey);
    setSidebarOpenMobile(true);
    if (inputRef?.current) {
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  };

  const contrastTextHex = getContrastTextColor(editor.accentHex);
  const displayName = editor.businessName.trim() || activeTemplate.defaultBusiness;
  const displayHeadline = editor.headline.trim() || activeTemplate.defaultHeadline;

  // Theme tokens for live canvas preview
  const isLightTheme = editor.surfaceTheme === 'light';
  const canvasBgClass =
    editor.surfaceTheme === 'light'
      ? 'bg-[#F8F8F6] text-[#111111]'
      : editor.surfaceTheme === 'slate'
        ? 'bg-[#0F172A] text-white'
        : 'bg-[#0A0A0A] text-white';

  const hasBgPhoto = Boolean(editor.backgroundImageUrl);
  // Over a background picture, use dark-toned text contrast for dark/slate scrims and light scrims in light mode
  const useLightTextOnCanvas = hasBgPhoto ? !isLightTheme : !isLightTheme;

  const p = buildPhase === 'ready' ? 1 : buildPhase === 'blank' ? 0 : buildProgress;
  const navReveal = Math.min(1, p / 0.28);
  const headlineChars = Math.round(
    Math.max(0, Math.min(1, (p - 0.16) / 0.36)) * displayHeadline.length
  );
  const copyReveal = Math.max(0, Math.min(1, (p - 0.42) / 0.24));
  const photoWipe = Math.max(0, Math.min(1, (p - 0.48) / 0.34));
  const footerStripReveal = Math.max(0, Math.min(1, (p - 0.7) / 0.28));

  const hasShiftedBlocks =
    Object.values(editor.blockOffsets).some((o) => o.x !== 0 || o.y !== 0) ||
    editor.heroPhotoSide !== 'right' ||
    editor.featuresPosition !== 'bottom';

  const getBlockStyle = (
    blockId: string,
    extra?: React.CSSProperties
  ): React.CSSProperties => {
    const offset = editor.blockOffsets[blockId];
    const isDragging = draggingBlockId === blockId;
    const shiftTransform =
      offset && (offset.x !== 0 || offset.y !== 0)
        ? `translate3d(${offset.x}px, ${offset.y}px, 0)`
        : undefined;
    return {
      ...extra,
      transform:
        shiftTransform && extra?.transform
          ? `${shiftTransform} ${extra.transform}`
          : shiftTransform ?? extra?.transform,
      zIndex: isDragging
        ? 40
        : offset && (offset.x !== 0 || offset.y !== 0)
          ? 20
          : extra?.zIndex,
    };
  };

  const renderMoveHandle = (blockId: string, label: string) => {
    const offset = editor.blockOffsets[blockId];
    const isDragging = draggingBlockId === blockId;
    const moved = Boolean(offset && (offset.x !== 0 || offset.y !== 0));
    return (
      <button
        type="button"
        onPointerDown={(e) => startBlockDrag(blockId, e)}
        onDoubleClick={(e) => {
          e.stopPropagation();
          resetBlockOffset(blockId);
        }}
        title={`Drag to move ${label} · Double-click to snap back`}
        aria-label={`Move ${label}`}
        data-move-handle={blockId}
        className={`touch-none cursor-grab active:cursor-grabbing inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#101010]/95 border text-[10px] font-mono shadow-md transition-opacity select-none ${
          isDragging || moved
            ? 'opacity-100 border-[#D4F631] text-[#D4F631]'
            : 'opacity-0 group-hover/move:opacity-100 group-focus-within/move:opacity-100 border-white/25 text-white hover:border-[#D4F631]'
        }`}
      >
        <Move size={10} />
        {isDragging && offset ? (
          <span>{`${offset.x >= 0 ? '+' : ''}${offset.x}, ${offset.y >= 0 ? '+' : ''}${offset.y}`}</span>
        ) : moved && offset ? (
          <span>Moved</span>
        ) : null}
      </button>
    );
  };

  return (
    <div className="space-y-4">
      {/* Clean WordPress-Style Editor Toolbar */}
      <div className="rounded-xl border border-white/10 bg-[#101010] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setSidebarOpenMobile((o) => !o)}
            className="lg:hidden px-3 py-1.5 rounded-lg bg-[#1A1A1A] border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal size={13} className="text-[#D4F631]" />
            <span>{sidebarOpenMobile ? 'Hide editor' : 'Show editor'}</span>
          </button>

          {/* Undo / Redo */}
          <div className="inline-flex items-center rounded-lg border border-white/10 bg-[#0A0A0A] p-0.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyPast.length === 0}
              title="Undo last edit"
              aria-label="Undo last edit"
              className="p-1.5 rounded-md text-neutral-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyFuture.length === 0}
              title="Redo edit"
              aria-label="Redo edit"
              className="p-1.5 rounded-md text-neutral-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <Redo2 size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleReplayFromBlank}
            className="px-3 py-1.5 rounded-lg bg-[#0A0A0A] hover:bg-neutral-900 border border-white/10 text-xs font-semibold text-neutral-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw size={13} className="text-[#D4F631]" />
            <span>Replay build</span>
          </button>

          <button
            type="button"
            onClick={handleResetAll}
            className="px-3 py-1.5 rounded-lg bg-[#0A0A0A] hover:bg-neutral-900 border border-white/10 text-xs font-semibold text-neutral-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Reset
          </button>

          <button
            type="button"
            onClick={() => setInspectorTab('background')}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              inspectorTab === 'background'
                ? 'bg-[#D4F631]/12 border-[#D4F631] text-[#D4F631]'
                : 'bg-[#0A0A0A] hover:bg-neutral-900 border-white/10 text-neutral-200'
            }`}
          >
            <ImageIcon size={13} className="text-[#D4F631]" />
            <span>
              {editor.backgroundImageUrl ? 'Change background photo' : 'Background photo'}
            </span>
          </button>

          {editor.showSidePhoto && (
            <button
              type="button"
              onClick={() =>
                commitEditor((prev) => ({
                  ...prev,
                  heroPhotoSide: prev.heroPhotoSide === 'right' ? 'left' : 'right',
                }))
              }
              className="px-3 py-1.5 rounded-lg bg-[#0A0A0A] hover:bg-neutral-900 border border-white/10 text-xs font-semibold text-neutral-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              title="Swap text and photo columns"
            >
              <ArrowLeftRight size={13} className="text-[#D4F631]" />
              <span>Swap sides</span>
            </button>
          )}

          {hasShiftedBlocks && (
            <button
              type="button"
              onClick={resetAllOffsets}
              className="px-3 py-1.5 rounded-lg bg-[#D4F631]/10 hover:bg-[#D4F631]/20 border border-[#D4F631]/50 text-xs font-semibold text-[#D4F631] transition-colors cursor-pointer whitespace-nowrap"
            >
              Reset layout
            </button>
          )}
        </div>

        {/* Right Action Controls: Done Popup Preview + Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPreviewPopupOpen(true)}
            className="px-4 py-2 rounded-full bg-[#181818] hover:bg-[#222222] border border-[#D4F631]/60 text-xs font-extrabold text-[#D4F631] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            title="Finish editing and view your website in a clean popup page"
          >
            <Eye size={14} />
            <span>Done · Preview site</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onStartProject({
                templateName: activeTemplate.name,
                businessName: displayName,
                headline: displayHeadline,
                accentHex: editor.accentHex,
                surfaceTheme: editor.surfaceTheme,
                hasBackgroundImage: Boolean(editor.backgroundImageUrl),
              })
            }
            className="px-4 py-2 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-xs tracking-wide hover:bg-[#c4e622] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Build this for my business</span>
            <ArrowRight size={14} className="stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Main WordPress-Style Workspace: Customizer Sidebar Left + Live Clickable Canvas Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT WORDPRESS-STYLE CUSTOMIZER PANEL */}
        <aside
          className={`lg:col-span-4 xl:col-span-4 rounded-xl border border-white/10 bg-[#101010] overflow-visible ${
            sidebarOpenMobile ? 'block' : 'hidden lg:block'
          }`}
          aria-label="Website customizer panel"
        >
          {/* Inspector Navigation Tabs */}
          <div className="grid grid-cols-4 border-b border-white/10 bg-[#0C0C0C] rounded-t-xl overflow-hidden">
            {(
              [
                { id: 'content', label: 'Brand & Text', Icon: Type },
                { id: 'background', label: 'Photos', Icon: ImageIcon },
                { id: 'style', label: 'Colour', Icon: Palette },
                { id: 'blocks', label: 'Blocks', Icon: LayoutGrid },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = inspectorTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setInspectorTab(id)}
                  className={`py-3 px-1.5 text-[11px] sm:text-xs font-semibold flex flex-col items-center justify-center gap-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#D4F631] text-[#D4F631] bg-[#141414]'
                      : 'border-transparent text-neutral-400 hover:text-white'
                  }`}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-5 space-y-5">
            {/* TAB 1: CONTENT & TEMPLATES */}
            {inspectorTab === 'content' && (
              <div className="space-y-4">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-2">
                    Starter Layout
                  </span>
                  <div className="space-y-2">
                    {TEMPLATES.map((tpl) => {
                      const selected = tpl.id === editor.templateId;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleSelectTemplate(tpl)}
                          className={`w-full p-2.5 rounded-lg border text-left transition-all cursor-pointer flex items-center gap-3 ${
                            selected
                              ? 'bg-[#D4F631]/10 border-[#D4F631] text-white'
                              : 'bg-[#0A0A0A] border-white/10 text-neutral-300 hover:border-white/25'
                          }`}
                        >
                          <img
                            src={tpl.image}
                            alt={tpl.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-md object-cover border border-white/10 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{tpl.name}</div>
                            <div className="text-[11px] text-neutral-400 truncate">{tpl.tagline}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Business Name + Immediate Drag-and-Drop Logo Upload */}
                <div>
                  <label
                    htmlFor="studio-biz-name"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5"
                  >
                    Business / Site Title
                  </label>
                  <input
                    ref={bizInputRef}
                    id="studio-biz-name"
                    type="text"
                    maxLength={40}
                    value={editor.businessName}
                    onFocus={() => setActiveCanvasBlock('brand')}
                    onChange={(e) => {
                      const val = e.target.value;
                      commitEditor((pState) => ({ ...pState, businessName: val }));
                    }}
                    placeholder="e.g. Nordic Timber Studio"
                    className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs sm:text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-[#D4F631]"
                  />
                </div>

                {/* Drag & Drop Brand Logo Zone */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      Your Brand Logo
                    </span>
                    {uploadedLogoUrl && (
                      <button
                        type="button"
                        onClick={handleClearLogo}
                        className="text-[11px] font-mono text-neutral-400 hover:text-[#D4F631] cursor-pointer"
                      >
                        Remove logo
                      </button>
                    )}
                  </div>

                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    onChange={handleLogoUpload}
                    className="hidden"
                    id="studio-logo-upload"
                  />

                  <label
                    htmlFor="studio-logo-upload"
                    onDragOver={(e) => handleDropZoneDragOver(e, 'logo')}
                    onDragLeave={(e) => handleDropZoneDragLeave(e, 'logo')}
                    onDrop={(e) => handleDropZoneDrop(e, 'logo')}
                    className={`group flex items-center gap-3 p-3 rounded-xl border border-dashed transition-all cursor-pointer ${
                      dragOverZone === 'logo'
                        ? 'border-[#D4F631] bg-[#D4F631]/15 ring-1 ring-[#D4F631]'
                        : 'border-white/20 bg-[#0A0A0A] hover:border-[#D4F631]/70 hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-lg border border-white/10 bg-[#141414] flex items-center justify-center shrink-0 overflow-hidden">
                      {uploadedLogoUrl ? (
                        <img
                          src={uploadedLogoUrl}
                          alt="Uploaded brand logo preview"
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <Upload
                          size={16}
                          className={
                            dragOverZone === 'logo'
                              ? 'text-[#D4F631]'
                              : 'text-neutral-400 group-hover:text-[#D4F631]'
                          }
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-white truncate">
                        {dragOverZone === 'logo'
                          ? 'Drop logo image here'
                          : uploadedLogoUrl
                            ? 'Logo uploaded · Drop to replace'
                            : 'Drag & drop logo, or click'}
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        PNG, JPG, SVG or WebP · Auto-matches colour
                      </div>
                    </div>
                  </label>

                  {logoPalette.length > 0 && (
                    <div className="mt-2.5 flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#0A0A0A] border border-white/10">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-300">
                        <Sparkles size={12} className="text-[#D4F631]" />
                        <span>Logo colours applied</span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        {logoPalette.map((hex) => {
                          const active = editor.accentHex.toUpperCase() === hex;
                          return (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => applyHexColor(hex)}
                              title={`Apply extracted logo colour ${hex}`}
                              aria-label={`Apply extracted logo colour ${hex}`}
                              className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                                active
                                  ? 'border-white scale-110 ring-1 ring-white'
                                  : 'border-white/25 hover:scale-105'
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="studio-kicker"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5"
                  >
                    Eyebrow / Category Label
                  </label>
                  <input
                    ref={kickerInputRef}
                    id="studio-kicker"
                    type="text"
                    maxLength={36}
                    value={editor.kicker}
                    onFocus={() => setActiveCanvasBlock('kicker')}
                    onChange={(e) => {
                      const val = e.target.value;
                      commitEditor((pState) => ({ ...pState, kicker: val }));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4F631]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="studio-headline"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5"
                  >
                    Main Headline
                  </label>
                  <textarea
                    ref={headlineInputRef}
                    id="studio-headline"
                    rows={2}
                    maxLength={85}
                    value={editor.headline}
                    onFocus={() => setActiveCanvasBlock('headline')}
                    onChange={(e) => {
                      const val = e.target.value;
                      commitEditor((pState) => ({ ...pState, headline: val }));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4F631] resize-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="studio-subcopy"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5"
                  >
                    Supporting Paragraph
                  </label>
                  <textarea
                    ref={subcopyInputRef}
                    id="studio-subcopy"
                    rows={3}
                    maxLength={170}
                    value={editor.subcopy}
                    onFocus={() => setActiveCanvasBlock('subcopy')}
                    onChange={(e) => {
                      const val = e.target.value;
                      commitEditor((pState) => ({ ...pState, subcopy: val }));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs text-white focus:outline-none focus:border-[#D4F631] resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="studio-primary-cta"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5"
                    >
                      Primary Button
                    </label>
                    <input
                      ref={ctaInputRef}
                      id="studio-primary-cta"
                      type="text"
                      maxLength={28}
                      value={editor.primaryCta}
                      onFocus={() => setActiveCanvasBlock('cta')}
                      onChange={(e) => {
                        const val = e.target.value;
                        commitEditor((pState) => ({ ...pState, primaryCta: val }));
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs text-white focus:outline-none focus:border-[#D4F631]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="studio-secondary-cta"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-1.5"
                    >
                      Second Button
                    </label>
                    <input
                      ref={secCtaInputRef}
                      id="studio-secondary-cta"
                      type="text"
                      maxLength={28}
                      value={editor.secondaryCta}
                      onFocus={() => setActiveCanvasBlock('sec-cta')}
                      onChange={(e) => {
                        const val = e.target.value;
                        commitEditor((pState) => ({ ...pState, secondaryCta: val }));
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs text-white focus:outline-none focus:border-[#D4F631]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: BACKGROUND PICTURE & SHOWCASE MEDIA */}
            {inspectorTab === 'background' && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      Page Background Picture
                    </span>
                    {editor.backgroundImageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          commitEditor((pState) => ({ ...pState, backgroundImageUrl: null }))
                        }
                        className="text-[11px] font-mono text-neutral-400 hover:text-[#D4F631] cursor-pointer"
                      >
                        Clear photo
                      </button>
                    )}
                  </div>

                  {/* Drag & Drop Custom Background Picture */}
                  <input
                    ref={bgFileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleBgUpload}
                    className="hidden"
                    id="studio-bg-upload"
                  />
                  <label
                    htmlFor="studio-bg-upload"
                    onDragOver={(e) => handleDropZoneDragOver(e, 'background')}
                    onDragLeave={(e) => handleDropZoneDragLeave(e, 'background')}
                    onDrop={(e) => handleDropZoneDrop(e, 'background')}
                    className={`group flex items-center gap-3 p-3 rounded-xl border border-dashed transition-all cursor-pointer ${
                      dragOverZone === 'background'
                        ? 'border-[#D4F631] bg-[#D4F631]/15 ring-1 ring-[#D4F631]'
                        : 'border-white/20 bg-[#0A0A0A] hover:border-[#D4F631]/70 hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-lg border border-white/10 bg-[#141414] flex items-center justify-center shrink-0 overflow-hidden">
                      {editor.backgroundImageUrl ? (
                        <img
                          src={editor.backgroundImageUrl}
                          alt="Current background preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Upload
                          size={16}
                          className={
                            dragOverZone === 'background'
                              ? 'text-[#D4F631]'
                              : 'text-neutral-400 group-hover:text-[#D4F631]'
                          }
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-white truncate">
                        {dragOverZone === 'background'
                          ? 'Drop background picture'
                          : 'Drag & drop background photo'}
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        Or click to upload · PNG, JPG, WebP
                      </div>
                    </div>
                  </label>

                  {/* Curated Background Picture Presets (Symmetric 3x2 grid) */}
                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        commitEditor((pState) => ({ ...pState, backgroundImageUrl: null }))
                      }
                      className={`w-full py-2 px-3 rounded-lg border text-[11px] font-semibold flex items-center justify-center transition-all cursor-pointer ${
                        !editor.backgroundImageUrl
                          ? 'border-[#D4F631] bg-[#D4F631]/10 text-white'
                          : 'border-white/10 bg-[#0A0A0A] text-neutral-400 hover:border-white/30'
                      }`}
                    >
                      Solid Colour (No Background Photo)
                    </button>

                    <div className="grid grid-cols-3 gap-2">
                      {CURATED_BACKGROUNDS.map((bg) => {
                        const active = editor.backgroundImageUrl === bg.url;
                        return (
                          <button
                            key={bg.id}
                            type="button"
                            onClick={() =>
                              commitEditor((pState) => ({ ...pState, backgroundImageUrl: bg.url }))
                            }
                            title={`Set ${bg.label} as background picture`}
                            aria-label={`Set ${bg.label} as background picture`}
                            className={`relative h-14 rounded-lg border overflow-hidden cursor-pointer transition-all ${
                              active
                                ? 'border-[#D4F631] ring-1 ring-[#D4F631]'
                                : 'border-white/10 hover:border-white/35'
                            }`}
                          >
                            <img
                              src={bg.url}
                              alt={bg.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <span className="sr-only">{bg.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Background Scrim & Blur Sliders */}
                {editor.backgroundImageUrl && (
                  <div className="p-3.5 rounded-lg bg-[#0A0A0A] border border-white/10 space-y-3.5">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-neutral-300 font-medium">Background Dimming</span>
                        <span className="font-mono text-[#D4F631] tabular-nums">
                          {Math.round(editor.backgroundOverlay * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={90}
                        value={Math.round(editor.backgroundOverlay * 100)}
                        onChange={(e) => {
                          const val = Number(e.target.value) / 100;
                          commitEditor((pState) => ({ ...pState, backgroundOverlay: val }), false);
                        }}
                        aria-label="Background overlay dimming percentage"
                        className="w-full accent-[#D4F631] cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-neutral-300 font-medium">Background Blur</span>
                        <span className="font-mono text-[#D4F631] tabular-nums">
                          {editor.backgroundBlur}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={12}
                        value={editor.backgroundBlur}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          commitEditor((pState) => ({ ...pState, backgroundBlur: val }), false);
                        }}
                        aria-label="Background blur radius"
                        className="w-full accent-[#D4F631] cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                {/* Featured Hero Card Photo */}
                <div className="pt-3 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      Side Feature Photo
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        commitEditor((pState) => ({
                          ...pState,
                          showSidePhoto: !pState.showSidePhoto,
                        }))
                      }
                      className="text-xs font-semibold text-[#D4F631] hover:underline cursor-pointer"
                    >
                      {editor.showSidePhoto ? 'Hide side photo' : 'Show side photo'}
                    </button>
                  </div>

                  {editor.showSidePhoto && (
                    <>
                      <input
                        ref={heroFileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleHeroUpload}
                        className="hidden"
                        id="studio-hero-upload"
                      />
                      <label
                        htmlFor="studio-hero-upload"
                        onDragOver={(e) => handleDropZoneDragOver(e, 'hero')}
                        onDragLeave={(e) => handleDropZoneDragLeave(e, 'hero')}
                        onDrop={(e) => handleDropZoneDrop(e, 'hero')}
                        className={`group flex items-center gap-3 p-3 rounded-xl border border-dashed transition-all cursor-pointer ${
                          dragOverZone === 'hero'
                            ? 'border-[#D4F631] bg-[#D4F631]/15 ring-1 ring-[#D4F631]'
                            : 'border-white/20 bg-[#0A0A0A] hover:border-[#D4F631]/70 hover:bg-white/[0.02]'
                        }`}
                      >
                        <div className="w-11 h-11 rounded-lg border border-white/10 bg-[#141414] overflow-hidden shrink-0">
                          <img
                            src={editor.heroImageUrl}
                            alt="Current showcase photo"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-white truncate">
                            {dragOverZone === 'hero'
                              ? 'Drop feature photo here'
                              : 'Drag & drop feature photo'}
                          </div>
                          <div className="text-[11px] text-neutral-500">
                            Or click to upload your own picture
                          </div>
                        </div>
                      </label>

                      <div className="grid grid-cols-6 gap-1.5">
                        {CURATED_BACKGROUNDS.map((img) => {
                          const active = editor.heroImageUrl === img.url;
                          return (
                            <button
                              key={img.id}
                              type="button"
                              onClick={() =>
                                commitEditor((pState) => ({ ...pState, heroImageUrl: img.url }))
                              }
                              title={`Use ${img.label} as feature photo`}
                              className={`h-9 rounded-md overflow-hidden border cursor-pointer ${
                                active ? 'border-[#D4F631]' : 'border-white/10 hover:border-white/30'
                              }`}
                            >
                              <img
                                src={img.url}
                                alt={img.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: COLOUR, SURFACE & LOGO */}
            {inspectorTab === 'style' && (
              <div className="space-y-5">
                {/* Page Surface Theme */}
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-2">
                    Page Theme Surface
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'dark', label: 'Obsidian', swatch: '#0A0A0A' },
                        { id: 'slate', label: 'Deep Slate', swatch: '#0F172A' },
                        { id: 'light', label: 'Warm White', swatch: '#F8F8F6' },
                      ] as const
                    ).map((mode) => {
                      const active = editor.surfaceTheme === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() =>
                            commitEditor((pState) => ({ ...pState, surfaceTheme: mode.id }))
                          }
                          className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-[#D4F631] bg-[#D4F631]/10 text-white'
                              : 'border-white/10 bg-[#0A0A0A] text-neutral-300 hover:border-white/25'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0"
                            style={{ backgroundColor: mode.swatch }}
                          />
                          <span className="truncate">{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Extracted Brand Logo Swatches (when a logo is uploaded) */}
                {logoPalette.length > 0 && (
                  <div className="p-3 rounded-lg bg-[#0A0A0A] border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 inline-flex items-center gap-1.5">
                        <Sparkles size={12} className="text-[#D4F631]" />
                        <span>Extracted From Your Logo</span>
                      </span>
                      <span className="text-[11px] font-mono text-neutral-400">{editor.accentHex}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {logoPalette.map((hex) => {
                        const active = editor.accentHex.toUpperCase() === hex;
                        return (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => applyHexColor(hex)}
                            className={`h-7 flex-1 rounded-md border text-[10px] font-mono cursor-pointer transition-all ${
                              active ? 'border-white ring-1 ring-white' : 'border-white/15 hover:border-white/40'
                            }`}
                            style={{
                              backgroundColor: hex,
                              color: getContrastTextColor(hex),
                            }}
                          >
                            {hex}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Highlight Colour Picker */}
                <div className="relative" ref={pickerContainerRef}>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-2 whitespace-nowrap">
                    Highlight Colour
                  </span>

                  <button
                    type="button"
                    onClick={() => setColorPickerOpen((open) => !open)}
                    aria-expanded={colorPickerOpen}
                    aria-label="Open full color picker for highlight colour"
                    className={`w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border text-xs font-mono text-white inline-flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      colorPickerOpen ? 'border-[#D4F631]' : 'border-white/15 hover:border-white/35'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span
                        className="w-4 h-4 rounded-full border border-white/25 shrink-0"
                        style={{ backgroundColor: editor.accentHex }}
                      />
                      <span className="whitespace-nowrap">{editor.accentHex}</span>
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
                      className="mt-2 z-50 w-full rounded-xl border border-white/15 bg-[#141414] p-3.5 shadow-2xl space-y-3"
                      role="dialog"
                      aria-label="Full color picker"
                    >
                      <div
                        ref={satValBoxRef}
                        onPointerDown={(e) => {
                          e.currentTarget.setPointerCapture(e.pointerId);
                          updateSvFromPointer(e.clientX, e.clientY);
                        }}
                        onPointerMove={(e) => {
                          if (e.buttons === 1) updateSvFromPointer(e.clientX, e.clientY);
                        }}
                        className="relative h-32 w-full rounded-lg overflow-hidden cursor-crosshair select-none touch-none border border-white/15"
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
                          className="absolute w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow pointer-events-none"
                          style={{
                            left: `${hsv.s}%`,
                            top: `${100 - hsv.v}%`,
                            backgroundColor: editor.accentHex,
                          }}
                        />
                      </div>

                      <div
                        ref={hueBarRef}
                        onPointerDown={(e) => {
                          e.currentTarget.setPointerCapture(e.pointerId);
                          updateHueFromPointer(e.clientX);
                        }}
                        onPointerMove={(e) => {
                          if (e.buttons === 1) updateHueFromPointer(e.clientX);
                        }}
                        className="relative h-3 w-full rounded-full cursor-ew-resize select-none touch-none border border-white/15"
                        style={{
                          background:
                            'linear-gradient(to right, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)',
                        }}
                      >
                        <div
                          className="absolute top-1/2 w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#121212] shadow pointer-events-none"
                          style={{ left: `${(hsv.h / 360) * 100}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-8 gap-1.5">
                        {SPECTRUM_PRESETS.map((hex) => {
                          const active = editor.accentHex.toUpperCase() === hex;
                          return (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => applyHexColor(hex)}
                              aria-label={`Select color ${hex}`}
                              className={`w-full aspect-square rounded-md border transition-transform cursor-pointer ${
                                active
                                  ? 'border-white scale-110 ring-1 ring-white'
                                  : 'border-white/15 hover:scale-105'
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2 pt-1 border-t border-white/10">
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
                          aria-label="Custom hex color code"
                          className="flex-1 px-2.5 py-1.5 rounded-md bg-[#0A0A0A] border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-[#D4F631]"
                        />

                        <label className="px-2.5 py-1.5 rounded-md bg-[#0A0A0A] border border-white/15 hover:border-[#D4F631] text-xs font-semibold text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                          <Palette size={12} className="text-[#D4F631]" />
                          <span>Wheel</span>
                          <input
                            type="color"
                            value={editor.accentHex}
                            onChange={(e) => applyHexColor(e.target.value)}
                            className="sr-only"
                            aria-label="System color wheel"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Logo Shortcut inside Colour Tab */}
                <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      Brand Logo
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      {uploadedLogoUrl ? 'Custom logo active' : 'Drag onto preview or edit in Brand & Text'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectorTab('content')}
                    className="px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-white/15 hover:border-[#D4F631] text-xs font-semibold text-neutral-200 cursor-pointer whitespace-nowrap"
                  >
                    {uploadedLogoUrl ? 'Change logo' : 'Add logo'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 4: NAV, LAYOUT POSITIONING & FEATURE BLOCKS */}
            {inspectorTab === 'blocks' && (
              <div className="space-y-5">
                {/* Layout Arrangement */}
                <div className="space-y-2.5">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Section Position &amp; Layout
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        commitEditor((prev) => ({
                          ...prev,
                          heroPhotoSide: prev.heroPhotoSide === 'right' ? 'left' : 'right',
                        }))
                      }
                      className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 hover:border-[#D4F631] text-xs font-semibold text-neutral-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeftRight size={13} className="text-[#D4F631]" />
                      <span>Photo: {editor.heroPhotoSide === 'right' ? 'Right' : 'Left'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        commitEditor((prev) => ({
                          ...prev,
                          featuresPosition:
                            prev.featuresPosition === 'bottom' ? 'top' : 'bottom',
                        }))
                      }
                      className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-white/15 hover:border-[#D4F631] text-xs font-semibold text-neutral-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LayoutGrid size={13} className="text-[#D4F631]" />
                      <span>Cards: {editor.featuresPosition === 'bottom' ? 'Bottom' : 'Top'}</span>
                    </button>
                  </div>

                  {hasShiftedBlocks && (
                    <button
                      type="button"
                      onClick={resetAllOffsets}
                      className="w-full py-2 px-3 rounded-lg bg-[#D4F631]/10 border border-[#D4F631]/40 text-xs font-semibold text-[#D4F631] hover:bg-[#D4F631]/15 cursor-pointer"
                    >
                      Reset all shifted positions
                    </button>
                  )}
                </div>

                {/* Navigation Links (Editable & Reorderable) */}
                <div className="pt-2 border-t border-white/10">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-2">
                    Navigation Links (Click or Shift Order)
                  </span>
                  <div className="space-y-2">
                    {editor.navItems.map((navLabel, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          maxLength={18}
                          value={navLabel}
                          onChange={(e) => {
                            const val = e.target.value;
                            commitEditor((pState) => {
                              const updated = [...pState.navItems] as [
                                string,
                                string,
                                string,
                                string,
                              ];
                              updated[idx] = val;
                              return { ...pState, navItems: updated };
                            });
                          }}
                          aria-label={`Navigation link ${idx + 1}`}
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#0A0A0A] border border-white/15 text-xs text-white focus:outline-none focus:border-[#D4F631]"
                        />
                        <button
                          type="button"
                          onClick={() => moveNavItem(idx, -1)}
                          disabled={idx === 0}
                          title="Move link left"
                          aria-label={`Move navigation link ${idx + 1} left`}
                          className="p-1.5 rounded-lg bg-[#0A0A0A] border border-white/10 text-neutral-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronLeft size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveNavItem(idx, 1)}
                          disabled={idx === 3}
                          title="Move link right"
                          aria-label={`Move navigation link ${idx + 1} right`}
                          className="p-1.5 rounded-lg bg-[#0A0A0A] border border-white/10 text-neutral-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Feature Blocks (Editable & Reorderable) */}
                <div className="pt-2 border-t border-white/10 space-y-3">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Feature Blocks (Click to Edit or Shift Order)
                  </span>
                  {editor.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-[#0A0A0A] border border-white/10 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                          Card {idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveFeatureCard(idx, -1)}
                            disabled={idx === 0}
                            title="Shift card left"
                            aria-label={`Move feature card ${idx + 1} left`}
                            className="p-1 rounded bg-[#141414] border border-white/10 text-neutral-400 hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ChevronLeft size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveFeatureCard(idx, 1)}
                            disabled={idx === 2}
                            title="Shift card right"
                            aria-label={`Move feature card ${idx + 1} right`}
                            className="p-1 rounded bg-[#141414] border border-white/10 text-neutral-400 hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ChevronRight size={12} />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        maxLength={32}
                        value={feat.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          commitEditor((pState) => {
                            const nextFeats = pState.features.map((f, fIdx) =>
                              fIdx === idx ? { ...f, title: val } : f
                            ) as [FeatureItem, FeatureItem, FeatureItem];
                            return { ...pState, features: nextFeats };
                          });
                        }}
                        aria-label={`Feature ${idx + 1} title`}
                        className="w-full px-2.5 py-1.5 rounded bg-[#141414] border border-white/10 text-xs font-bold text-white focus:outline-none focus:border-[#D4F631]"
                      />
                      <input
                        type="text"
                        maxLength={64}
                        value={feat.detail}
                        onChange={(e) => {
                          const val = e.target.value;
                          commitEditor((pState) => {
                            const nextFeats = pState.features.map((f, fIdx) =>
                              fIdx === idx ? { ...f, detail: val } : f
                            ) as [FeatureItem, FeatureItem, FeatureItem];
                            return { ...pState, features: nextFeats };
                          });
                        }}
                        aria-label={`Feature ${idx + 1} description`}
                        className="w-full px-2.5 py-1.5 rounded bg-[#141414] border border-white/10 text-xs text-neutral-300 focus:outline-none focus:border-[#D4F631]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT LIVE WEBSITE CANVAS (Supports Direct Drag & Drop for Logo, Photo & Background) */}
        <div className="lg:col-span-8 xl:col-span-8">
          <div
            onDragOver={(e) => handleDropZoneDragOver(e, 'canvas-bg')}
            onDragLeave={(e) => handleDropZoneDragLeave(e, 'canvas-bg')}
            onDrop={(e) => handleDropZoneDrop(e, 'background')}
            className={`relative rounded-xl border overflow-hidden shadow-2xl transition-all duration-300 ${
              dragOverZone === 'canvas-bg'
                ? 'border-[#D4F631] ring-2 ring-[#D4F631]'
                : isLightTheme
                  ? 'border-neutral-300'
                  : 'border-white/15'
            } ${canvasBgClass}`}
          >
            {/* User-Selected / Uploaded Background Picture Layer + Readability Scrim */}
            {editor.backgroundImageUrl && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                <img
                  src={editor.backgroundImageUrl}
                  alt="Website background"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-105 transition-transform duration-500"
                  style={{
                    filter:
                      editor.backgroundBlur > 0
                        ? `blur(${editor.backgroundBlur}px)`
                        : undefined,
                  }}
                />
                <div
                  className="absolute inset-0 transition-opacity duration-200"
                  style={{
                    backgroundColor: isLightTheme
                      ? `rgba(248, 248, 246, ${editor.backgroundOverlay})`
                      : `rgba(10, 10, 10, ${editor.backgroundOverlay})`,
                  }}
                />
              </div>
            )}

            {/* Drag-over feedback overlay when dropping directly on canvas background */}
            {dragOverZone === 'canvas-bg' && (
              <div className="pointer-events-none absolute inset-0 z-30 bg-[#0A0A0A]/65 backdrop-blur-xs flex items-center justify-center p-6">
                <div className="px-5 py-3 rounded-xl border border-dashed border-[#D4F631] bg-[#101010] text-sm font-bold text-[#D4F631] inline-flex items-center gap-2 shadow-2xl">
                  <ImageIcon size={16} />
                  <span>Drop picture to set page background</span>
                </div>
              </div>
            )}

            {buildPhase === 'blank' ? (
              <div className="relative z-10 min-h-[420px] p-8 sm:p-14 flex flex-col items-center justify-center text-center">
                <div className="max-w-md space-y-4">
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4F631]">
                    Empty Page Canvas
                  </span>
                  <h3 className="text-3xl font-extrabold tracking-tight">
                    Ready to assemble your page
                  </h3>
                  <p className="text-sm opacity-75 leading-relaxed">
                    Watch sections snap in, then customize every heading, logo, colour, and picture directly.
                  </p>
                  <button
                    type="button"
                    onClick={startAssembly}
                    className="px-7 py-3.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm inline-flex items-center gap-2 hover:bg-[#c4e622] cursor-pointer"
                  >
                    <Play size={14} className="fill-current" />
                    <span>Build from scratch</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative z-10 p-6 sm:p-9 lg:p-11 space-y-9">
                {/* Live Navigation Bar (Everything Inline Editable & Movable) */}
                <div
                  className={`flex items-center justify-between gap-3 pb-5 border-b transition-all duration-300 ${
                    useLightTextOnCanvas ? 'border-white/15' : 'border-black/10'
                  }`}
                  style={{
                    opacity: navReveal,
                    transform: `translateY(${(1 - navReveal) * -8}px)`,
                  }}
                >
                  {/* Movable Brand + Logo + Inline Editable Business Name */}
                  <div
                    onDragOver={(e) => handleDropZoneDragOver(e, 'logo')}
                    onDragLeave={(e) => handleDropZoneDragLeave(e, 'logo')}
                    onDrop={(e) => handleDropZoneDrop(e, 'logo')}
                    style={getBlockStyle('brand')}
                    className={`group/move relative flex items-center gap-2.5 min-w-0 rounded-lg px-2 py-1 -ml-2 transition-colors border ${
                      dragOverZone === 'logo'
                        ? 'border-dashed border-[#D4F631] bg-[#D4F631]/20'
                        : activeCanvasBlock === 'brand'
                          ? 'border-[#D4F631]'
                          : 'border-transparent hover:border-[#D4F631]/40'
                    }`}
                  >
                    <div className="absolute -top-3 left-1 z-30">
                      {renderMoveHandle('brand', 'Logo & Title')}
                    </div>

                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      title="Click or drag & drop your logo image here"
                      aria-label="Upload or replace brand logo"
                      className="shrink-0 cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631]"
                    >
                      {uploadedLogoUrl ? (
                        <img
                          src={uploadedLogoUrl}
                          alt={`${displayName} logo`}
                          className="h-8 w-auto max-w-[110px] object-contain rounded"
                        />
                      ) : (
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold"
                          style={{ backgroundColor: editor.accentHex, color: contrastTextHex }}
                        >
                          {displayName.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                    </button>

                    <input
                      type="text"
                      maxLength={40}
                      size={Math.max(10, Math.min(20, editor.businessName.length || 14))}
                      value={editor.businessName}
                      onFocus={() => setActiveCanvasBlock('brand')}
                      onChange={(e) => {
                        const val = e.target.value;
                        commitEditor((pState) => ({ ...pState, businessName: val }));
                      }}
                      aria-label="Edit business name directly"
                      className="bg-transparent text-sm sm:text-base font-extrabold tracking-tight focus:outline-none min-w-[84px] max-w-[195px] cursor-text"
                    />
                  </div>

                  {/* Movable Inline Editable Navigation Links */}
                  <div
                    style={getBlockStyle('nav')}
                    className={`group/move relative hidden md:flex items-center gap-2 text-xs font-medium px-2 py-1 rounded-lg border transition-colors ${
                      useLightTextOnCanvas ? 'text-neutral-200' : 'text-neutral-700'
                    } ${
                      activeCanvasBlock === 'nav'
                        ? 'border-[#D4F631]'
                        : 'border-transparent hover:border-[#D4F631]/40'
                    }`}
                  >
                    <div className="absolute -top-3 left-1 z-30">
                      {renderMoveHandle('nav', 'Navigation Bar')}
                    </div>
                    {editor.navItems.map((link, idx) => (
                      <input
                        key={idx}
                        type="text"
                        maxLength={18}
                        size={Math.max(4, Math.min(12, (link || '').length || 4))}
                        value={link}
                        onFocus={() => setActiveCanvasBlock('nav')}
                        onChange={(e) => {
                          const val = e.target.value;
                          commitEditor((pState) => {
                            const updated = [...pState.navItems] as [
                              string,
                              string,
                              string,
                              string,
                            ];
                            updated[idx] = val;
                            return { ...pState, navItems: updated };
                          });
                        }}
                        aria-label={`Edit navigation link ${idx + 1} directly`}
                        className="bg-transparent text-center font-medium focus:outline-none focus:underline cursor-text min-w-[40px] max-w-[90px]"
                      />
                    ))}
                  </div>

                  {/* Movable Inline Editable Header Button */}
                  <div
                    style={{
                      ...getBlockStyle('navCta'),
                      backgroundColor: editor.accentHex,
                      color: contrastTextHex,
                    }}
                    className="group/move relative px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 shadow-sm"
                  >
                    <div className="absolute -top-3 right-1 z-30">
                      {renderMoveHandle('navCta', 'Header Button')}
                    </div>
                    <input
                      type="text"
                      maxLength={28}
                      size={Math.max(10, Math.min(24, editor.primaryCta.length + 2))}
                      value={editor.primaryCta}
                      onFocus={() => setActiveCanvasBlock('cta')}
                      onChange={(e) => {
                        const val = e.target.value;
                        commitEditor((pState) => ({ ...pState, primaryCta: val }));
                      }}
                      aria-label="Edit header button text directly"
                      className="bg-transparent text-center font-bold focus:outline-none cursor-text"
                      style={{ color: contrastTextHex }}
                    />
                  </div>
                </div>

                {/* Feature Strip when positioned Top */}
                {editor.featuresPosition === 'top' && (
                  <div
                    className="pb-6 border-b grid grid-cols-1 sm:grid-cols-3 gap-3.5 transition-all duration-300"
                    style={{
                      opacity: footerStripReveal,
                      borderColor: useLightTextOnCanvas
                        ? 'rgba(255,255,255,0.14)'
                        : 'rgba(0,0,0,0.1)',
                    }}
                  >
                    {editor.features.map((feat, idx) => {
                      const blockId = `feature-${idx}`;
                      return (
                        <div
                          key={idx}
                          style={getBlockStyle(blockId)}
                          className={`group/move relative p-3.5 rounded-lg border transition-colors space-y-1.5 ${
                            activeCanvasBlock === blockId
                              ? 'border-[#D4F631]'
                              : useLightTextOnCanvas
                                ? 'bg-black/35 border-white/10 hover:border-[#D4F631]/45'
                                : 'bg-white/75 border-black/10 hover:border-black/30'
                          }`}
                        >
                          <div className="absolute -top-2.5 right-2 z-30">
                            {renderMoveHandle(blockId, `Feature Card ${idx + 1}`)}
                          </div>
                          <div className="flex items-center gap-2 text-xs font-bold">
                            <Check size={13} className="shrink-0" style={{ color: editor.accentHex }} />
                            <input
                              type="text"
                              maxLength={32}
                              value={feat.title}
                              onFocus={() => setActiveCanvasBlock(blockId)}
                              onChange={(e) => {
                                const val = e.target.value;
                                commitEditor((pState) => {
                                  const nextFeats = pState.features.map((f, fIdx) =>
                                    fIdx === idx ? { ...f, title: val } : f
                                  ) as [FeatureItem, FeatureItem, FeatureItem];
                                  return { ...pState, features: nextFeats };
                                });
                              }}
                              aria-label={`Edit feature card ${idx + 1} title directly`}
                              className="w-full bg-transparent font-bold focus:outline-none cursor-text"
                            />
                          </div>
                          <input
                            type="text"
                            maxLength={64}
                            value={feat.detail}
                            onFocus={() => setActiveCanvasBlock(blockId)}
                            onChange={(e) => {
                              const val = e.target.value;
                              commitEditor((pState) => {
                                const nextFeats = pState.features.map((f, fIdx) =>
                                  fIdx === idx ? { ...f, detail: val } : f
                                ) as [FeatureItem, FeatureItem, FeatureItem];
                                return { ...pState, features: nextFeats };
                              });
                            }}
                            aria-label={`Edit feature card ${idx + 1} description directly`}
                            className={`w-full bg-transparent text-xs focus:outline-none cursor-text ${
                              useLightTextOnCanvas ? 'text-neutral-300' : 'text-neutral-600'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Hero Split Content (Supports Left/Right Swap + Individual Block Drag-to-Move) */}
                <div
                  className={`grid grid-cols-1 ${
                    editor.showSidePhoto ? 'lg:grid-cols-12' : ''
                  } gap-8 items-center`}
                >
                  <div
                    className={`${
                      editor.showSidePhoto
                        ? `lg:col-span-6 ${editor.heroPhotoSide === 'left' ? 'lg:order-2' : 'lg:order-1'}`
                        : 'max-w-2xl'
                    } space-y-4`}
                  >
                    {/* Movable + Inline Editable Kicker */}
                    <div
                      style={getBlockStyle('kicker', { opacity: navReveal })}
                      className={`group/move relative block w-full rounded px-2 py-0.5 -ml-2 border transition-colors ${
                        activeCanvasBlock === 'kicker'
                          ? 'border-[#D4F631]'
                          : 'border-transparent hover:border-[#D4F631]/40'
                      }`}
                    >
                      <div className="absolute -top-3 left-1 z-30">
                        {renderMoveHandle('kicker', 'Category Label')}
                      </div>
                      <input
                        type="text"
                        maxLength={36}
                        value={editor.kicker}
                        onFocus={() => setActiveCanvasBlock('kicker')}
                        onChange={(e) => {
                          const val = e.target.value;
                          commitEditor((pState) => ({ ...pState, kicker: val }));
                        }}
                        aria-label="Edit category label directly"
                        style={{ color: editor.accentHex }}
                        className="w-full bg-transparent text-xs font-mono uppercase tracking-[0.18em] focus:outline-none cursor-text"
                      />
                    </div>

                    {/* Movable + Inline Editable Main Headline */}
                    <div
                      style={getBlockStyle('headline')}
                      className={`group/move relative rounded-lg px-2 py-1 -mx-2 border transition-colors ${
                        activeCanvasBlock === 'headline'
                          ? 'border-[#D4F631]'
                          : 'border-transparent hover:border-[#D4F631]/40'
                      }`}
                    >
                      <div className="absolute -top-3 left-1 z-30">
                        {renderMoveHandle('headline', 'Headline')}
                      </div>
                      {buildPhase === 'building' ? (
                        <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.1] min-h-[2.2em]">
                          {displayHeadline.slice(0, headlineChars)}
                          {headlineChars < displayHeadline.length && (
                            <span
                              className="inline-block w-0.5 h-7 ml-1 align-middle animate-pulse"
                              style={{ backgroundColor: editor.accentHex }}
                            />
                          )}
                        </h3>
                      ) : (
                        <textarea
                          rows={2}
                          maxLength={85}
                          value={editor.headline}
                          onFocus={() => setActiveCanvasBlock('headline')}
                          onChange={(e) => {
                            const val = e.target.value;
                            commitEditor((pState) => ({ ...pState, headline: val }));
                          }}
                          aria-label="Edit main website headline directly"
                          className="w-full bg-transparent text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.1] resize-none focus:outline-none cursor-text"
                        />
                      )}
                    </div>

                    {/* Movable + Directly Editable Supporting Copy */}
                    <div
                      className={`group/move relative rounded-lg px-2 py-1 -mx-2 border transition-all duration-300 ${
                        activeCanvasBlock === 'subcopy'
                          ? 'border-[#D4F631]'
                          : 'border-transparent hover:border-[#D4F631]/40'
                      }`}
                      style={getBlockStyle('subcopy', {
                        opacity: copyReveal,
                        transform: `translateY(${(1 - copyReveal) * 8}px)`,
                      })}
                    >
                      <div className="absolute -top-3 left-1 z-30">
                        {renderMoveHandle('subcopy', 'Paragraph')}
                      </div>
                      <textarea
                        rows={3}
                        maxLength={170}
                        value={editor.subcopy}
                        onFocus={() => setActiveCanvasBlock('subcopy')}
                        onChange={(e) => {
                          const val = e.target.value;
                          commitEditor((pState) => ({ ...pState, subcopy: val }));
                        }}
                        aria-label="Edit website paragraph directly"
                        className={`w-full bg-transparent text-sm leading-relaxed resize-none focus:outline-none cursor-text ${
                          useLightTextOnCanvas ? 'text-neutral-200' : 'text-neutral-700'
                        }`}
                      />
                    </div>

                    {/* Movable + Inline Editable Hero CTA Buttons */}
                    <div
                      className="group/move relative flex flex-wrap items-center gap-3 pt-1 transition-all duration-300"
                      style={getBlockStyle('ctas', {
                        opacity: copyReveal,
                        transform: `translateY(${(1 - copyReveal) * 8}px)`,
                      })}
                    >
                      <div className="absolute -top-3 left-0 z-30">
                        {renderMoveHandle('ctas', 'Buttons')}
                      </div>

                      <div
                        className="px-5 py-2.5 rounded-full font-extrabold text-xs sm:text-sm inline-flex items-center gap-2"
                        style={{ backgroundColor: editor.accentHex, color: contrastTextHex }}
                      >
                        <input
                          type="text"
                          maxLength={28}
                          size={Math.max(8, Math.min(22, editor.primaryCta.length || 14))}
                          value={editor.primaryCta}
                          onFocus={() => setActiveCanvasBlock('cta')}
                          onChange={(e) => {
                            const val = e.target.value;
                            commitEditor((pState) => ({ ...pState, primaryCta: val }));
                          }}
                          aria-label="Edit primary CTA button text directly"
                          className="bg-transparent text-center font-extrabold focus:outline-none cursor-text"
                          style={{ color: contrastTextHex }}
                        />
                        <ArrowRight size={14} className="stroke-[2.5] shrink-0" />
                      </div>

                      <div
                        className={`px-5 py-2.5 rounded-full text-xs sm:text-sm border transition-colors ${
                          useLightTextOnCanvas
                            ? 'border-white/25 text-neutral-100 hover:border-[#D4F631]'
                            : 'border-black/20 text-neutral-800 hover:border-black/40'
                        }`}
                      >
                        <input
                          type="text"
                          maxLength={28}
                          size={Math.max(8, Math.min(22, editor.secondaryCta.length || 12))}
                          value={editor.secondaryCta}
                          onFocus={() => setActiveCanvasBlock('sec-cta')}
                          onChange={(e) => {
                            const val = e.target.value;
                            commitEditor((pState) => ({ ...pState, secondaryCta: val }));
                          }}
                          aria-label="Edit secondary button text directly"
                          className="bg-transparent text-center focus:outline-none cursor-text"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Movable Side Showcase Photo (Drag to Move Handle OR Drop Photo Directly) */}
                  {editor.showSidePhoto && (
                    <div
                      style={getBlockStyle('heroPhoto')}
                      className={`group/move relative lg:col-span-6 ${
                        editor.heroPhotoSide === 'left' ? 'lg:order-1' : 'lg:order-2'
                      }`}
                    >
                      <div className="absolute -top-3 right-2 z-30">
                        {renderMoveHandle('heroPhoto', 'Showcase Photo')}
                      </div>

                      <button
                        type="button"
                        onClick={() => focusInspectorFor('background', 'hero-image')}
                        onDragOver={(e) => handleDropZoneDragOver(e, 'hero')}
                        onDragLeave={(e) => handleDropZoneDragLeave(e, 'hero')}
                        onDrop={(e) => handleDropZoneDrop(e, 'hero')}
                        className={`group/img relative w-full aspect-[16/10] rounded-xl overflow-hidden border bg-[#121212] block cursor-pointer transition-all ${
                          dragOverZone === 'hero'
                            ? 'border-dashed border-[#D4F631] ring-2 ring-[#D4F631]'
                            : activeCanvasBlock === 'hero-image'
                              ? 'border-[#D4F631] ring-1 ring-[#D4F631]'
                              : 'border-white/15 hover:border-[#D4F631]/60'
                        }`}
                        title="Click or drag & drop a photo here"
                      >
                        <img
                          src={editor.heroImageUrl}
                          alt={`${displayName} hero preview`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                          style={{
                            clipPath: `inset(0 ${Math.round((1 - photoWipe) * 100)}% 0 0)`,
                          }}
                        />
                        <div
                          className={`absolute inset-0 bg-black/50 transition-opacity flex items-center justify-center ${
                            dragOverZone === 'hero'
                              ? 'opacity-100'
                              : 'opacity-0 group-hover/img:opacity-100'
                          }`}
                        >
                          <span className="px-3.5 py-1.5 rounded-full bg-[#0A0A0A]/90 border border-[#D4F631]/60 text-xs font-semibold text-white inline-flex items-center gap-1.5">
                            <ImageIcon size={13} className="text-[#D4F631]" />
                            <span>
                              {dragOverZone === 'hero'
                                ? 'Drop feature photo'
                                : 'Drop or click to swap photo'}
                            </span>
                          </span>
                        </div>
                      </button>
                    </div>
                  )}
                </div>

                {/* Movable & Inline Editable Feature Cards Strip (Bottom Default) */}
                {editor.featuresPosition === 'bottom' && (
                  <div
                    className="pt-7 border-t grid grid-cols-1 sm:grid-cols-3 gap-3.5 transition-all duration-300"
                    style={{
                      opacity: footerStripReveal,
                      transform: `translateY(${(1 - footerStripReveal) * 8}px)`,
                      borderColor: useLightTextOnCanvas
                        ? 'rgba(255,255,255,0.14)'
                        : 'rgba(0,0,0,0.1)',
                    }}
                  >
                    {editor.features.map((feat, idx) => {
                      const blockId = `feature-${idx}`;
                      return (
                        <div
                          key={idx}
                          style={getBlockStyle(blockId)}
                          className={`group/move relative p-3.5 rounded-lg border transition-colors space-y-1.5 ${
                            activeCanvasBlock === blockId
                              ? 'border-[#D4F631]'
                              : useLightTextOnCanvas
                                ? 'bg-black/35 border-white/10 hover:border-[#D4F631]/45'
                                : 'bg-white/75 border-black/10 hover:border-black/30'
                          }`}
                        >
                          <div className="absolute -top-2.5 right-2 z-30">
                            {renderMoveHandle(blockId, `Feature Card ${idx + 1}`)}
                          </div>
                          <div className="flex items-center gap-2 text-xs font-bold">
                            <Check size={13} className="shrink-0" style={{ color: editor.accentHex }} />
                            <input
                              type="text"
                              maxLength={32}
                              value={feat.title}
                              onFocus={() => setActiveCanvasBlock(blockId)}
                              onChange={(e) => {
                                const val = e.target.value;
                                commitEditor((pState) => {
                                  const nextFeats = pState.features.map((f, fIdx) =>
                                    fIdx === idx ? { ...f, title: val } : f
                                  ) as [FeatureItem, FeatureItem, FeatureItem];
                                  return { ...pState, features: nextFeats };
                                });
                              }}
                              aria-label={`Edit feature card ${idx + 1} title directly`}
                              className="w-full bg-transparent font-bold focus:outline-none cursor-text"
                            />
                          </div>
                          <input
                            type="text"
                            maxLength={64}
                            value={feat.detail}
                            onFocus={() => setActiveCanvasBlock(blockId)}
                            onChange={(e) => {
                              const val = e.target.value;
                              commitEditor((pState) => {
                                const nextFeats = pState.features.map((f, fIdx) =>
                                  fIdx === idx ? { ...f, detail: val } : f
                                ) as [FeatureItem, FeatureItem, FeatureItem];
                                return { ...pState, features: nextFeats };
                              });
                            }}
                            aria-label={`Edit feature card ${idx + 1} description directly`}
                            className={`w-full bg-transparent text-xs focus:outline-none cursor-text ${
                              useLightTextOnCanvas ? 'text-neutral-300' : 'text-neutral-600'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DONE: Clean Read-Only Finished Website Popup Page */}
      {previewPopupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Finished website preview"
          onClick={() => setPreviewPopupOpen(false)}
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md p-3 sm:p-6 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl max-h-[92vh] flex flex-col rounded-2xl border border-white/15 bg-[#121212] shadow-2xl overflow-hidden"
          >
            {/* Clean Browser Window Frame Bar */}
            <div className="px-4 py-3 border-b border-white/10 bg-[#0A0A0A] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewPopupOpen(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-neutral-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft size={13} />
                  <span>Keep editing</span>
                </button>
              </div>

              {/* Clean Live Domain Address Bar */}
              <div className="hidden md:flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#141414] border border-white/10 text-xs font-mono text-neutral-300 max-w-sm truncate">
                <Lock size={11} className="text-[#D4F631] shrink-0" />
                <span className="truncate">
                  {`https://${(displayName.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbusiness')}.com`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewPopupOpen(false);
                    onStartProject({
                      templateName: activeTemplate.name,
                      businessName: displayName,
                      headline: displayHeadline,
                      accentHex: editor.accentHex,
                      surfaceTheme: editor.surfaceTheme,
                      hasBackgroundImage: Boolean(editor.backgroundImageUrl),
                    });
                  }}
                  className="px-4 py-1.5 rounded-full bg-[#D4F631] text-[#0A0A0A] font-extrabold text-xs tracking-wide hover:bg-[#c4e622] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>Build this for my business</span>
                  <ArrowRight size={13} className="stroke-[2.5]" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPopupOpen(false)}
                  aria-label="Close website preview"
                  className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Clean Rendered Finished Website Viewport (Zero Edit Controls) */}
            <div className="flex-1 overflow-y-auto">
              <div className={`relative min-h-[540px] ${canvasBgClass}`}>
                {editor.backgroundImageUrl && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                    <img
                      src={editor.backgroundImageUrl}
                      alt="Website background"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover scale-105"
                      style={{
                        filter:
                          editor.backgroundBlur > 0 ? `blur(${editor.backgroundBlur}px)` : undefined,
                      }}
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        backgroundColor: isLightTheme
                          ? `rgba(248, 248, 246, ${editor.backgroundOverlay})`
                          : `rgba(10, 10, 10, ${editor.backgroundOverlay})`,
                      }}
                    />
                  </div>
                )}

                <div className="relative z-10 max-w-5xl mx-auto px-6 sm:px-10 lg:px-12 py-8 sm:py-12 space-y-10">
                  {/* Live Navigation Bar */}
                  <nav
                    aria-label="Preview website navigation"
                    className={`flex items-center justify-between gap-4 pb-6 border-b ${
                      useLightTextOnCanvas ? 'border-white/15' : 'border-black/10'
                    }`}
                  >
                    <div
                      style={getBlockStyle('brand')}
                      className="flex items-center gap-3 min-w-0"
                    >
                      {uploadedLogoUrl ? (
                        <img
                          src={uploadedLogoUrl}
                          alt={`${displayName} logo`}
                          className="h-9 w-auto max-w-[130px] object-contain rounded"
                        />
                      ) : (
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-extrabold shrink-0"
                          style={{ backgroundColor: editor.accentHex, color: contrastTextHex }}
                        >
                          {displayName.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <span className="text-base sm:text-lg font-extrabold tracking-tight truncate">
                        {displayName}
                      </span>
                    </div>

                    <div
                      style={getBlockStyle('nav')}
                      className={`hidden md:flex items-center gap-6 text-xs sm:text-sm font-medium ${
                        useLightTextOnCanvas ? 'text-neutral-200' : 'text-neutral-700'
                      }`}
                    >
                      {editor.navItems.map((link, idx) => (
                        <span key={idx} className="whitespace-nowrap">
                          {link || `Link ${idx + 1}`}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPreviewPopupOpen(false);
                        onStartProject({
                          templateName: activeTemplate.name,
                          businessName: displayName,
                          headline: displayHeadline,
                          accentHex: editor.accentHex,
                          surfaceTheme: editor.surfaceTheme,
                          hasBackgroundImage: Boolean(editor.backgroundImageUrl),
                        });
                      }}
                      style={{
                        ...getBlockStyle('navCta'),
                        backgroundColor: editor.accentHex,
                        color: contrastTextHex,
                      }}
                      className="px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
                    >
                      {editor.primaryCta || activeTemplate.defaultCta}
                    </button>
                  </nav>

                  {/* Top Feature Cards Strip (when set to Top) */}
                  {editor.featuresPosition === 'top' && (
                    <div
                      className="pb-8 border-b grid grid-cols-1 sm:grid-cols-3 gap-4"
                      style={{
                        borderColor: useLightTextOnCanvas
                          ? 'rgba(255,255,255,0.14)'
                          : 'rgba(0,0,0,0.1)',
                      }}
                    >
                      {editor.features.map((feat, idx) => (
                        <div
                          key={idx}
                          style={getBlockStyle(`feature-${idx}`)}
                          className={`p-4 rounded-xl border space-y-1.5 ${
                            useLightTextOnCanvas
                              ? 'bg-black/35 border-white/10'
                              : 'bg-white/75 border-black/10'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
                            <Check size={14} className="shrink-0" style={{ color: editor.accentHex }} />
                            <span>{feat.title}</span>
                          </div>
                          <p
                            className={`text-xs leading-relaxed ${
                              useLightTextOnCanvas ? 'text-neutral-300' : 'text-neutral-600'
                            }`}
                          >
                            {feat.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Hero Content */}
                  <div
                    className={`grid grid-cols-1 ${
                      editor.showSidePhoto ? 'lg:grid-cols-12' : ''
                    } gap-10 items-center py-2`}
                  >
                    <div
                      className={`${
                        editor.showSidePhoto
                          ? `lg:col-span-6 ${editor.heroPhotoSide === 'left' ? 'lg:order-2' : 'lg:order-1'}`
                          : 'max-w-2xl'
                      } space-y-5`}
                    >
                      <div
                        style={{ ...getBlockStyle('kicker'), color: editor.accentHex }}
                        className="text-xs font-mono uppercase tracking-[0.18em]"
                      >
                        {editor.kicker || activeTemplate.name}
                      </div>

                      <h2
                        style={getBlockStyle('headline')}
                        className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]"
                      >
                        {displayHeadline}
                      </h2>

                      <p
                        style={getBlockStyle('subcopy')}
                        className={`text-sm sm:text-base leading-relaxed ${
                          useLightTextOnCanvas ? 'text-neutral-200' : 'text-neutral-700'
                        }`}
                      >
                        {editor.subcopy || activeTemplate.defaultSubcopy}
                      </p>

                      <div
                        style={getBlockStyle('ctas')}
                        className="flex flex-wrap items-center gap-3 pt-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewPopupOpen(false);
                            onStartProject({
                              templateName: activeTemplate.name,
                              businessName: displayName,
                              headline: displayHeadline,
                              accentHex: editor.accentHex,
                              surfaceTheme: editor.surfaceTheme,
                              hasBackgroundImage: Boolean(editor.backgroundImageUrl),
                            });
                          }}
                          style={{ backgroundColor: editor.accentHex, color: contrastTextHex }}
                          className="px-6 py-3 rounded-full font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow-md cursor-pointer"
                        >
                          <span>{editor.primaryCta || activeTemplate.defaultCta}</span>
                          <ArrowRight size={14} className="stroke-[2.5]" />
                        </button>

                        <span
                          className={`px-6 py-3 rounded-full text-xs sm:text-sm border ${
                            useLightTextOnCanvas
                              ? 'border-white/25 text-neutral-100'
                              : 'border-black/20 text-neutral-800'
                          }`}
                        >
                          {editor.secondaryCta || activeTemplate.defaultSecondaryCta}
                        </span>
                      </div>
                    </div>

                    {editor.showSidePhoto && (
                      <div
                        style={getBlockStyle('heroPhoto')}
                        className={`lg:col-span-6 ${
                          editor.heroPhotoSide === 'left' ? 'lg:order-1' : 'lg:order-2'
                        }`}
                      >
                        <div className="aspect-[16/10] rounded-xl overflow-hidden border border-white/15 bg-[#121212] shadow-xl">
                          <img
                            src={editor.heroImageUrl}
                            alt={`${displayName} showcase`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bottom Feature Cards Strip (default Bottom) */}
                  {editor.featuresPosition === 'bottom' && (
                    <div
                      className="pt-8 border-t grid grid-cols-1 sm:grid-cols-3 gap-4"
                      style={{
                        borderColor: useLightTextOnCanvas
                          ? 'rgba(255,255,255,0.14)'
                          : 'rgba(0,0,0,0.1)',
                      }}
                    >
                      {editor.features.map((feat, idx) => (
                        <div
                          key={idx}
                          style={getBlockStyle(`feature-${idx}`)}
                          className={`p-4 rounded-xl border space-y-1.5 ${
                            useLightTextOnCanvas
                              ? 'bg-black/35 border-white/10'
                              : 'bg-white/75 border-black/10'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
                            <Check size={14} className="shrink-0" style={{ color: editor.accentHex }} />
                            <span>{feat.title}</span>
                          </div>
                          <p
                            className={`text-xs leading-relaxed ${
                              useLightTextOnCanvas ? 'text-neutral-300' : 'text-neutral-600'
                            }`}
                          >
                            {feat.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
