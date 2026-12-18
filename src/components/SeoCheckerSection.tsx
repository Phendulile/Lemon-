/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  Search,
  Globe,
  Loader2,
  Smartphone,
  Monitor,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Gauge,
  Accessibility,
  Sparkles,
  AlertTriangle,
  FileSearch,
  ArrowRight,
  Check,
} from 'lucide-react';
import {
  buildEmptyStrategyReport,
  type DualLighthouseReport,
  type LighthouseDiagnosticItem,
  type LighthouseMetricItem,
  type LighthouseStrategyReport,
} from '../lib/lighthouseMapper.ts';
import { AnimatedCounter, LemonProgressRing } from './LemonProgress.tsx';
import { useLanguage } from '../i18n/LanguageContext.tsx';

const SeoGrowthJourney = lazy(() =>
  import('./SeoGrowthJourney.tsx').then((m) => ({ default: m.SeoGrowthJourney }))
);

interface SeoAuditResult {
  domain: string;
  rootDomain?: string;
  finalUrl: string;
  auditedAt?: string;
  resolvedIp?: string | null;
  serverHeader?: string | null;
  reachable: boolean;
  blocked?: boolean;
  statusCode: number;
  scores: {
    overall: number | null;
    seo: number | null;
    mobile: number | null;
    desktop: number | null;
  };
  lighthouse?: DualLighthouseReport;
  gradeLabel: string;
  summary: string;
  telemetry: {
    desktopMs: number;
    mobileMs: number;
    desktopKb: number;
    mobileKb: number;
    wordCount: number;
    h2Count: number;
    h2Sample?: string[];
    canonicalUrl?: string | null;
    detectedLang?: string | null;
    imgTotal: number;
    imgDecorative?: number;
    imgMissingAlt: number;
    imgMissingDims?: number;
    sitemapUrlCount: number;
    schemaTypes: string[];
    sslIssuer: string | null;
    sslDaysLeft: number | null;
    hasEmailAuth: boolean;
    hasMx?: boolean;
    hasSpf?: boolean;
    hasDmarc?: boolean;
    dnssec?: boolean;
  };
  detectedTitle: string | null;
  detectedDescription: string | null;
  detectedH1: string | null;
}

interface SeoCheckerSectionProps {
  onFixWithLemon?: (domain: string, findingsSummary: string) => void;
}

function normalizeInputTarget(raw: string): { url: string; hostname: string } | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 200 || /\s/.test(trimmed)) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const labels = parsed.hostname.split('.');
    if (
      labels.length < 2 ||
      labels.some((l) => !l) ||
      labels[labels.length - 1].length < 2 ||
      parsed.hostname.endsWith('.local')
    ) {
      return null;
    }
    return { url: parsed.toString(), hostname: parsed.hostname };
  } catch {
    return null;
  }
}

async function safeFetchJsonApi(
  url: string,
  timeoutMs: number
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> | null }> {
  try {
    const resp = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    const ct = resp.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      return { ok: false, status: resp.status, data: null };
    }
    const data = (await resp.json()) as Record<string, unknown>;
    return { ok: resp.ok, status: resp.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

function getLighthouseScoreColor(val: number | null): string {
  if (val == null) return '#9CA3AF';
  if (val >= 90) return '#0CCE6B';
  if (val >= 50) return '#FFA400';
  return '#FF4E42';
}

function getMetricColor(rating: LighthouseMetricItem['rating']): string {
  if (rating === 'good') return '#0CCE6B';
  if (rating === 'needs-improvement') return '#FFA400';
  if (rating === 'poor') return '#FF4E42';
  return '#9CA3AF';
}

function renderRatingShape(rating: LighthouseMetricItem['rating'], isDe: boolean) {
  const color = getMetricColor(rating);
  if (rating === 'good') {
    return (
      <span
        className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: color }}
        aria-label={isDe ? 'Gut' : 'Good'}
      />
    );
  }
  if (rating === 'needs-improvement') {
    return (
      <span
        className="inline-block w-2.5 h-2.5 shrink-0"
        style={{ backgroundColor: color }}
        aria-label={isDe ? 'Verbesserungswürdig' : 'Needs improvement'}
      />
    );
  }
  if (rating === 'poor') {
    return (
      <svg
        width="11"
        height="10"
        viewBox="0 0 12 10"
        className="shrink-0"
        aria-label={isDe ? 'Schwach' : 'Poor'}
      >
        <polygon points="6,0 12,10 0,10" fill={color} />
      </svg>
    );
  }
  return (
    <span
      className="inline-block w-2.5 h-2.5 rounded-full shrink-0 bg-neutral-600"
      aria-label={isDe ? 'Nicht verfügbar' : 'Unavailable'}
    />
  );
}

const CATEGORY_LABELS: Record<'en' | 'de', Record<LighthouseDiagnosticItem['category'], string>> = {
  en: {
    performance: 'Performance',
    accessibility: 'Accessibility',
    'best-practices': 'Best Practices',
    seo: 'SEO',
  },
  de: {
    performance: 'Leistung',
    accessibility: 'Barrierefreiheit',
    'best-practices': 'Best Practices',
    seo: 'SEO',
  },
};

const PLAYFUL_LOADING_MESSAGES: Record<'en' | 'de', readonly string[]> = {
  en: [
    'Google knows you exist... but can customers find you?',
    "Let's see how visible you really are!",
    'Your website is ready for some SEO love!',
    'Your competitors are getting clicks. What about you?',
  ],
  de: [
    'Google kennt Ihre Website – doch finden Kunden Sie auch?',
    'Wir prüfen die Ladezeiten und die wichtigsten SEO-Merkmale Ihrer Website …',
    'Wir sehen uns an, wie die Seiten aufgebaut sind und wie schnell sie laden …',
    'Die Prüfung läuft auf Mobilgeräten und Desktop-PCs.',
  ],
};

export const SeoCheckerSection: React.FC<SeoCheckerSectionProps> = () => {
  const { lang } = useLanguage();
  const isDe = lang === 'de';
  const categoryLabels = CATEGORY_LABELS[lang];
  const loadingMessages = PLAYFUL_LOADING_MESSAGES[lang];

  const [domainInput, setDomainInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lighthouseLoading, setLighthouseLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<SeoAuditResult | null>(null);
  const [activeStrategy, setActiveStrategy] = useState<'mobile' | 'desktop'>('mobile');
  const [expandedDiagId, setExpandedDiagId] = useState<string | null>(null);
  const [showFullTechnical, setShowFullTechnical] = useState(false);
  const [showGamePreview, setShowGamePreview] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const activeRunIdRef = React.useRef(0);

  useEffect(() => {
    if (!loading && !lighthouseLoading) return;
    const timer = window.setInterval(() => {
      setLoadingMsgIdx((prev) => (prev + 1) % loadingMessages.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [loading, lighthouseLoading, loadingMessages.length]);

  const runCheck = async (targetDomain: string) => {
    const cleaned = targetDomain.trim();
    const parsedTarget = normalizeInputTarget(cleaned);
    if (!parsedTarget) {
      setErrorMsg(
        isDe
          ? 'Bitte geben Sie eine gültige Webadresse ein (z. B. ihrunternehmen.de).'
          : 'Please enter a valid website URL or domain (for example, yourbusiness.com).'
      );
      return;
    }

    const runId = activeRunIdRef.current + 1;
    activeRunIdRef.current = runId;

    setErrorMsg('');
    setLoading(true);
    setLighthouseLoading(true);
    setLoadingMsgIdx(0);
    setResult(null);
    setExpandedDiagId(null);
    setShowFullTechnical(false);
    setShowGamePreview(false);

    const mergeIntoResult = (
      metaAudit: SeoAuditResult | null,
      mobileReport: LighthouseStrategyReport | null,
      desktopReport: LighthouseStrategyReport | null,
      isFinal: boolean
    ) => {
      if (activeRunIdRef.current !== runId) return;
      if (!metaAudit && !mobileReport && !desktopReport) return;

      setResult((prev) => {
        const baseMeta = metaAudit || prev;
        const nextMobile =
          mobileReport ??
          prev?.lighthouse?.mobile ??
          (isFinal
            ? buildEmptyStrategyReport(
                'mobile',
                parsedTarget.url,
                isDe
                  ? 'Der Lighthouse-Test für Mobilgeräte hat zu lange gedauert.'
                  : 'Mobile Lighthouse audit timed out.'
              )
            : null);
        const nextDesktop =
          desktopReport ??
          prev?.lighthouse?.desktop ??
          (isFinal
            ? buildEmptyStrategyReport(
                'desktop',
                parsedTarget.url,
                isDe
                  ? 'Der Lighthouse-Test für Desktop-PCs hat zu lange gedauert.'
                  : 'Desktop Lighthouse audit timed out.'
              )
            : null);

        const mergedLighthouse: DualLighthouseReport | undefined =
          nextMobile || nextDesktop
            ? {
                mobile:
                  nextMobile ||
                  buildEmptyStrategyReport(
                    'mobile',
                    parsedTarget.url,
                    isDe
                      ? 'Lighthouse prüft die mobile Ansicht …'
                      : 'Mobile Lighthouse check in progress...'
                  ),
                desktop:
                  nextDesktop ||
                  buildEmptyStrategyReport(
                    'desktop',
                    parsedTarget.url,
                    isDe
                      ? 'Lighthouse prüft die Desktop-Ansicht …'
                      : 'Desktop Lighthouse check in progress...'
                  ),
              }
            : prev?.lighthouse;

        const mobPerf = mergedLighthouse?.mobile.categories.performance ?? null;
        const deskPerf = mergedLighthouse?.desktop.categories.performance ?? null;
        const seoScore =
          mergedLighthouse?.mobile.categories.seo ??
          mergedLighthouse?.desktop.categories.seo ??
          baseMeta?.scores.seo ??
          null;

        const domainName = baseMeta?.domain || parsedTarget.hostname;
        const overall =
          mobPerf !== null && deskPerf !== null && seoScore !== null
            ? Math.round((mobPerf + deskPerf + seoScore) / 3)
            : null;

        return {
          domain: domainName,
          rootDomain: baseMeta?.rootDomain,
          finalUrl:
            (mergedLighthouse?.mobile.finalUrl && !mergedLighthouse.mobile.runtimeError
              ? mergedLighthouse.mobile.finalUrl
              : null) ||
            baseMeta?.finalUrl ||
            parsedTarget.url,
          auditedAt: baseMeta?.auditedAt || new Date().toISOString(),
          resolvedIp: baseMeta?.resolvedIp ?? null,
          serverHeader: baseMeta?.serverHeader ?? null,
          reachable: baseMeta?.reachable ?? true,
          blocked: baseMeta?.blocked ?? false,
          statusCode: baseMeta?.statusCode ?? 200,
          scores: {
            overall,
            seo: seoScore,
            mobile: mobPerf ?? baseMeta?.scores.mobile ?? null,
            desktop: deskPerf ?? baseMeta?.scores.desktop ?? null,
          },
          lighthouse: mergedLighthouse,
          gradeLabel: mergedLighthouse
            ? 'Live PageSpeed Audit Complete'
            : baseMeta?.gradeLabel || 'Metadata & Server Check Complete',
          summary:
            mergedLighthouse && (mobPerf !== null || deskPerf !== null)
              ? `Google Lighthouse measured ${domainName}: Mobile ${mobPerf ?? '—'}/100 · Desktop ${deskPerf ?? '—'}/100 · SEO ${seoScore ?? '—'}/100.`
              : baseMeta?.summary || `Live HTML, SSL & DNS check completed on ${domainName}.`,
          telemetry: baseMeta?.telemetry ?? {
            desktopMs: Math.round(mergedLighthouse?.desktop.metrics.ttfb.numericValue ?? 0),
            mobileMs: Math.round(mergedLighthouse?.mobile.metrics.ttfb.numericValue ?? 0),
            desktopKb: 0,
            mobileKb: 0,
            wordCount: 0,
            h2Count: 0,
            h2Sample: [],
            canonicalUrl: null,
            detectedLang: null,
            imgTotal: 0,
            imgMissingAlt: 0,
            imgMissingDims: 0,
            sitemapUrlCount: 0,
            schemaTypes: [],
            sslIssuer: null,
            sslDaysLeft: null,
            hasEmailAuth: false,
          },
          detectedTitle: baseMeta?.detectedTitle ?? null,
          detectedDescription: baseMeta?.detectedDescription ?? null,
          detectedH1: baseMeta?.detectedH1 ?? null,
        };
      });
    };

    try {
      const encoded = encodeURIComponent(cleaned);

      let metaAudit: SeoAuditResult | null = null;
      let mobileReport: LighthouseStrategyReport | null = null;
      let desktopReport: LighthouseStrategyReport | null = null;

      const metaPromise = safeFetchJsonApi(`/api/seo-meta?domain=${encoded}`, 22000).then((res) => {
        if (activeRunIdRef.current !== runId) return res;
        if (res.ok && res.data) {
          metaAudit = res.data as unknown as SeoAuditResult;
          mergeIntoResult(metaAudit, mobileReport, desktopReport, false);
          setLoading(false);
        }
        return res;
      });

      const fetchStrategyWithRetry = async (strategy: 'mobile' | 'desktop') => {
        const endpoint = `/api/seo-check?domain=${encoded}&strategy=${strategy}`;
        let res = await safeFetchJsonApi(endpoint, 58000);
        if (activeRunIdRef.current !== runId) return res;

        const firstReport = res.data?.report as LighthouseStrategyReport | undefined;
        const shouldRetry =
          !res.ok ||
          !firstReport ||
          Boolean(
            firstReport.runtimeError &&
              /timed out|failed|unavailable|Protocol error/i.test(firstReport.runtimeError)
          );

        if (shouldRetry) {
          await new Promise((r) => setTimeout(r, 350));
          if (activeRunIdRef.current !== runId) return res;
          res = await safeFetchJsonApi(endpoint, 58000);
          if (activeRunIdRef.current !== runId) return res;
        }

        const resolvedReport: LighthouseStrategyReport =
          res.ok && res.data?.report
            ? (res.data.report as LighthouseStrategyReport)
            : buildEmptyStrategyReport(
                strategy,
                parsedTarget.url,
                !isDe && typeof res.data?.error === 'string'
                  ? res.data.error
                  : res.status > 0
                  ? isDe
                    ? `${strategy === 'mobile' ? 'Der Test für Mobilgeräte' : 'Der Desktop-Test'} meldete den HTTP-Status ${res.status}.`
                    : `${strategy === 'mobile' ? 'Mobile' : 'Desktop'} audit returned HTTP ${res.status}.`
                  : isDe
                  ? `Der Lighthouse-Test für ${strategy === 'mobile' ? 'Mobilgeräte' : 'Desktop-PCs'} hat zu lange gedauert.`
                  : `${strategy === 'mobile' ? 'Mobile' : 'Desktop'} Lighthouse audit timed out.`
              );

        if (strategy === 'mobile') mobileReport = resolvedReport;
        else desktopReport = resolvedReport;
        mergeIntoResult(metaAudit, mobileReport, desktopReport, false);
        setLoading(false);
        return res;
      };

      const lighthouseSequencePromise = (async () => {
        await fetchStrategyWithRetry('mobile');
        if (activeRunIdRef.current !== runId) return;
        await fetchStrategyWithRetry('desktop');
      })();

      const [metaRes] = await Promise.all([metaPromise, lighthouseSequencePromise]);
      if (activeRunIdRef.current !== runId) return;

      if (!metaAudit && !mobileReport && !desktopReport) {
        if (!isDe && !metaRes.ok && metaRes.data && typeof metaRes.data.error === 'string') {
          setErrorMsg(metaRes.data.error);
        } else {
          setErrorMsg(
            isDe
              ? 'Die Prüfung konnte nicht abgeschlossen werden. Prüfen Sie, ob die Website erreichbar ist, und versuchen Sie es erneut.'
              : 'Could not complete the live check right now. Verify the domain is online and try again.'
          );
        }
        return;
      }

      mergeIntoResult(metaAudit, mobileReport, desktopReport, true);
    } catch {
      if (activeRunIdRef.current !== runId) return;
      setErrorMsg(
        isDe
          ? 'Die Website war für die Analyse gerade nicht erreichbar. Bitte versuchen Sie es gleich noch einmal.'
          : 'Live check could not reach the target website right now. Please try again in a moment.'
      );
    } finally {
      if (activeRunIdRef.current === runId) {
        setLoading(false);
        setLighthouseLoading(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCheck(domainInput);
  };

  const handleQuickExample = (sampleDomain: string) => {
    setDomainInput(sampleDomain);
    runCheck(sampleDomain);
  };

  const renderScoreRing = (
    key: string,
    label: string,
    score: number | null,
    subMetric: string,
    Icon: React.ComponentType<{ size?: number; className?: string }>
  ) => {
    const color = getLighthouseScoreColor(score);
    const radius = 34;
    const circ = 2 * Math.PI * radius;
    const offset =
      score != null ? circ * (1 - Math.max(0, Math.min(100, score)) / 100) : circ;

    return (
      <div
        key={key}
        className="p-4 sm:p-5 rounded-xl border bg-[#0A0A0A] border-white/10 flex flex-col items-center text-center space-y-2.5"
      >
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-300">
          <Icon size={13} className="text-[#D4F631]" />
          <span>{label}</span>
        </div>

        <div className="relative w-20 h-20 flex items-center justify-center">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 84 84">
            <circle
              cx="42"
              cy="42"
              r={radius}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="6.5"
              fill="none"
            />
            <circle
              cx="42"
              cy="42"
              r={radius}
              stroke={color}
              strokeWidth="6.5"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold text-white tabular-nums leading-none">
              {score != null ? score : '—'}
            </span>
          </div>
        </div>

        <div className="text-[11px] font-mono text-neutral-400 leading-snug">{subMetric}</div>
      </div>
    );
  };

  const activeReport: LighthouseStrategyReport | null = result?.lighthouse
    ? result.lighthouse[activeStrategy]
    : null;

  const metricList: LighthouseMetricItem[] = activeReport
    ? [
        activeReport.metrics.fcp,
        activeReport.metrics.lcp,
        activeReport.metrics.tbt,
        activeReport.metrics.cls,
        activeReport.metrics.si,
        activeReport.metrics.ttfb,
      ]
    : [];

  const liveSeoScore =
    result?.lighthouse?.mobile.categories.seo ??
    result?.lighthouse?.desktop.categories.seo ??
    result?.scores.seo ??
    null;
  const liveMobileScore =
    result?.lighthouse?.mobile.categories.performance ?? result?.scores.mobile ?? null;
  const liveDesktopScore =
    result?.lighthouse?.desktop.categories.performance ?? result?.scores.desktop ?? null;

  const availableHeadlineScores = [liveSeoScore, liveMobileScore, liveDesktopScore].filter(
    (v): v is number => typeof v === 'number'
  );
  const avgHeadlineScore =
    availableHeadlineScores.length > 0
      ? Math.round(
          availableHeadlineScores.reduce((sum, val) => sum + val, 0) /
            availableHeadlineScores.length
        )
      : 68;

  const playfulResultHeadline = (() => {
    if (!result) return '';
    if (liveSeoScore !== null && liveSeoScore >= 90 && (liveMobileScore ?? 90) >= 85) {
      return isDe
        ? 'Ihre Website lädt schnell und schneidet bei der technischen Prüfung gut ab. Das sind gute Voraussetzungen für mehr Anfragen.'
        : 'Solid speed and technical health—now let’s turn clicks into regular customers.';
    }
    if ((liveMobileScore ?? 100) < 65 || (liveSeoScore ?? 100) < 75) {
      return isDe
        ? 'Die Ergebnisse zeigen, wo Sie Ladezeiten verkürzen und die Voraussetzungen für bessere Sichtbarkeit verbessern können.'
        : 'Your website called. It wants more visibility!';
    }
    return isDe
      ? 'Die Grundlagen stimmen. Die Analyse zeigt, wo sich Ihre Website noch verbessern lässt.'
      : 'Google knows you exist... but can customers find you?';
  })();

  return (
    <section
      id="seo-check"
      className="scroll-mt-20 py-16 sm:py-20 lg:py-28 px-5 sm:px-10 lg:px-20 border-t border-white/5 bg-[#070707]"
    >
      <div className="max-w-5xl mx-auto w-full space-y-7 sm:space-y-8">
        {/* Clean Centered Header matching Image 2 */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631]">
            {isDe ? 'Website-Analyse' : 'Live Website Visibility Audit'}
          </div>
          <h2
            className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {isDe ? 'Wie gut ist Ihre Website wirklich?' : 'Real PageSpeed & SEO check.'}
          </h2>
        </div>

        {/* Main Audit Card */}
        <div className="rounded-2xl border border-white/15 bg-[#0F0F0F] p-5 sm:p-8 shadow-2xl space-y-6">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-3 sm:gap-4 flex-1">
              <button
                type="button"
                onClick={() => {
                  if (!result && !loading) {
                    setShowGamePreview((prev) => !prev);
                  }
                }}
                aria-label={
                  isDe
                    ? 'Beispiel zur SEO-Entwicklung ein- oder ausblenden'
                    : 'Toggle Is Your Website Winning the Google Game preview'
                }
                className={`shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F631] ${
                  !result && !loading ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <LemonProgressRing
                  mode={loading || lighthouseLoading ? 'scanning' : result ? 'ready' : 'idle'}
                  progress={result ? avgHeadlineScore : 68}
                  size="sm"
                />
              </button>

              <div className="relative flex-1 min-w-0">
                <Globe
                  size={18}
                  className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none"
                />
                <input
                  type="url"
                  value={domainInput}
                  onChange={(e) => {
                    setDomainInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder={
                    isDe
                      ? 'Webadresse eingeben (z. B. beispiel.de)'
                      : 'Enter website URL (e.g. example.com)'
                  }
                  aria-label={
                    isDe
                      ? 'Webadresse für die Website-Analyse eingeben'
                      : 'Enter website URL to check SEO and performance'
                  }
                  className="w-full pl-10 sm:pl-11 pr-3.5 sm:pr-4 py-3.5 sm:py-4 rounded-xl bg-[#0A0A0A] border border-white/15 text-sm sm:text-base text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-7 py-4 rounded-xl bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-tight hover:bg-[#c4e622] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>{isDe ? 'Wird geprüft …' : 'Pulling...'}</span>
                </>
              ) : (
                <>
                  <Search size={16} />
                  <span>{isDe ? 'Analysieren' : 'Analyze'}</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Live Tests & Interactive Game Link */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-400">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span>{isDe ? 'Beispiele:' : 'Try:'}</span>
              {['example.com', 'stripe.com', 'wikipedia.org'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickExample(sample)}
                  className="text-neutral-200 hover:text-[#D4F631] underline underline-offset-4 cursor-pointer font-mono disabled:opacity-50"
                >
                  {sample}
                </button>
              ))}
            </div>

            {!result && (
              <button
                type="button"
                onClick={() => setShowGamePreview((prev) => !prev)}
                aria-expanded={showGamePreview}
                className={`transition-colors inline-flex items-center gap-1.5 cursor-pointer font-semibold underline underline-offset-4 ${
                  showGamePreview ? 'text-[#D4F631]' : 'text-neutral-200 hover:text-[#D4F631]'
                }`}
              >
                <span>
                  {isDe
                    ? 'Wie sich die Sichtbarkeit bei Google entwickeln kann'
                    : 'Is Your Website Winning the Google Game?'}
                </span>
                <ArrowRight
                  size={13}
                  className={`transition-transform ${showGamePreview ? 'rotate-90' : ''}`}
                />
              </button>
            )}
          </div>

          {loading && (
            <div className="py-4 border-y border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-bold text-[#D4F631]">
                {loadingMessages[loadingMsgIdx]}
              </div>
              <span className="text-xs font-mono text-[#D4F631] shrink-0">
                {isDe ? 'Live-Daten werden abgerufen …' : 'Pulling live data...'}
              </span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-950/50 border border-red-800/70 text-red-200 text-xs sm:text-sm"
            >
              {errorMsg}
            </div>
          )}

          {!result && !loading && showGamePreview && (
            <div className="pt-8 border-t border-white/10 space-y-6">
              <div className="space-y-1.5">
                <div className="text-xs font-mono uppercase tracking-wider text-[#D4F631]">
                  {isDe
                    ? 'Wie sich die Sichtbarkeit bei Google entwickeln kann'
                    : 'Is Your Website Winning the Google Game?'}
                </div>
                <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
                  {isDe
                    ? 'Dieses Beispiel zeigt, wie sich die Sichtbarkeit einer Website bei Google in sechs Monaten entwickeln kann.'
                    : "Your website might look amazing, but can people actually find it on Google? Let's find out!"}
                </p>
              </div>
              <Suspense fallback={null}>
                <SeoGrowthJourney
                  domain={null}
                  seoScore={null}
                  mobileScore={null}
                  desktopScore={null}
                  sitemapCount={0}
                  hasSchema={false}
                />
              </Suspense>
            </div>
          )}

          {/* Inside Analyzed View: "Is Your Website Winning the Google Game?" */}
          {result && (
            <div className="pt-8 border-t border-white/10 space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#D4F631]">
                    {isDe
                      ? `Website-Analyse · ${result.domain}`
                      : `Is Your Website Winning the Google Game? · ${result.domain}`}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-snug">
                    {playfulResultHeadline}
                  </h3>
                </div>

                {lighthouseLoading && (
                  <div className="inline-flex items-center gap-2 text-xs text-[#D4F631] font-mono shrink-0">
                    <Loader2 size={14} className="animate-spin text-[#D4F631]" />
                    <span>
                      {result.lighthouse?.mobile
                        ? isDe
                          ? 'Lighthouse prüft die Desktop-Ansicht …'
                          : 'Pulling Desktop Lighthouse...'
                        : isDe
                        ? 'Lighthouse prüft die mobile Ansicht …'
                        : 'Pulling Mobile Lighthouse...'}
                    </span>
                  </div>
                )}
              </div>

              {/* 4 Open Hairline Columns */}
              <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-white/10 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
                <div className="py-5 lg:pr-6 space-y-2">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span className="font-semibold text-neutral-200">
                      {isDe ? 'SEO-Sichtbarkeit' : 'SEO Visibility'}
                    </span>
                    <Search size={14} className="text-[#D4F631]" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                    {liveSeoScore !== null ? (
                      <>
                        <AnimatedCounter value={liveSeoScore} />
                        <span className="text-sm font-normal text-neutral-400"> / 100</span>
                      </>
                    ) : (
                      <span className="text-base font-bold text-[#D4F631] inline-flex items-center gap-2">
                        <Loader2 size={15} className="animate-spin" />
                        <span>{isDe ? 'Wird geprüft …' : 'Pulling...'}</span>
                      </span>
                    )}
                  </div>
                  <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                    {liveSeoScore !== null ? (
                      <div
                        className="h-full rounded-full bg-[#D4F631] transition-all duration-700"
                        style={{ width: `${liveSeoScore}%` }}
                      />
                    ) : (
                      <div className="h-full w-2/5 rounded-full bg-[#D4F631]/80 animate-scan-bar" />
                    )}
                  </div>
                  <p className="text-xs text-neutral-400">
                    {result.detectedTitle
                      ? isDe
                        ? 'Seitentitel und Metadaten erkannt'
                        : 'Title & metadata live'
                      : isDe
                      ? 'Seitentitel fehlt'
                      : 'Missing title tag'}
                  </p>
                </div>

                <div className="py-5 lg:px-6 space-y-2">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span className="font-semibold text-neutral-200">
                      {isDe ? 'Ladezeit auf Mobilgeräten' : 'Mobile Speed'}
                    </span>
                    <Smartphone size={14} className="text-[#D4F631]" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                    {liveMobileScore !== null ? (
                      <>
                        <AnimatedCounter value={liveMobileScore} />
                        <span className="text-sm font-normal text-neutral-400"> / 100</span>
                      </>
                    ) : (
                      <span className="text-base font-bold text-[#D4F631] inline-flex items-center gap-2">
                        <Loader2 size={15} className="animate-spin" />
                        <span>{isDe ? 'Wird geprüft …' : 'Pulling...'}</span>
                      </span>
                    )}
                  </div>
                  <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                    {liveMobileScore !== null ? (
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${liveMobileScore}%`,
                          backgroundColor: getLighthouseScoreColor(liveMobileScore),
                        }}
                      />
                    ) : (
                      <div
                        className="h-full w-2/5 rounded-full bg-[#D4F631]/80 animate-scan-bar"
                        style={{ animationDelay: '0.2s' }}
                      />
                    )}
                  </div>
                  <p className="text-xs text-neutral-400">
                    {result.telemetry.mobileMs > 0
                      ? isDe
                        ? `${result.telemetry.mobileMs} ms Antwortzeit`
                        : `${result.telemetry.mobileMs} ms response`
                      : isDe
                      ? 'Lighthouse für Mobilgeräte'
                      : 'Mobile Lighthouse'}
                  </p>
                </div>

                <div className="py-5 lg:px-6 space-y-2">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span className="font-semibold text-neutral-200">
                      {isDe ? 'Ladezeit auf Desktop-PCs' : 'Desktop Speed'}
                    </span>
                    <Monitor size={14} className="text-[#D4F631]" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                    {liveDesktopScore !== null ? (
                      <>
                        <AnimatedCounter value={liveDesktopScore} />
                        <span className="text-sm font-normal text-neutral-400"> / 100</span>
                      </>
                    ) : (
                      <span className="text-base font-bold text-[#D4F631] inline-flex items-center gap-2">
                        <Loader2 size={15} className="animate-spin" />
                        <span>{isDe ? 'Wird geprüft …' : 'Pulling...'}</span>
                      </span>
                    )}
                  </div>
                  <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                    {liveDesktopScore !== null ? (
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${liveDesktopScore}%`,
                          backgroundColor: getLighthouseScoreColor(liveDesktopScore),
                        }}
                      />
                    ) : (
                      <div
                        className="h-full w-2/5 rounded-full bg-[#D4F631]/80 animate-scan-bar"
                        style={{ animationDelay: '0.4s' }}
                      />
                    )}
                  </div>
                  <p className="text-xs text-neutral-400">
                    {result.telemetry.desktopMs > 0
                      ? isDe
                        ? `${result.telemetry.desktopMs} ms Antwortzeit`
                        : `${result.telemetry.desktopMs} ms response`
                      : isDe
                      ? 'Lighthouse für Desktop-PCs'
                      : 'Desktop Lighthouse'}
                  </p>
                </div>

                <div className="py-5 lg:pl-6 space-y-2">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span className="font-semibold text-neutral-200">
                      {isDe ? 'Indexierung' : 'Indexed Clues'}
                    </span>
                    <FileSearch size={14} className="text-[#D4F631]" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                    <AnimatedCounter value={result.telemetry.sitemapUrlCount} />
                    <span className="text-sm font-normal text-neutral-400"> URLs</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D4F631] transition-all duration-700"
                      style={{
                        width: `${result.telemetry.sitemapUrlCount > 0 ? 85 : result.telemetry.schemaTypes.length > 0 ? 55 : 22}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-neutral-400">
                    {result.telemetry.schemaTypes.length > 0
                      ? `Schema: ${result.telemetry.schemaTypes.slice(0, 2).join(', ')}`
                      : isDe
                      ? 'Keine strukturierten Daten in JSON-LD erkannt'
                      : 'No JSON-LD schema yet'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setShowFullTechnical((prev) => !prev)}
                  className="text-xs font-bold text-neutral-200 hover:text-[#D4F631] transition-colors inline-flex items-center gap-2 cursor-pointer underline underline-offset-4"
                >
                  <span>
                    {showFullTechnical
                      ? isDe
                        ? 'Technische Details ausblenden'
                        : 'Hide technical audit'
                      : isDe
                      ? 'Technische Details anzeigen'
                      : 'Full technical audit'}
                  </span>
                  {showFullTechnical ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                <span className="text-xs text-neutral-400">
                  {isDe
                    ? 'Suchpositionen und Klickzahlen finden Sie in der Google Search Console.'
                    : 'Live keyword positions & clicks require Google Search Console.'}
                </span>
              </div>

              {showFullTechnical && (
                <div className="space-y-8 pt-2">
                  {/* Mobile | Desktop Switcher Bar (matching pagespeed.web.dev) */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div
                      className="inline-flex p-1 rounded-xl bg-[#0A0A0A] border border-white/10 self-start"
                      role="tablist"
                      aria-label={isDe ? 'Lighthouse-Gerätetyp' : 'Lighthouse device strategy'}
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeStrategy === 'mobile'}
                        onClick={() => {
                          setActiveStrategy('mobile');
                          setExpandedDiagId(null);
                        }}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          activeStrategy === 'mobile'
                            ? 'bg-[#D4F631] text-[#0A0A0A]'
                            : 'text-neutral-300 hover:text-white'
                        }`}
                      >
                        <Smartphone size={15} />
                    <span>{isDe ? 'Mobil' : 'Mobile'}</span>
                    {result.lighthouse?.mobile.categories.performance != null && (
                      <span
                        className={`font-mono text-xs px-1.5 py-0.5 rounded ${
                          activeStrategy === 'mobile'
                            ? 'bg-black/15 text-[#0A0A0A]'
                            : 'bg-white/10 text-neutral-200'
                        }`}
                      >
                        {result.lighthouse.mobile.categories.performance}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeStrategy === 'desktop'}
                    onClick={() => {
                      setActiveStrategy('desktop');
                      setExpandedDiagId(null);
                    }}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      activeStrategy === 'desktop'
                        ? 'bg-[#D4F631] text-[#0A0A0A]'
                        : 'text-neutral-300 hover:text-white'
                    }`}
                  >
                    <Monitor size={15} />
                    <span>Desktop</span>
                    {result.lighthouse?.desktop.categories.performance != null && (
                      <span
                        className={`font-mono text-xs px-1.5 py-0.5 rounded ${
                          activeStrategy === 'desktop'
                            ? 'bg-black/15 text-[#0A0A0A]'
                            : 'bg-white/10 text-neutral-200'
                        }`}
                      >
                        {result.lighthouse.desktop.categories.performance}
                      </span>
                    )}
                  </button>
                </div>

                <div className="text-xs font-mono text-neutral-400 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-white font-bold">{result.finalUrl}</span>
                  <span>·</span>
                  <span>
                    {result.statusCode > 0
                      ? `HTTP ${result.statusCode}`
                      : isDe
                      ? 'Keine HTTP-Antwort'
                      : 'No HTTP response'}
                  </span>
                </div>
              </div>

              {lighthouseLoading && (
                <div className="p-3.5 rounded-xl bg-[#0A0A0A] border border-white/10 flex items-center justify-between gap-3 text-xs text-neutral-300">
                  <div className="flex items-center gap-2.5">
                    <Loader2 size={14} className="animate-spin text-[#D4F631] shrink-0" />
                    <span>
                      {isDe
                        ? 'Google Lighthouse misst die Core Web Vitals für Mobilgeräte und Desktop-PCs …'
                        : 'Measuring Mobile & Desktop Google Lighthouse Core Web Vitals...'}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-400 hidden sm:inline">
                    {isDe ? 'Live-Messung' : 'Live Chromium'}
                  </span>
                </div>
              )}

              {activeReport?.runtimeError && !lighthouseLoading && (
                <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-700/60 text-amber-200 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-400" />
                    <div>
                      <span className="font-bold">
                        {isDe
                          ? `Lighthouse-Hinweis (${activeStrategy === 'mobile' ? 'Mobil' : 'Desktop'}): `
                          : `Lighthouse browser notice (${activeStrategy}): `}
                      </span>
                      {activeReport.runtimeError}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const target = result?.finalUrl || domainInput;
                      if (!target) return;
                      const runId = activeRunIdRef.current;
                      setLighthouseLoading(true);
                      const res = await safeFetchJsonApi(
                        `/api/seo-check?domain=${encodeURIComponent(target)}&strategy=${activeStrategy}`,
                        58000
                      );
                      if (activeRunIdRef.current === runId && res.ok && res.data?.report) {
                        const retried = res.data.report as LighthouseStrategyReport;
                        setResult((prev) => {
                          if (!prev?.lighthouse) return prev;
                          const updatedLighthouse: DualLighthouseReport = {
                            ...prev.lighthouse,
                            [activeStrategy]: retried,
                          };
                          const mobPerf = updatedLighthouse.mobile.categories.performance ?? null;
                          const deskPerf = updatedLighthouse.desktop.categories.performance ?? null;
                          const seoScore =
                            updatedLighthouse.mobile.categories.seo ??
                            updatedLighthouse.desktop.categories.seo ??
                            prev.scores.seo;
                          return {
                            ...prev,
                            lighthouse: updatedLighthouse,
                            scores: {
                              ...prev.scores,
                              mobile: mobPerf ?? prev.scores.mobile,
                              desktop: deskPerf ?? prev.scores.desktop,
                              seo: seoScore,
                              overall:
                                mobPerf !== null && deskPerf !== null && seoScore !== null
                                  ? Math.round((mobPerf + deskPerf + seoScore) / 3)
                                  : prev.scores.overall,
                            },
                          };
                        });
                      }
                      if (activeRunIdRef.current === runId) {
                        setLighthouseLoading(false);
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-500/40 text-amber-100 text-xs font-bold cursor-pointer whitespace-nowrap self-start sm:self-auto"
                  >
                    {isDe
                      ? `${activeStrategy === 'mobile' ? 'Mobil' : 'Desktop'}-Check wiederholen`
                      : `Retry ${activeStrategy} check`}
                  </button>
                </div>
              )}

              {/* 4 Lighthouse Score Rings: Performance, Accessibility, Best Practices, SEO */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {renderScoreRing(
                    'performance',
                    isDe ? 'Leistung' : 'Performance',
                    activeReport?.categories.performance ??
                      (activeStrategy === 'mobile' ? result.scores.mobile : result.scores.desktop),
                    activeStrategy === 'mobile'
                      ? isDe
                        ? 'Moto G Power · Langsames 4G'
                        : 'Moto G Power · Slow 4G'
                      : 'Desktop · 1350×940',
                    Gauge
                  )}
                  {renderScoreRing(
                    'accessibility',
                    isDe ? 'Barrierefreiheit' : 'Accessibility',
                    activeReport?.categories.accessibility ?? null,
                    isDe ? 'Farbkontraste nach WCAG und ARIA-Attribute' : 'WCAG contrast & ARIA',
                    Accessibility
                  )}
                  {renderScoreRing(
                    'best-practices',
                    'Best Practices',
                    activeReport?.categories.bestPractices ?? null,
                    isDe ? 'HTTPS, Sicherheit & Konsole' : 'HTTPS, security & console',
                    Sparkles
                  )}
                  {renderScoreRing(
                    'seo',
                    'SEO',
                    activeReport?.categories.seo ?? result.scores.seo,
                    `${result.telemetry.sitemapUrlCount} ${isDe ? 'Sitemap-URLs' : 'sitemap URLs'}`,
                    Search
                  )}
                </div>

                {/* PageSpeed Score Legend */}
                <div className="flex flex-wrap items-center justify-center gap-6 pt-1 text-[11px] font-mono text-neutral-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF4E42]" />
                    <span>0–49</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-[#FFA400]" />
                    <span>50–89</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0CCE6B]" />
                    <span>90–100</span>
                  </span>
                </div>
              </div>

              {/* Metrics (Core Web Vitals) + Live Viewport Screenshot */}
              {activeReport && !activeReport.runtimeError && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <div className="lg:col-span-8 p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#D4F631]">
                        {isDe
                          ? `Messwerte (Lighthouse ${activeStrategy === 'mobile' ? 'Mobil' : 'Desktop'})`
                          : `Metrics (${activeStrategy === 'mobile' ? 'Mobile' : 'Desktop'} Lighthouse)`}
                      </span>
                      <span className="text-[11px] font-mono text-neutral-400">
                        {isDe
                          ? `${activeReport.passedAuditsCount} bestanden · ${activeReport.failedAuditsCount} Hinweise`
                          : `${activeReport.passedAuditsCount} passed · ${activeReport.failedAuditsCount} flagged audits`}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {metricList.map((m) => (
                        <div
                          key={m.id}
                          className="p-3.5 rounded-lg bg-[#121212] border border-white/5 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-neutral-300 font-medium truncate">
                              {m.label}
                            </span>
                            {renderRatingShape(m.rating, isDe)}
                          </div>
                          <div
                            className="text-xl sm:text-2xl font-extrabold tabular-nums tracking-tight"
                            style={{ color: getMetricColor(m.rating) }}
                          >
                            {m.displayValue}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-400 flex items-center justify-between">
                            <span>{m.acronym}</span>
                            <span>{isDe ? `Ziel ${m.target}` : `Target ${m.target}`}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Captured Live Page Screenshot */}
                  <div className="lg:col-span-4 p-5 rounded-xl bg-[#0A0A0A] border border-white/10 flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                        {isDe ? 'Seitenansicht' : 'Rendered View'}
                      </span>
                      <span className="text-[11px] font-mono text-neutral-400">
                        {activeStrategy === 'mobile' ? '412×823' : '1350×940'}
                      </span>
                    </div>

                    {activeReport.screenshotDataUrl ? (
                      <div className="flex-1 flex items-center justify-center rounded-lg bg-[#121212] border border-white/10 p-3 overflow-hidden">
                        <img
                          src={activeReport.screenshotDataUrl}
                          alt={
                            isDe
                              ? `${activeStrategy === 'mobile' ? 'Mobile Vorschau' : 'Desktop-Vorschau'} von ${result.domain}`
                              : `${activeStrategy} Lighthouse capture of ${result.domain}`
                          }
                          className={`rounded border border-white/10 object-contain object-top ${
                            activeStrategy === 'mobile' ? 'max-h-56 w-auto' : 'w-full max-h-56'
                          }`}
                        />
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center justify-center rounded-lg bg-[#121212] border border-white/10 p-4 text-xs text-neutral-400 font-mono">
                        {isDe ? 'Vorschau nicht verfügbar' : 'Screenshot unavailable'}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Live Audit Receipt Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0A0A0A] border border-white/10 text-[11px] font-mono text-neutral-400">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>
                    <strong className="text-neutral-200">{isDe ? 'Server-IP:' : 'Origin IP:'}</strong>{' '}
                    {result.resolvedIp || (isDe ? 'Nicht aufgelöst' : 'Unresolved')}
                  </span>
                  {result.serverHeader && (
                    <span>
                      <strong className="text-neutral-200">Edge / Server:</strong>{' '}
                      {result.serverHeader}
                    </span>
                  )}
                  <span>
                    <strong className="text-neutral-200">{isDe ? 'Geprüft (UTC):' : 'Audited UTC:'}</strong>{' '}
                    {result.auditedAt ? result.auditedAt.replace('T', ' ').slice(0, 19) : 'Live'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(result.finalUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-neutral-300 hover:text-[#D4F631] underline underline-offset-4"
                  >
                    <span>{isDe ? 'Auf pagespeed.web.dev prüfen' : 'Verify on pagespeed.web.dev'}</span>
                    <ExternalLink size={11} />
                  </a>
                  <a
                    href={`https://mxtoolbox.com/SuperTool.aspx?action=mx%3a${encodeURIComponent(result.rootDomain || result.domain)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-neutral-300 hover:text-[#D4F631] underline underline-offset-4"
                  >
                    <span>MXToolbox DNS</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>

              {/* Lighthouse Diagnostics & Insights */}
              {activeReport && activeReport.diagnostics.length > 0 && (
                <div className="p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D4F631]">
                      {isDe ? 'Prüfergebnisse und Hinweise' : 'Diagnostics & Insights'} (
                      {activeStrategy === 'mobile' ? (isDe ? 'Mobil' : 'Mobile') : 'Desktop'})
                    </span>
                    <span className="text-[11px] font-mono text-neutral-400">
                      {isDe
                        ? `${activeReport.diagnostics.length} ${activeReport.diagnostics.length === 1 ? 'Optimierungspunkt' : 'Optimierungspunkte'}`
                        : `${activeReport.diagnostics.length} actionable item${activeReport.diagnostics.length === 1 ? '' : 's'}`}
                    </span>
                  </div>

                  <div className="divide-y divide-white/5 rounded-lg border border-white/5 bg-[#121212] overflow-hidden">
                    {activeReport.diagnostics.map((diag) => {
                      const isOpen = expandedDiagId === diag.id;
                      return (
                        <div key={diag.id} className="text-xs">
                          <button
                            type="button"
                            onClick={() => setExpandedDiagId(isOpen ? null : diag.id)}
                            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-2 h-2 rounded-full shrink-0 ${
                                  diag.impact === 'fail' ? 'bg-[#FF4E42]' : 'bg-[#FFA400]'
                                }`}
                              />
                              <span className="font-semibold text-neutral-100 truncate">
                                {diag.title}
                              </span>
                              <span className="hidden sm:inline text-[10px] font-mono text-neutral-400 uppercase shrink-0">
                                {categoryLabels[diag.category]}
                              </span>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              {diag.displayValue && (
                                <span
                                  className="font-mono text-[11px] font-semibold"
                                  style={{
                                    color: diag.impact === 'fail' ? '#FF4E42' : '#FFA400',
                                  }}
                                >
                                  {diag.displayValue}
                                </span>
                              )}
                              {isOpen ? (
                                <ChevronUp size={14} className="text-neutral-400" />
                              ) : (
                                <ChevronDown size={14} className="text-neutral-400" />
                              )}
                            </div>
                          </button>

                          {isOpen && diag.description && (
                            <div className="px-4 pb-3 pt-0.5 text-neutral-400 leading-relaxed pl-8.5">
                              {diag.description}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Raw Extracted Homepage Evidence */}
              {result.reachable && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#D4F631]">
                        {isDe
                          ? 'Google-Suchvorschau (aus dem aktuellen HTML)'
                          : 'Real Google Search Snippet Read From Live HTML'}
                      </span>
                      <span className="text-[11px] font-mono text-neutral-400">
                        {isDe ? 'Titel:' : 'Title:'}{' '}
                        {result.detectedTitle
                          ? `${result.detectedTitle.length} ${isDe ? 'Zeichen' : 'chars'}`
                          : isDe
                          ? 'Fehlt'
                          : 'Missing'}
                        {result.telemetry.detectedLang ? ` · lang="${result.telemetry.detectedLang}"` : ''}
                      </span>
                    </div>

                    <div className="p-4 rounded-lg bg-[#121212] border border-white/5 space-y-1.5">
                      <div className="text-[11px] font-mono text-neutral-400 truncate">
                        {result.telemetry.canonicalUrl || result.finalUrl}
                      </div>
                      <div className="text-base font-bold text-[#D4F631] leading-snug">
                        {result.detectedTitle ||
                          (isDe
                            ? 'Im HTML fehlt der Seitentitel (<title>).'
                            : 'Missing <title> tag — Google has no explicit headline')}
                      </div>
                      <p className="text-xs text-neutral-300 leading-relaxed">
                        {result.detectedDescription ||
                          (isDe
                            ? 'Die Meta-Beschreibung fehlt. Google kann einen Textauszug der Seite anzeigen.'
                            : 'Missing <meta name="description"> tag — Google auto-generates random text instead.')}
                      </p>
                    </div>

                    {result.telemetry.h2Sample && result.telemetry.h2Sample.length > 0 && (
                      <div className="p-3 rounded-lg bg-[#121212] border border-white/5 text-[11px] space-y-1">
                        <span className="text-neutral-400 font-mono block">
                          {isDe
                            ? `Erkannte H2-Überschriften (${result.telemetry.h2Count} insgesamt):`
                            : `Extracted Live H2 Headings (${result.telemetry.h2Count} total):`}
                        </span>
                        <div className="text-neutral-300 leading-relaxed">
                          {result.telemetry.h2Sample.join(' · ')}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D4F631] block">
                      {isDe ? 'Angaben zu Seite, SSL und DNS' : 'Extracted Page, SSL & DNS Facts'}
                    </span>

                    <div className="space-y-2.5 text-xs">
                      <div className="p-3 rounded-lg bg-[#121212] border border-white/5">
                        <span className="text-neutral-400 font-mono block mb-0.5">
                          {isDe ? 'Erkannte H1-Überschrift' : 'Detected H1 Heading'}
                        </span>
                        <span className="text-neutral-200 font-medium break-words">
                          {result.detectedH1 || (isDe ? 'Keine vorhanden' : 'None found in raw HTML')}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-3 rounded-lg bg-[#121212] border border-white/5">
                          <span className="text-neutral-400 font-mono block mb-0.5">Sitemap &amp; Schema</span>
                          <span className="text-neutral-200 font-bold block truncate">
                            {result.telemetry.sitemapUrlCount} URLs ·{' '}
                            {result.telemetry.schemaTypes.length > 0
                              ? result.telemetry.schemaTypes.slice(0, 2).join(', ')
                              : isDe
                              ? 'Kein JSON-LD'
                              : 'No JSON-LD'}
                          </span>
                        </div>
                        <div className="p-3 rounded-lg bg-[#121212] border border-white/5">
                          <span className="text-neutral-400 font-mono block mb-0.5">
                            {isDe ? 'SSL-Zertifikat' : 'SSL Certificate'}
                          </span>
                          <span className="text-neutral-200 font-bold truncate block">
                            {result.telemetry.sslIssuer || (isDe ? 'Kein SSL' : 'No SSL')}
                            {result.telemetry.sslDaysLeft != null
                              ? ` (${result.telemetry.sslDaysLeft}${isDe ? ' Tage' : 'd'})`
                              : ''}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-3 rounded-lg bg-[#121212] border border-white/5">
                          <span className="text-neutral-400 font-mono block mb-0.5">
                            {isDe ? 'Bilder ohne Größenangabe (CLS)' : 'Unsized Images (CLS)'}
                          </span>
                          <span className="text-neutral-200 font-bold tabular-nums">
                            {result.telemetry.imgTotal > 0
                              ? isDe
                                ? `${result.telemetry.imgMissingDims ?? 0} von ${result.telemetry.imgTotal} ohne Breiten- oder Höhenangabe`
                                : `${result.telemetry.imgMissingDims ?? 0} of ${result.telemetry.imgTotal} lack W/H`
                              : isDe
                              ? '0 <img>-Tags'
                              : '0 <img> tags'}
                          </span>
                        </div>
                        <div className="p-3 rounded-lg bg-[#121212] border border-white/5">
                          <span className="text-neutral-400 font-mono block mb-0.5">DNS / E-Mail-Auth</span>
                          <span className="text-neutral-200 font-bold block truncate">
                            {[
                              result.telemetry.hasEmailAuth
                                ? 'SPF/DMARC'
                                : isDe
                                ? 'Keine E-Mail-Authentifizierung'
                                : 'No Email Auth',
                              result.telemetry.dnssec ? 'DNSSEC' : isDe ? 'Kein DNSSEC' : 'No DNSSEC',
                            ].join(' · ')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
                </div>
              )}

              {lighthouseLoading && liveSeoScore === null && (
                <div className="pt-6 border-t border-white/10 flex items-center gap-3 text-sm text-neutral-300">
                  <Loader2 size={16} className="animate-spin text-[#D4F631] shrink-0" />
                  <span>
                    {isDe ? 'Live-Ladezeiten und SEO-Werte werden abgerufen …' : 'Pulling live speed & SEO scores...'}
                  </span>
                </div>
              )}

              {(liveSeoScore !== null || !lighthouseLoading) && (
                <Suspense fallback={null}>
                  <SeoGrowthJourney
                    domain={result.domain}
                    seoScore={liveSeoScore}
                    mobileScore={liveMobileScore}
                    desktopScore={liveDesktopScore}
                    sitemapCount={result.telemetry.sitemapUrlCount}
                    hasSchema={result.telemetry.schemaTypes.length > 0}
                  />
                </Suspense>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <p className="text-center text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl mx-auto">
            {isDe ? (
              <>
                Die Analyse prüft Ihre Website live mit <strong className="text-white">Google Lighthouse</strong> für{' '}
                <strong className="text-white">Mobilgeräte</strong> und{' '}
                <strong className="text-white">Desktop-PCs</strong> . Sie erhalten Messwerte zu Leistung, Barrierefreiheit, Best Practices, SEO und den Core Web Vitals.
              </>
            ) : (
              <>
                Runs real <strong className="text-white">Google Lighthouse</strong> across{' '}
                <strong className="text-white">Mobile</strong> &amp;{' '}
                <strong className="text-white">Desktop</strong> (Performance, Accessibility, Best
                Practices, SEO &amp; Core Web Vitals).
              </>
            )}
          </p>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {(isDe
              ? [
                  'SEO-Check & Keyword-Strategie',
                  'Crawling und Indexierung',
                  'Titel, Überschriften & interne Links',
                  'Ladezeiten & Search Console im Blick',
                ]
              : [
                  'SEO audits & keyword mapping',
                  'Crawlability & indexing fixes',
                  'Titles, headings & internal links',
                  'Speed & Search Console tracking',
                ]
            ).map((point) => (
              <li
                key={point}
                className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-white/10 bg-[#0F0F0F] text-xs sm:text-sm text-neutral-200"
              >
                <Check size={14} className="text-[#D4F631] shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
