/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import puppeteer from 'puppeteer';
import lighthouse, { desktopConfig, type Flags, type Result as LhrResult } from 'lighthouse';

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

// Serialize heavy Chromium Lighthouse runs cleanly to avoid container RAM spikes
let queueTail: Promise<void> = Promise.resolve();
const inflightAudits = new Map<string, Promise<DualLighthouseReport>>();

function enqueueChromiumTask<T>(task: () => Promise<T>): Promise<T> {
  const run = queueTail.then(task, task);
  queueTail = run.then(
    () => undefined,
    () => undefined
  );
  return run;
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
  lhr: LhrResult,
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

function buildEmptyStrategyReport(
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

function mapLhrToStrategyReport(
  strategy: 'mobile' | 'desktop',
  targetUrl: string,
  lhr: LhrResult
): LighthouseStrategyReport {
  const runtimeError = lhr.runtimeError?.message || null;
  const finalUrl = lhr.finalDisplayedUrl || lhr.finalUrl || targetUrl;

  const getCatScore = (key: LighthouseCategoryKey): number | null => {
    const raw = lhr.categories?.[key]?.score;
    return typeof raw === 'number' ? Math.round(raw * 100) : null;
  };

  const screenshotRaw = (
    lhr.audits?.['final-screenshot']?.details as { data?: string } | undefined
  )?.data;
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

  // Put severe performance / SEO failures first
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

async function runSingleStrategy(
  browser: Awaited<ReturnType<typeof puppeteer.launch>>,
  targetUrl: string,
  strategy: 'mobile' | 'desktop',
  assertPublicHost: (hostname: string) => Promise<boolean>
): Promise<LighthouseStrategyReport> {
  const page = await browser.newPage();
  try {
    const flags: Flags = {
      logLevel: 'error',
      output: 'json',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      maxWaitForFcp: 15000,
      maxWaitForLoad: 25000,
    };

    const config = strategy === 'desktop' ? desktopConfig : undefined;

    const runnerPromise = lighthouse(
      targetUrl,
      flags,
      config,
      page as unknown as Parameters<typeof lighthouse>[3]
    );

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`Lighthouse ${strategy} audit timed out.`)), 40000)
    );

    const runnerResult = await Promise.race([runnerPromise, timeoutPromise]);
    if (!runnerResult?.lhr) {
      return buildEmptyStrategyReport(strategy, targetUrl, 'Lighthouse returned no report.');
    }

    const report = mapLhrToStrategyReport(strategy, targetUrl, runnerResult.lhr);

    try {
      const finalHost = new URL(report.finalUrl).hostname;
      const ok = await assertPublicHost(finalHost);
      if (!ok) {
        return buildEmptyStrategyReport(strategy, targetUrl, 'Blocked non-public redirect target.');
      }
    } catch {
      return buildEmptyStrategyReport(strategy, targetUrl, 'Invalid final URL from browser.');
    }

    return report;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lighthouse browser run failed.';
    return buildEmptyStrategyReport(strategy, targetUrl, message);
  } finally {
    await page.close().catch(() => {});
  }
}

export async function runPageSpeedLighthouseAudit(
  targetUrl: string,
  assertPublicHost: (hostname: string) => Promise<boolean>
): Promise<DualLighthouseReport> {
  const existing = inflightAudits.get(targetUrl);
  if (existing) return existing;

  const promise = enqueueChromiumTask(async () => {
    const browser = await puppeteer.launch({
      headless: 'shell',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-first-run',
        '--host-resolver-rules=MAP localhost 0.0.0.0, MAP *.local 0.0.0.0, MAP 169.254.169.254 0.0.0.0',
      ],
    });

    try {
      const mobile = await runSingleStrategy(browser, targetUrl, 'mobile', assertPublicHost);
      const desktop = await runSingleStrategy(browser, targetUrl, 'desktop', assertPublicHost);
      return { mobile, desktop };
    } finally {
      await browser.close().catch(() => {});
    }
  }).finally(() => {
    inflightAudits.delete(targetUrl);
  });

  inflightAudits.set(targetUrl, promise);
  return promise;
}
