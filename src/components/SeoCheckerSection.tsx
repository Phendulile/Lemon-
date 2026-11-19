/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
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
} from 'lucide-react';
import {
  buildEmptyStrategyReport,
  mapLhrToStrategyReport,
  type DualLighthouseReport,
  type LighthouseDiagnosticItem,
  type LighthouseMetricItem,
  type LighthouseStrategyReport,
  type RawLhrLike,
} from '../lib/lighthouseMapper.ts';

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
  psiNotice?: string | null;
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

function normalizeUrlForPsi(raw: string): { url: string; hostname: string } | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 200) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname.includes('.') || parsed.hostname.endsWith('.local')) return null;
    return { url: parsed.toString(), hostname: parsed.hostname };
  } catch {
    return null;
  }
}

async function fetchClientPsiStrategy(
  targetUrl: string,
  strategy: 'mobile' | 'desktop'
): Promise<LighthouseStrategyReport | null> {
  try {
    const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
    endpoint.searchParams.set('url', targetUrl);
    endpoint.searchParams.set('strategy', strategy);
    endpoint.searchParams.append('category', 'performance');
    endpoint.searchParams.append('category', 'accessibility');
    endpoint.searchParams.append('category', 'best-practices');
    endpoint.searchParams.append('category', 'seo');

    const resp = await fetch(endpoint.toString(), {
      signal: AbortSignal.timeout(45000),
    });
    if (!resp.ok) return null;
    const json = (await resp.json()) as { lighthouseResult?: RawLhrLike };
    if (!json?.lighthouseResult) return null;
    return mapLhrToStrategyReport(strategy, targetUrl, json.lighthouseResult);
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

function renderRatingShape(rating: LighthouseMetricItem['rating']) {
  const color = getMetricColor(rating);
  if (rating === 'good') {
    return (
      <span
        className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: color }}
        aria-label="Good"
      />
    );
  }
  if (rating === 'needs-improvement') {
    return (
      <span
        className="inline-block w-2.5 h-2.5 shrink-0"
        style={{ backgroundColor: color }}
        aria-label="Needs improvement"
      />
    );
  }
  if (rating === 'poor') {
    return (
      <svg width="11" height="10" viewBox="0 0 12 10" className="shrink-0" aria-label="Poor">
        <polygon points="6,0 12,10 0,10" fill={color} />
      </svg>
    );
  }
  return (
    <span
      className="inline-block w-2.5 h-2.5 rounded-full shrink-0 bg-neutral-600"
      aria-label="Unavailable"
    />
  );
}

const CATEGORY_LABEL: Record<LighthouseDiagnosticItem['category'], string> = {
  performance: 'Performance',
  accessibility: 'Accessibility',
  'best-practices': 'Best Practices',
  seo: 'SEO',
};

export const SeoCheckerSection: React.FC<SeoCheckerSectionProps> = () => {
  const [domainInput, setDomainInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<SeoAuditResult | null>(null);
  const [activeStrategy, setActiveStrategy] = useState<'mobile' | 'desktop'>('mobile');
  const [expandedDiagId, setExpandedDiagId] = useState<string | null>(null);

  const runCheck = async (targetDomain: string) => {
    const cleaned = targetDomain.trim();
    const parsedTarget = normalizeUrlForPsi(cleaned);
    if (!parsedTarget) {
      setErrorMsg('Enter a live domain or URL first (for example, example.com).');
      return;
    }

    setErrorMsg('');
    setLoading(true);
    setResult(null);
    setExpandedDiagId(null);

    try {
      // Run fast server metadata check (<1.5s) AND direct browser Google PageSpeed API (Mobile + Desktop) in parallel.
      // Calling Google PageSpeed directly from the browser eliminates serverless 10s timeouts on Vercel.
      const [metaRes, clientMobile, clientDesktop] = await Promise.all([
        safeFetchJsonApi(
          `/api/seo-check?domain=${encodeURIComponent(cleaned)}&mode=meta`,
          12000
        ),
        fetchClientPsiStrategy(parsedTarget.url, 'mobile'),
        fetchClientPsiStrategy(parsedTarget.url, 'desktop'),
      ]);

      if (!metaRes.ok && metaRes.data && typeof metaRes.data.error === 'string') {
        setErrorMsg(metaRes.data.error);
        return;
      }

      const metaAudit = metaRes.ok ? (metaRes.data as unknown as SeoAuditResult) : null;

      if (clientMobile || clientDesktop) {
        const mergedLighthouse: DualLighthouseReport = {
          mobile:
            clientMobile ||
            buildEmptyStrategyReport('mobile', parsedTarget.url, 'Mobile PageSpeed data unavailable.'),
          desktop:
            clientDesktop ||
            buildEmptyStrategyReport('desktop', parsedTarget.url, 'Desktop PageSpeed data unavailable.'),
        };

        const mobPerf = mergedLighthouse.mobile.categories.performance;
        const deskPerf = mergedLighthouse.desktop.categories.performance;
        const seoScore =
          mergedLighthouse.mobile.categories.seo ?? mergedLighthouse.desktop.categories.seo;

        setResult({
          domain: metaAudit?.domain || parsedTarget.hostname,
          rootDomain: metaAudit?.rootDomain,
          finalUrl:
            mergedLighthouse.mobile.finalUrl || metaAudit?.finalUrl || parsedTarget.url,
          auditedAt: metaAudit?.auditedAt || new Date().toISOString(),
          resolvedIp: metaAudit?.resolvedIp ?? null,
          serverHeader: metaAudit?.serverHeader ?? null,
          reachable: metaAudit?.reachable ?? true,
          blocked: metaAudit?.blocked ?? false,
          statusCode: metaAudit?.statusCode ?? 200,
          scores: {
            overall:
              mobPerf !== null && deskPerf !== null && seoScore !== null
                ? Math.round((mobPerf + deskPerf + seoScore) / 3)
                : null,
            seo: seoScore ?? metaAudit?.scores.seo ?? null,
            mobile: mobPerf ?? metaAudit?.scores.mobile ?? null,
            desktop: deskPerf ?? metaAudit?.scores.desktop ?? null,
          },
          lighthouse: mergedLighthouse,
          gradeLabel: 'Live PageSpeed Audit Complete',
          summary: `Google PageSpeed measured ${metaAudit?.domain || parsedTarget.hostname}: Mobile ${mobPerf ?? '—'}/100 · Desktop ${deskPerf ?? '—'}/100 · SEO ${seoScore ?? '—'}/100.`,
          telemetry: metaAudit?.telemetry ?? {
            desktopMs: Math.round(mergedLighthouse.desktop.metrics.ttfb.numericValue ?? 0),
            mobileMs: Math.round(mergedLighthouse.mobile.metrics.ttfb.numericValue ?? 0),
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
          detectedTitle: metaAudit?.detectedTitle ?? null,
          detectedDescription: metaAudit?.detectedDescription ?? null,
          detectedH1: metaAudit?.detectedH1 ?? null,
        });
        setActiveStrategy('mobile');
        return;
      }

      // Browser PSI unavailable/rate-limited -> fall back to backend full Lighthouse/PSI endpoint
      const fullRes = await safeFetchJsonApi(
        `/api/seo-check?domain=${encodeURIComponent(cleaned)}`,
        55000
      );

      if (fullRes.ok && fullRes.data) {
        const serverData = fullRes.data as unknown as SeoAuditResult;
        if (!serverData.lighthouse) {
          serverData.psiNotice =
            'Google PageSpeed Insights public API quota is temporarily busy for your network—showing live HTML, SEO, SSL & DNS telemetry below.';
        }
        setResult(serverData);
        setActiveStrategy('mobile');
        return;
      }

      if (!fullRes.ok && fullRes.data && typeof fullRes.data.error === 'string') {
        setErrorMsg(fullRes.data.error);
        return;
      }

      if (metaAudit) {
        metaAudit.psiNotice =
          'Google PageSpeed Insights timed out or rate-limited this request—showing live HTML, SEO, SSL & DNS telemetry below.';
        setResult(metaAudit);
        setActiveStrategy('mobile');
        return;
      }

      setErrorMsg(
        'Could not complete the live check right now. Verify the domain is online and try again.'
      );
    } catch {
      setErrorMsg(
        'Live check could not reach the target website right now. Please try again in a moment.'
      );
    } finally {
      setLoading(false);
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

  return (
    <section
      id="seo-check"
      className="scroll-mt-20 py-20 sm:py-28 px-6 sm:px-12 lg:px-20 border-t border-white/5 bg-[#070707]"
    >
      <div className="max-w-6xl mx-auto w-full space-y-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4F631]">
            Live Website Visibility Audit
          </div>
          <h2
            className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Real PageSpeed &amp; SEO check.
          </h2>
          <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl mx-auto">
            Runs real <strong className="text-white">Google Lighthouse</strong> across{' '}
            <strong className="text-white">Mobile</strong> &amp;{' '}
            <strong className="text-white">Desktop</strong> (Performance, Accessibility, Best
            Practices, SEO &amp; Core Web Vitals).
          </p>
        </div>

        {/* Search Card */}
        <div className="rounded-2xl border border-white/15 bg-[#0F0F0F] p-5 sm:p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Globe
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none"
              />
              <input
                type="text"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="Enter a web page URL or domain (e.g. example.com)"
                aria-label="Enter website domain or URL to run Mobile & Desktop Lighthouse audit"
                className="w-full pl-11 pr-4 py-4 rounded-xl bg-[#0A0A0A] border border-white/15 text-sm sm:text-base text-white placeholder-neutral-500 focus:outline-none focus:border-[#D4F631] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 rounded-xl bg-[#D4F631] text-[#0A0A0A] font-extrabold text-sm tracking-tight hover:bg-[#c4e622] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Search size={17} className="stroke-[2.5]" />
                  <span>Analyze</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Live Tests */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-400">
            <span>Try:</span>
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

          {loading && (
            <div className="mt-6 p-5 rounded-xl bg-[#0A0A0A] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-sm text-neutral-200">
                <Loader2 size={18} className="animate-spin text-[#D4F631] shrink-0" />
                <span>
                  Running live Google Lighthouse audit (Mobile &amp; Desktop) and server inspection...
                </span>
              </div>
              <span className="text-xs font-mono text-neutral-500 shrink-0">Usually ~8–20s</span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 p-4 rounded-xl bg-red-950/50 border border-red-800/70 text-red-200 text-xs sm:text-sm"
            >
              {errorMsg}
            </div>
          )}

          {/* PageSpeed Results */}
          {result && (
            <div className="mt-8 pt-8 border-t border-white/10 space-y-8">
              {/* Mobile | Desktop Switcher Bar (matching pagespeed.web.dev) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div
                  className="inline-flex p-1 rounded-xl bg-[#0A0A0A] border border-white/10 self-start"
                  role="tablist"
                  aria-label="Lighthouse device strategy"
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
                    <span>Mobile</span>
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
                    {result.statusCode > 0 ? `HTTP ${result.statusCode}` : 'No HTTP response'}
                  </span>
                </div>
              </div>

              {(activeReport?.runtimeError || result.psiNotice) && (
                <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-700/60 text-amber-200 text-xs sm:text-sm flex items-start gap-2.5">
                  <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-400" />
                  <div>
                    <span className="font-bold">
                      {activeReport?.runtimeError
                        ? `Lighthouse browser notice (${activeStrategy}): `
                        : 'PageSpeed Notice: '}
                    </span>
                    {activeReport?.runtimeError || result.psiNotice}
                  </div>
                </div>
              )}

              {/* 4 Lighthouse Score Rings: Performance, Accessibility, Best Practices, SEO */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {renderScoreRing(
                    'performance',
                    'Performance',
                    activeReport?.categories.performance ??
                      (activeStrategy === 'mobile' ? result.scores.mobile : result.scores.desktop),
                    activeStrategy === 'mobile' ? 'Moto G Power · Slow 4G' : 'Desktop · 1350×940',
                    Gauge
                  )}
                  {renderScoreRing(
                    'accessibility',
                    'Accessibility',
                    activeReport?.categories.accessibility ?? null,
                    'WCAG contrast & ARIA',
                    Accessibility
                  )}
                  {renderScoreRing(
                    'best-practices',
                    'Best Practices',
                    activeReport?.categories.bestPractices ?? null,
                    'HTTPS, security & console',
                    Sparkles
                  )}
                  {renderScoreRing(
                    'seo',
                    'SEO',
                    activeReport?.categories.seo ?? result.scores.seo,
                    `${result.telemetry.sitemapUrlCount} sitemap URLs`,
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
                        Metrics ({activeStrategy === 'mobile' ? 'Mobile' : 'Desktop'} Lighthouse)
                      </span>
                      <span className="text-[11px] font-mono text-neutral-500">
                        {activeReport.passedAuditsCount} passed · {activeReport.failedAuditsCount}{' '}
                        flagged audits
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
                            {renderRatingShape(m.rating)}
                          </div>
                          <div
                            className="text-xl sm:text-2xl font-extrabold tabular-nums tracking-tight"
                            style={{ color: getMetricColor(m.rating) }}
                          >
                            {m.displayValue}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-500 flex items-center justify-between">
                            <span>{m.acronym}</span>
                            <span>Target {m.target}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Captured Live Page Screenshot */}
                  <div className="lg:col-span-4 p-5 rounded-xl bg-[#0A0A0A] border border-white/10 flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                        Rendered View
                      </span>
                      <span className="text-[11px] font-mono text-neutral-500">
                        {activeStrategy === 'mobile' ? '412×823' : '1350×940'}
                      </span>
                    </div>

                    {activeReport.screenshotDataUrl ? (
                      <div className="flex-1 flex items-center justify-center rounded-lg bg-[#121212] border border-white/10 p-3 overflow-hidden">
                        <img
                          src={activeReport.screenshotDataUrl}
                          alt={`${activeStrategy} Lighthouse capture of ${result.domain}`}
                          className={`rounded border border-white/10 object-contain object-top ${
                            activeStrategy === 'mobile' ? 'max-h-56 w-auto' : 'w-full max-h-56'
                          }`}
                        />
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center justify-center rounded-lg bg-[#121212] border border-white/10 p-4 text-xs text-neutral-500 font-mono">
                        Screenshot unavailable
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Live Audit Receipt Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0A0A0A] border border-white/10 text-[11px] font-mono text-neutral-400">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>
                    <strong className="text-neutral-200">Origin IP:</strong>{' '}
                    {result.resolvedIp || 'Unresolved'}
                  </span>
                  {result.serverHeader && (
                    <span>
                      <strong className="text-neutral-200">Edge / Server:</strong>{' '}
                      {result.serverHeader}
                    </span>
                  )}
                  <span>
                    <strong className="text-neutral-200">Audited UTC:</strong>{' '}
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
                    <span>Verify on pagespeed.web.dev</span>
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
                      Diagnostics &amp; Insights (
                      {activeStrategy === 'mobile' ? 'Mobile' : 'Desktop'})
                    </span>
                    <span className="text-[11px] font-mono text-neutral-500">
                      {activeReport.diagnostics.length} actionable item
                      {activeReport.diagnostics.length === 1 ? '' : 's'}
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
                              <span className="hidden sm:inline text-[10px] font-mono text-neutral-500 uppercase shrink-0">
                                {CATEGORY_LABEL[diag.category]}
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
                                <ChevronUp size={14} className="text-neutral-500" />
                              ) : (
                                <ChevronDown size={14} className="text-neutral-500" />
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
                        Real Google Search Snippet Read From Live HTML
                      </span>
                      <span className="text-[11px] font-mono text-neutral-500">
                        Title: {result.detectedTitle ? `${result.detectedTitle.length} chars` : 'Missing'}
                        {result.telemetry.detectedLang ? ` · lang="${result.telemetry.detectedLang}"` : ''}
                      </span>
                    </div>

                    <div className="p-4 rounded-lg bg-[#121212] border border-white/5 space-y-1.5">
                      <div className="text-[11px] font-mono text-neutral-400 truncate">
                        {result.telemetry.canonicalUrl || result.finalUrl}
                      </div>
                      <div className="text-base font-bold text-[#D4F631] leading-snug">
                        {result.detectedTitle || 'Missing <title> tag — Google has no explicit headline'}
                      </div>
                      <p className="text-xs text-neutral-300 leading-relaxed">
                        {result.detectedDescription ||
                          'Missing <meta name="description"> tag — Google auto-generates random text instead.'}
                      </p>
                    </div>

                    {result.telemetry.h2Sample && result.telemetry.h2Sample.length > 0 && (
                      <div className="p-3 rounded-lg bg-[#121212] border border-white/5 text-[11px] space-y-1">
                        <span className="text-neutral-500 font-mono block">
                          Extracted Live H2 Headings ({result.telemetry.h2Count} total):
                        </span>
                        <div className="text-neutral-300 leading-relaxed">
                          {result.telemetry.h2Sample.join(' · ')}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 p-5 rounded-xl bg-[#0A0A0A] border border-white/10 space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D4F631] block">
                      Extracted Page, SSL &amp; DNS Facts
                    </span>

                    <div className="space-y-2.5 text-xs">
                      <div className="p-3 rounded-lg bg-[#121212] border border-white/5">
                        <span className="text-neutral-500 font-mono block mb-0.5">Detected H1 Heading</span>
                        <span className="text-neutral-200 font-medium break-words">
                          {result.detectedH1 || 'None found in raw HTML'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-3 rounded-lg bg-[#121212] border border-white/5">
                          <span className="text-neutral-500 font-mono block mb-0.5">Sitemap &amp; Schema</span>
                          <span className="text-neutral-200 font-bold block truncate">
                            {result.telemetry.sitemapUrlCount} URLs ·{' '}
                            {result.telemetry.schemaTypes.length > 0
                              ? result.telemetry.schemaTypes.slice(0, 2).join(', ')
                              : 'No JSON-LD'}
                          </span>
                        </div>
                        <div className="p-3 rounded-lg bg-[#121212] border border-white/5">
                          <span className="text-neutral-500 font-mono block mb-0.5">SSL Certificate</span>
                          <span className="text-neutral-200 font-bold truncate block">
                            {result.telemetry.sslIssuer || 'No SSL'}
                            {result.telemetry.sslDaysLeft != null
                              ? ` (${result.telemetry.sslDaysLeft}d)`
                              : ''}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-3 rounded-lg bg-[#121212] border border-white/5">
                          <span className="text-neutral-500 font-mono block mb-0.5">Unsized Images (CLS)</span>
                          <span className="text-neutral-200 font-bold tabular-nums">
                            {result.telemetry.imgTotal > 0
                              ? `${result.telemetry.imgMissingDims ?? 0} of ${result.telemetry.imgTotal} lack W/H`
                              : '0 <img> tags'}
                          </span>
                        </div>
                        <div className="p-3 rounded-lg bg-[#121212] border border-white/5">
                          <span className="text-neutral-500 font-mono block mb-0.5">DNS / Email Auth</span>
                          <span className="text-neutral-200 font-bold block truncate">
                            {[
                              result.telemetry.hasEmailAuth ? 'SPF/DMARC' : 'No Email Auth',
                              result.telemetry.dnssec ? 'DNSSEC' : 'No DNSSEC',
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
        </div>
      </div>
    </section>
  );
};
