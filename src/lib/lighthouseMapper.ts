/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LighthouseMetricItem {
  id: 'fcp' | 'lcp' | 'tbt' | 'cls' | 'si' | 'ttfb';
  label: string;
  acronym: string;
  target: string;
  numericValue: number | null;
  displayValue: string;
  score: number | null;
  rating: 'good' | 'needs-improvement' | 'poor' | 'unknown';
}

export type LighthouseCategoryKey =
  | 'performance'
  | 'accessibility'
  | 'best-practices'
  | 'seo';

export interface LighthouseDiagnosticItem {
  id: string;
  category: LighthouseCategoryKey;
  group: 'insights' | 'diagnostics' | 'audit';
  title: string;
  description: string;
  displayValue: string | null;
  score: number | null;
  impact: 'fail' | 'warn';
}

export interface LighthouseStrategyReport {
  strategy: 'mobile' | 'desktop';
  finalUrl: string;
  fetchedAt: string;
  runtimeError: string | null;
  categories: {
    performance: number | null;
    accessibility: number | null;
    bestPractices: number | null;
    seo: number | null;
  };
  metrics: {
    fcp: LighthouseMetricItem;
    lcp: LighthouseMetricItem;
    tbt: LighthouseMetricItem;
    cls: LighthouseMetricItem;
    si: LighthouseMetricItem;
    ttfb: LighthouseMetricItem;
  };
  screenshotDataUrl: string | null;
  diagnostics: LighthouseDiagnosticItem[];
  passedAuditsCount: number;
  failedAuditsCount: number;
}

export interface DualLighthouseReport {
  mobile: LighthouseStrategyReport;
  desktop: LighthouseStrategyReport;
}

export interface RawLhrAudit {
  title?: string;
  description?: string;
  displayValue?: string;
  numericValue?: number;
  score?: number | null;
  details?: { data?: unknown } | unknown;
}

export interface RawLhrLike {
  finalDisplayedUrl?: string;
  finalUrl?: string;
  fetchTime?: string;
  runtimeError?: { message?: string } | null;
  categories?: Record<
    string,
    {
      score?: number | null;
      auditRefs?: Array<{ id: string; group?: string; weight?: number }>;
    }
  >;
  audits?: Record<string, RawLhrAudit>;
}

function stripMarkdownLinks(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function getMetricRating(
  id: LighthouseMetricItem['id'],
  score: number | null,
  numericValue: number | null
): LighthouseMetricItem['rating'] {
  if (id === 'ttfb') {
    if (numericValue === null) return 'unknown';
    if (numericValue <= 800) return 'good';
    if (numericValue <= 1800) return 'needs-improvement';
    return 'poor';
  }
  if (score === null) return 'unknown';
  if (score >= 0.9) return 'good';
  if (score >= 0.5) return 'needs-improvement';
  return 'poor';
}

function extractMetric(
  lhr: RawLhrLike,
  auditId: string,
  meta: Pick<LighthouseMetricItem, 'id' | 'label' | 'acronym' | 'target'>
): LighthouseMetricItem {
  const audit = lhr.audits?.[auditId];
  const numericValue = typeof audit?.numericValue === 'number' ? audit.numericValue : null;
  const score = typeof audit?.score === 'number' ? audit.score : null;

  let displayValue = audit?.displayValue ? audit.displayValue.replace(/\u00a0/g, ' ').trim() : '—';
  if (meta.id === 'ttfb') {
    if (numericValue !== null) {
      displayValue =
        numericValue >= 1000
          ? `${(numericValue / 1000).toFixed(2)} s`
          : `${Math.round(numericValue)} ms`;
    } else if (displayValue.startsWith('Root document took ')) {
      displayValue = displayValue.replace('Root document took ', '');
    }
  }

  return {
    ...meta,
    numericValue,
    displayValue,
    score,
    rating: getMetricRating(meta.id, score, numericValue),
  };
}

export function buildEmptyStrategyReport(
  strategy: 'mobile' | 'desktop',
  targetUrl: string,
  runtimeError: string
): LighthouseStrategyReport {
  const emptyMetric = (
    id: LighthouseMetricItem['id'],
    label: string,
    acronym: string,
    target: string
  ): LighthouseMetricItem => ({
    id,
    label,
    acronym,
    target,
    numericValue: null,
    displayValue: '—',
    score: null,
    rating: 'unknown',
  });

  return {
    strategy,
    finalUrl: targetUrl,
    fetchedAt: new Date().toISOString(),
    runtimeError,
    categories: {
      performance: null,
      accessibility: null,
      bestPractices: null,
      seo: null,
    },
    metrics: {
      fcp: emptyMetric('fcp', 'First Contentful Paint', 'FCP', '<= 1.8 s'),
      lcp: emptyMetric('lcp', 'Largest Contentful Paint', 'LCP', '<= 2.5 s'),
      tbt: emptyMetric('tbt', 'Total Blocking Time', 'TBT', '<= 200 ms'),
      cls: emptyMetric('cls', 'Cumulative Layout Shift', 'CLS', '<= 0.1'),
      si: emptyMetric('si', 'Speed Index', 'SI', '<= 3.4 s'),
      ttfb: emptyMetric('ttfb', 'Time to First Byte', 'TTFB', '<= 800 ms'),
    },
    screenshotDataUrl: null,
    diagnostics: [],
    passedAuditsCount: 0,
    failedAuditsCount: 0,
  };
}

export function mapLhrToStrategyReport(
  strategy: 'mobile' | 'desktop',
  targetUrl: string,
  lhr: RawLhrLike
): LighthouseStrategyReport {
  const runtimeError = lhr.runtimeError?.message || null;
  const finalUrl = lhr.finalDisplayedUrl || lhr.finalUrl || targetUrl;

  const getCatScore = (key: LighthouseCategoryKey): number | null => {
    const raw = lhr.categories?.[key]?.score;
    return typeof raw === 'number' ? Math.round(raw * 100) : null;
  };

  const screenshotDetails = lhr.audits?.['final-screenshot']?.details as
    | { data?: unknown }
    | undefined;
  const screenshotRaw = screenshotDetails?.data;
  const screenshotDataUrl =
    typeof screenshotRaw === 'string' && screenshotRaw.startsWith('data:image/')
      ? screenshotRaw
      : null;

  const diagnostics: LighthouseDiagnosticItem[] = [];
  const seenIds = new Set<string>();
  let passedCount = 0;
  let failedCount = 0;

  const catKeys: LighthouseCategoryKey[] = [
    'performance',
    'accessibility',
    'best-practices',
    'seo',
  ];

  for (const catKey of catKeys) {
    const cat = lhr.categories?.[catKey];
    if (!cat?.auditRefs) continue;

    for (const ref of cat.auditRefs) {
      if (ref.group === 'metrics' || ref.group === 'hidden') continue;
      const audit = lhr.audits?.[ref.id];
      if (!audit || audit.score === null || audit.score === undefined) continue;

      if (audit.score >= 0.9) {
        passedCount += 1;
        continue;
      }

      failedCount += 1;
      if (seenIds.has(ref.id)) continue;
      seenIds.add(ref.id);

      const group: LighthouseDiagnosticItem['group'] =
        ref.group === 'insights'
          ? 'insights'
          : ref.group === 'diagnostics'
          ? 'diagnostics'
          : 'audit';

      diagnostics.push({
        id: ref.id,
        category: catKey,
        group,
        title: audit.title || ref.id,
        description: stripMarkdownLinks(audit.description || ''),
        displayValue: audit.displayValue
          ? audit.displayValue.replace(/\u00a0/g, ' ').trim()
          : null,
        score: audit.score,
        impact: audit.score < 0.5 ? 'fail' : 'warn',
      });
    }
  }

  diagnostics.sort((a, b) => (a.score ?? 1) - (b.score ?? 1));

  return {
    strategy,
    finalUrl,
    fetchedAt: lhr.fetchTime || new Date().toISOString(),
    runtimeError,
    categories: {
      performance: getCatScore('performance'),
      accessibility: getCatScore('accessibility'),
      bestPractices: getCatScore('best-practices'),
      seo: getCatScore('seo'),
    },
    metrics: {
      fcp: extractMetric(lhr, 'first-contentful-paint', {
        id: 'fcp',
        label: 'First Contentful Paint',
        acronym: 'FCP',
        target: '<= 1.8 s',
      }),
      lcp: extractMetric(lhr, 'largest-contentful-paint', {
        id: 'lcp',
        label: 'Largest Contentful Paint',
        acronym: 'LCP',
        target: '<= 2.5 s',
      }),
      tbt: extractMetric(lhr, 'total-blocking-time', {
        id: 'tbt',
        label: 'Total Blocking Time',
        acronym: 'TBT',
        target: '<= 200 ms',
      }),
      cls: extractMetric(lhr, 'cumulative-layout-shift', {
        id: 'cls',
        label: 'Cumulative Layout Shift',
        acronym: 'CLS',
        target: '<= 0.1',
      }),
      si: extractMetric(lhr, 'speed-index', {
        id: 'si',
        label: 'Speed Index',
        acronym: 'SI',
        target: '<= 3.4 s',
      }),
      ttfb: extractMetric(lhr, 'server-response-time', {
        id: 'ttfb',
        label: 'Time to First Byte',
        acronym: 'TTFB',
        target: '<= 800 ms',
      }),
    },
    screenshotDataUrl,
    diagnostics: diagnostics.slice(0, 24),
    passedAuditsCount: passedCount,
    failedAuditsCount: failedCount,
  };
}
