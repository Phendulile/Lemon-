/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, TrendingUp, Info } from 'lucide-react';
import { AnimatedCounter } from './LemonProgress.tsx';
import { useLanguage } from '../i18n/LanguageContext.tsx';

export type JourneyStageId = 'now' | '3m' | '6m';

interface SeoGrowthJourneyProps {
  domain: string | null;
  seoScore: number | null;
  mobileScore: number | null;
  desktopScore: number | null;
  sitemapCount: number;
  hasSchema: boolean;
}

interface StageConfig {
  id: JourneyStageId;
  badge: string;
  label: string;
  title: string;
  playfulNote: string;
  isProjection: boolean;
  highlights: string[];
  curvePoints: Array<{ monthLabel: string; value: number }>;
  comparison: {
    visibilityLabel: string;
    impressionsLabel: string;
    clicksLabel: string;
  };
}

export const SeoGrowthJourney: React.FC<SeoGrowthJourneyProps> = ({
  domain,
  seoScore,
  mobileScore,
  desktopScore,
  sitemapCount,
  hasSchema,
}) => {
  const { lang } = useLanguage();
  const [selectedStage, setSelectedStage] = useState<JourneyStageId>('now');

  const hasLiveAudit = domain !== null && seoScore !== null;
  const baselineIndex = hasLiveAudit
    ? Math.max(
        18,
        Math.min(
          82,
          Math.round(
            (seoScore * 0.55 +
              (mobileScore ?? seoScore) * 0.3 +
              (hasSchema ? 10 : 0) +
              (sitemapCount > 0 ? 5 : 0)) *
              0.85
          )
        )
      )
    : 34;

  const month1Val = Math.min(88, baselineIndex + 7);
  const month2Val = Math.min(91, baselineIndex + 15);
  const month3Val = Math.min(93, baselineIndex + 24);
  const month4Val = Math.min(95, baselineIndex + 32);
  const month5Val = Math.min(96, baselineIndex + 39);
  const month6Val = Math.min(97, baselineIndex + 46);

  const stages: StageConfig[] =
    lang === 'de'
      ? [
          {
            id: 'now',
            badge: 'HEUTE',
            label: 'Ausgangspunkt',
            title: hasLiveAudit ? `${domain} heute` : 'Aktueller Stand',
            playfulNote:
              seoScore !== null && seoScore >= 85
                ? 'Ihre Website hat eine gute technische Grundlage.'
                : 'Hier sehen Sie, wo Ihre Website zu Beginn steht.',
            isProjection: false,
            highlights: [
              hasLiveAudit
                ? `Aktuelle Werte: SEO ${seoScore} · Mobil ${mobileScore ?? '—'} · Desktop ${desktopScore ?? '—'}`
                : 'Aktueller Ausgangswert der Sichtbarkeit',
              `${sitemapCount} ${sitemapCount === 1 ? 'Sitemap-URL' : 'Sitemap-URLs'} erkannt`,
              'Konkrete Suchpositionen sehen Sie in der Google Search Console',
            ],
            curvePoints: [{ monthLabel: 'Jetzt', value: baselineIndex }],
            comparison: {
              visibilityLabel: `${baselineIndex}/100`,
              impressionsLabel: 'Ausgangswert',
              clicksLabel: 'Ausgangswert',
            },
          },
          {
            id: '3m',
            badge: '3 MONATE',
            label: 'Sichtbar werden',
            title: 'Erste Fortschritte',
            playfulNote: 'Mit einer klareren Seitenstruktur kann Google Ihre Inhalte besser einordnen.',
            isProjection: true,
            highlights: [
              'Aussagekräftige Seitentitel, klare Überschriften und eine übersichtliche Struktur',
              'Google-Unternehmensprofil und lokale SEO',
              'Beispielhafter Verlauf für die ersten Monate',
            ],
            curvePoints: [
              { monthLabel: 'Jetzt', value: baselineIndex },
              { monthLabel: 'M1', value: month1Val },
              { monthLabel: 'M2', value: month2Val },
              { monthLabel: 'M3', value: month3Val },
            ],
            comparison: {
              visibilityLabel: `ca. +${month3Val - baselineIndex} Pkt.`,
              impressionsLabel: 'Steigende Reichweite',
              clicksLabel: 'Erste Klickzuwächse',
            },
          },
          {
            id: '6m',
            badge: '6 MONATE',
            label: 'Sichtbarkeit ausbauen',
            title: 'Nachhaltiges Wachstum',
            playfulNote: 'Das Beispiel zeigt, wie Ihre Website nach sechs Monaten in der Suche häufiger erscheinen kann.',
            isProjection: true,
            highlights: [
              'Mehr Impressionen in der organischen Suche',
              'Inhalte, die Google und KI-Suchdienste besser einordnen können',
              'Beispielverlauf ohne Garantie für bestimmte Suchpositionen',
            ],
            curvePoints: [
              { monthLabel: 'Jetzt', value: baselineIndex },
              { monthLabel: 'M1', value: month1Val },
              { monthLabel: 'M2', value: month2Val },
              { monthLabel: 'M3', value: month3Val },
              { monthLabel: 'M4', value: month4Val },
              { monthLabel: 'M5', value: month5Val },
              { monthLabel: 'M6', value: month6Val },
            ],
            comparison: {
              visibilityLabel: `ca. +${month6Val - baselineIndex} Pkt.`,
              impressionsLabel: 'Stetiges Wachstum',
              clicksLabel: 'Konstante Klicks',
            },
          },
        ]
      : [
          {
            id: 'now',
            badge: 'NOW',
            label: 'The Starting Point',
            title: hasLiveAudit ? `${domain} today` : 'Starting baseline',
            playfulNote:
              seoScore !== null && seoScore >= 85
                ? 'Solid base—ready to grow search reach.'
                : "Don't let your website become Google's best-kept secret.",
            isProjection: false,
            highlights: [
              hasLiveAudit
                ? `Live scores: SEO ${seoScore} · Mobile ${mobileScore ?? '—'} · Desktop ${desktopScore ?? '—'}`
                : 'Starting visibility benchmark',
              `${sitemapCount} sitemap URLs detected`,
              'Search Console sets live rank baseline',
            ],
            curvePoints: [{ monthLabel: 'Now', value: baselineIndex }],
            comparison: {
              visibilityLabel: `${baselineIndex}/100`,
              impressionsLabel: 'Baseline',
              clicksLabel: 'Baseline',
            },
          },
          {
            id: '3m',
            badge: '3 MONTHS',
            label: 'Getting Noticed',
            title: 'Getting Noticed',
            playfulNote: 'Your website called. It wants more visibility!',
            isProjection: true,
            highlights: [
              'Cleaner titles, headings & structure',
              'Google Business Profile & map reach',
              'Illustrative early-traction scenario',
            ],
            curvePoints: [
              { monthLabel: 'Now', value: baselineIndex },
              { monthLabel: 'M1', value: month1Val },
              { monthLabel: 'M2', value: month2Val },
              { monthLabel: 'M3', value: month3Val },
            ],
            comparison: {
              visibilityLabel: `+${month3Val - baselineIndex} pts (Est.)`,
              impressionsLabel: 'Rising reach',
              clicksLabel: 'Early clicks lift',
            },
          },
          {
            id: '6m',
            badge: '6 MONTHS',
            label: 'Building Momentum',
            title: 'Building Momentum',
            playfulNote: 'Six months from now, you could be much easier to find!',
            isProjection: true,
            highlights: [
              'Compounding organic impressions',
              'Stronger Google & AI search signals',
              'Illustrative scenario · No rank guarantees',
            ],
            curvePoints: [
              { monthLabel: 'Now', value: baselineIndex },
              { monthLabel: 'M1', value: month1Val },
              { monthLabel: 'M2', value: month2Val },
              { monthLabel: 'M3', value: month3Val },
              { monthLabel: 'M4', value: month4Val },
              { monthLabel: 'M5', value: month5Val },
              { monthLabel: 'M6', value: month6Val },
            ],
            comparison: {
              visibilityLabel: `+${month6Val - baselineIndex} pts (Est.)`,
              impressionsLabel: 'Steady growth',
              clicksLabel: 'Consistent clicks',
            },
          },
        ];

  const currentStage = stages.find((s) => s.id === selectedStage) || stages[0];

  const fullAxisLabels =
    lang === 'de'
      ? ['Jetzt', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6']
      : ['Now', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6'];
  const chartW = 600;
  const chartH = 200;
  const padL = 36;
  const padR = 24;
  const padT = 22;
  const padB = 28;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const getX = (idx: number) => padL + (idx / (fullAxisLabels.length - 1)) * plotW;
  const getY = (val: number) => padT + (1 - Math.max(0, Math.min(100, val)) / 100) * plotH;

  const activeCoords = currentStage.curvePoints.map((pt, idx) => ({
    x: getX(idx),
    y: getY(pt.value),
    value: pt.value,
    label: pt.monthLabel,
  }));

  const buildLinePath = (coords: Array<{ x: number; y: number }>) => {
    if (coords.length === 0) return '';
    if (coords.length === 1) {
      return `M ${coords[0].x} ${coords[0].y} L ${coords[0].x + 1} ${coords[0].y}`;
    }
    let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const cx = (prev.x + curr.x) / 2;
      d += ` C ${cx.toFixed(1)} ${prev.y.toFixed(1)}, ${cx.toFixed(1)} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }
    return d;
  };

  const buildAreaPath = (coords: Array<{ x: number; y: number }>) => {
    if (coords.length <= 1) return '';
    const lineD = buildLinePath(coords);
    const last = coords[coords.length - 1];
    const first = coords[0];
    const bottomY = (padT + plotH).toFixed(1);
    return `${lineD} L ${last.x.toFixed(1)} ${bottomY} L ${first.x.toFixed(1)} ${bottomY} Z`;
  };

  const linePath = buildLinePath(activeCoords);
  const areaPath = buildAreaPath(activeCoords);
  const baselineY = getY(baselineIndex);
  const activeEndPoint = activeCoords[activeCoords.length - 1];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="pt-10 border-t border-white/10 space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631]">
          {lang === 'de' ? 'SEO-Entwicklung' : 'SEO Growth Journey'}
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-neutral-400 shrink-0">
          <Info size={14} className="text-[#D4F631] shrink-0" />
          <span>
            {lang === 'de'
              ? 'Beispielverlauf ohne Garantie für bestimmte Suchpositionen'
              : 'Illustrative scenarios · No rank guarantees'}
          </span>
        </div>
      </div>

      {/* 3-Stage Tab Bar */}
      <div
        className="grid grid-cols-1 md:grid-cols-3 border-y border-white/10 divide-y md:divide-y-0 md:divide-x divide-white/10"
        role="tablist"
        aria-label={lang === 'de' ? 'Zeitraum für die SEO-Entwicklung auswählen' : 'SEO growth timeline stages'}
      >
        {stages.map((stage) => {
          const isActive = selectedStage === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedStage(stage.id)}
              className={`py-4 px-5 text-left transition-colors cursor-pointer relative ${
                isActive ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 left-0 right-0 h-[2px] bg-[#D4F631]" aria-hidden="true" />
              )}
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span
                  className={`font-mono text-xs font-bold tracking-wider ${
                    isActive ? 'text-[#D4F631]' : 'text-neutral-400'
                  }`}
                >
                  {stage.badge}
                </span>
                <span className="text-[11px] text-neutral-400">
                  {stage.isProjection
                    ? lang === 'de'
                      ? 'Beispiel'
                      : 'Illustrative'
                    : 'Live'}
                </span>
              </div>
              <div className={`text-base font-bold ${isActive ? 'text-white' : 'text-neutral-400'}`}>
                {stage.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Chart + Concise Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-neutral-200 flex items-center gap-2">
              <TrendingUp size={14} className="text-[#D4F631]" />
              <span>{lang === 'de' ? 'Sichtbarkeitsverlauf' : 'Visibility Trajectory'}</span>
            </span>
            <span className="text-neutral-400 font-mono text-[11px]">
              {currentStage.isProjection
                ? `${currentStage.badge} · ${lang === 'de' ? 'Beispiel' : 'Illustrative'}`
                : hasLiveAudit
                ? `${lang === 'de' ? 'HEUTE' : 'NOW'} · ${domain}`
                : lang === 'de'
                ? 'HEUTE'
                : 'NOW'}
            </span>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full h-auto overflow-visible"
            role="img"
            aria-label={
              lang === 'de'
                ? `Sichtbarkeitsverlauf für ${currentStage.badge} (${currentStage.label})`
                : `Visibility trajectory chart for ${currentStage.badge} (${currentStage.label})`
            }
          >
            <defs>
              <linearGradient id="lemonGrowthGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D4F631" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#D4F631" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {[25, 50, 75, 100].map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={y}
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 3}
                    textAnchor="end"
                    fill="#737373"
                    fontSize="10"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            <line
              x1={padL}
              x2={chartW - padR}
              y1={baselineY}
              y2={baselineY}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text
              x={chartW - padR}
              y={baselineY - 6}
              textAnchor="end"
              fill="#a3a3a3"
              fontSize="10"
              fontFamily="ui-monospace, SFMono-Regular, monospace"
            >
              Start ({baselineIndex})
            </text>

            {areaPath && (
              <motion.path
                key={`area-${selectedStage}-${baselineIndex}`}
                d={areaPath}
                fill="url(#lemonGrowthGradient)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              />
            )}

            <motion.path
              key={`line-${selectedStage}-${baselineIndex}`}
              d={linePath}
              fill="none"
              stroke="#D4F631"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            />

            {activeCoords.map((pt, i) => (
              <motion.circle
                key={`${selectedStage}-${pt.label}`}
                cx={pt.x}
                cy={pt.y}
                r={i === activeCoords.length - 1 ? 5.5 : 3.5}
                fill={i === activeCoords.length - 1 ? '#D4F631' : '#0A0A0A'}
                stroke="#D4F631"
                strokeWidth="2.2"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.28, delay: i * 0.06 }}
              />
            ))}

            {activeEndPoint && (
              <motion.text
                key={`badge-${selectedStage}-${baselineIndex}`}
                x={Math.min(chartW - padR - 4, activeEndPoint.x)}
                y={Math.max(14, activeEndPoint.y - 11)}
                textAnchor={activeEndPoint.x > chartW - 90 ? 'end' : 'middle'}
                fill="#D4F631"
                fontSize="11"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.18 }}
              >
                {currentStage.isProjection && lang === 'de' ? 'ca. ' : ''}
                {activeEndPoint.value}/100
                {currentStage.isProjection && lang !== 'de' ? ' est.' : ''}
              </motion.text>
            )}

            {fullAxisLabels.map((lbl, idx) => (
              <text
                key={lbl}
                x={getX(idx)}
                y={chartH - 8}
                textAnchor="middle"
                fill={idx < activeCoords.length ? '#e5e5e5' : '#525252'}
                fontSize="10"
                fontWeight={idx === activeCoords.length - 1 ? '700' : '500'}
                fontFamily="ui-monospace, SFMono-Regular, monospace"
              >
                {lbl}
              </text>
            ))}
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${lang}-${currentStage.id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="space-y-3"
            >
              <p className="text-xs font-semibold text-[#D4F631] flex items-center gap-1.5">
                <Sparkles size={13} className="shrink-0" />
                <span>{currentStage.playfulNote}</span>
              </p>

              <h4 className="text-2xl font-extrabold text-white leading-snug">
                {currentStage.title}
              </h4>

              <ul className="space-y-2 pt-1">
                {currentStage.highlights.map((item, idx) => (
                  <li key={idx} className="text-xs text-neutral-400 flex items-start gap-2">
                    <span className="text-[#D4F631] font-bold">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Compact Comparison Strip */}
      <div className="pt-5 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-neutral-400">
            {lang === 'de' ? 'Startwert' : 'Baseline'}
          </div>
          <div className="text-xl font-extrabold text-white tabular-nums mt-0.5">
            <AnimatedCounter value={baselineIndex} suffix="/100" />
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider text-neutral-400">
            {selectedStage === 'now'
              ? lang === 'de'
                ? 'Aktuell'
                : 'Current'
              : lang === 'de'
              ? 'Schätzung'
              : 'Projected'}
          </div>
          <div className="text-xl font-extrabold text-[#D4F631] tabular-nums mt-0.5">
            {currentStage.comparison.visibilityLabel}
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider text-neutral-400">
            {lang === 'de' ? 'Impressionen' : 'Impressions'}
          </div>
          <div className="text-base font-bold text-white mt-0.5">
            {currentStage.comparison.impressionsLabel}
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider text-neutral-400">
            {lang === 'de' ? 'Organische Klicks' : 'Organic Clicks'}
          </div>
          <div className="text-base font-bold text-white mt-0.5">
            {currentStage.comparison.clicksLabel}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
