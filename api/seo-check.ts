/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { IncomingMessage, ServerResponse } from 'http';
import { createRequire } from 'module';
import path from 'path';
import { pathToFileURL } from 'url';
import dnsSync from 'dns';
import dns from 'dns/promises';
import net from 'net';
import tls from 'tls';
import type { Flags } from 'lighthouse';

type LighthouseCategoryKey = 'performance' | 'accessibility' | 'best-practices' | 'seo';

interface LighthouseMetricItem {
  id: 'fcp' | 'lcp' | 'tbt' | 'cls' | 'si' | 'ttfb';
  label: string;
  acronym: string;
  target: string;
  numericValue: number | null;
  displayValue: string;
  score: number | null;
  rating: 'good' | 'needs-improvement' | 'poor' | 'unknown';
}

interface LighthouseDiagnosticItem {
  id: string;
  category: LighthouseCategoryKey;
  group: 'insights' | 'diagnostics' | 'audit';
  title: string;
  description: string;
  displayValue: string | null;
  score: number | null;
  impact: 'fail' | 'warn';
}

interface LighthouseStrategyReport {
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

interface DualLighthouseReport {
  mobile: LighthouseStrategyReport;
  desktop: LighthouseStrategyReport;
}

interface RawLhrAudit {
  title?: string;
  description?: string;
  displayValue?: string;
  numericValue?: number;
  score?: number | null;
  details?: { data?: unknown } | unknown;
}

interface RawLhrLike {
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

try {
  dnsSync.setDefaultResultOrder?.('ipv4first');
} catch {
  // Ignore if unsupported
}

const DESKTOP_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const MOBILE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

const SECOND_LEVEL_SUFFIXES = new Set([
  'co.uk',
  'org.uk',
  'me.uk',
  'gov.uk',
  'ac.uk',
  'net.uk',
  'com.au',
  'net.au',
  'org.au',
  'edu.au',
  'co.nz',
  'co.jp',
  'ne.jp',
  'or.jp',
  'com.br',
  'com.mx',
  'co.za',
  'co.in',
  'com.sg',
  'com.hk',
  'com.tr',
  'com.pl',
]);

function toRootDomain(hostname: string): string {
  const lower = hostname.toLowerCase().replace(/\.$/, '');
  const parts = lower.split('.');
  if (parts.length <= 2) return lower;
  const lastTwo = parts.slice(-2).join('.');
  if (SECOND_LEVEL_SUFFIXES.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    return (
      normalized === '::1' ||
      normalized.startsWith('fe80:') ||
      normalized.startsWith('fc') ||
      normalized.startsWith('fd')
    );
  }
  return true;
}

function normalizeTargetUrl(raw: string): URL | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 200) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname.includes('.') || parsed.hostname.endsWith('.local')) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function assertPublicHostname(hostname: string): Promise<boolean> {
  try {
    const lookupResults = await dns.lookup(hostname, { all: true });
    if (!lookupResults.length) return false;
    return !lookupResults.some((entry) => isPrivateIp(entry.address));
  } catch {
    return false;
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTagsToWords(html: string): string[] {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const source = bodyMatch ? bodyMatch[1] : html;
  const cleaned = source
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(cleaned)
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((w) => w.length >= 2);
}

function parseMetaContent(html: string, attr: 'name' | 'property', key: string): string {
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metaTags) {
    const keyRegex = new RegExp(`\\b${attr}=(?:["']${key}["']|${key}(?=[\\s/>]))`, 'i');
    if (keyRegex.test(tag)) {
      const contentMatch = tag.match(/\bcontent=(?:"([\s\S]*?)"|'([\s\S]*?)'|([^\s>]+))/i);
      const rawVal = contentMatch ? contentMatch[1] ?? contentMatch[2] ?? contentMatch[3] ?? '' : '';
      if (rawVal) return decodeHtmlEntities(rawVal);
    }
  }
  return '';
}

function parseLinkHref(html: string, rel: string): string {
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of linkTags) {
    const relRegex = new RegExp(
      `\\brel=(?:"[^"]*\\b${rel}\\b[^"]*"|'[^']*\\b${rel}\\b[^']*'|${rel}(?=[\\s/>]))`,
      'i'
    );
    if (relRegex.test(tag)) {
      const hrefMatch = tag.match(/\bhref=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
      const rawHref = hrefMatch ? hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '' : '';
      if (rawHref) return rawHref.trim();
    }
  }
  return '';
}

function extractJsonLdTypes(html: string): string[] {
  const types = new Set<string>();
  const regex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      const collect = (node: unknown) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          node.forEach(collect);
          return;
        }
        const record = node as Record<string, unknown>;
        const rawType = record['@type'];
        if (typeof rawType === 'string') types.add(rawType);
        if (Array.isArray(rawType)) {
          rawType.forEach((t) => {
            if (typeof t === 'string') types.add(t);
          });
        }
        if (Array.isArray(record['@graph'])) record['@graph'].forEach(collect);
      };
      collect(parsed);
    } catch {
      // Ignore malformed JSON-LD
    }
  }
  return Array.from(types);
}

async function fetchSafeWithRedirects(startUrl: string, timeoutMs: number, userAgent: string) {
  let currentUrl = startUrl;
  let hops = 0;
  const startTime = Date.now();

  while (hops <= 5) {
    const parsed = new URL(currentUrl);
    if (!(await assertPublicHostname(parsed.hostname))) {
      throw new Error('Blocked non-public redirect target.');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response: Response;
    try {
      response = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': userAgent,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        return {
          response,
          finalUrl: currentUrl,
          statusCode: response.status,
          ttfbMs: Date.now() - startTime,
        };
      }
      currentUrl = new URL(location, currentUrl).toString();
      hops += 1;
      continue;
    }

    return {
      response,
      finalUrl: currentUrl,
      statusCode: response.status,
      ttfbMs: Date.now() - startTime,
    };
  }

  throw new Error('Too many redirects.');
}

async function fetchTextSimple(url: string, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const parsed = new URL(url);
    if (!(await assertPublicHostname(parsed.hostname))) {
      return { ok: false, text: '' };
    }
    const resp = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LemonVisibilityAudit/2.0)',
        Accept: 'text/plain,application/xml,text/xml,*/*',
      },
    });
    const finalParsed = new URL(resp.url || url);
    if (!(await assertPublicHostname(finalParsed.hostname))) {
      return { ok: false, text: '' };
    }
    const text = resp.ok ? (await resp.text()).slice(0, 350_000) : '';
    return { ok: resp.ok, text };
  } catch {
    return { ok: false, text: '' };
  } finally {
    clearTimeout(timer);
  }
}

function inspectTlsCertificate(hostname: string) {
  return new Promise<{ issuer: string | null; daysRemaining: number | null }>((resolve) => {
    let settled = false;
    const finish = (res: { issuer: string | null; daysRemaining: number | null }) => {
      if (settled) return;
      settled = true;
      resolve(res);
    };

    const socket = tls.connect(
      { host: hostname, servername: hostname, port: 443, rejectUnauthorized: false },
      () => {
        try {
          const cert = socket.getPeerCertificate();
          const rawIssuer = cert?.issuer?.O || cert?.issuer?.CN;
          const issuer = Array.isArray(rawIssuer) ? rawIssuer[0] || null : rawIssuer || null;
          let daysRemaining: number | null = null;
          if (cert?.valid_to) {
            const expiryMs = Date.parse(cert.valid_to);
            if (!Number.isNaN(expiryMs)) {
              daysRemaining = Math.floor((expiryMs - Date.now()) / (1000 * 60 * 60 * 24));
            }
          }
          socket.destroy();
          finish({ issuer, daysRemaining });
        } catch {
          socket.destroy();
          finish({ issuer: null, daysRemaining: null });
        }
      }
    );

    socket.setTimeout(2500, () => {
      socket.destroy();
      finish({ issuer: null, daysRemaining: null });
    });

    socket.on('error', () => {
      socket.destroy();
      finish({ issuer: null, daysRemaining: null });
    });
  });
}

async function checkDnssecAd(rootDomain: string): Promise<boolean> {
  try {
    const resp = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(rootDomain)}&type=A`,
      {
        headers: { accept: 'application/dns-json' },
        signal: AbortSignal.timeout(2500),
      }
    );
    if (!resp.ok) return false;
    const json = (await resp.json()) as { AD?: boolean };
    return Boolean(json?.AD);
  } catch {
    return false;
  }
}

async function tryPsiApiWithKey(
  targetUrl: string,
  strategy: 'mobile' | 'desktop'
): Promise<LighthouseStrategyReport | null> {
  const apiKey = process.env.GOOGLE_PAGESPEED_API_KEY || process.env.PAGESPEED_API_KEY;
  if (!apiKey) return null;
  try {
    const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
    endpoint.searchParams.set('url', targetUrl);
    endpoint.searchParams.set('strategy', strategy);
    endpoint.searchParams.append('category', 'performance');
    endpoint.searchParams.append('category', 'accessibility');
    endpoint.searchParams.append('category', 'best-practices');
    endpoint.searchParams.append('category', 'seo');
    endpoint.searchParams.set('key', apiKey);

    const resp = await fetch(endpoint.toString(), { signal: AbortSignal.timeout(35000) });
    if (!resp.ok) return null;
    const json = (await resp.json()) as { lighthouseResult?: RawLhrLike };
    if (!json?.lighthouseResult) return null;
    return mapLhrToStrategyReport(strategy, targetUrl, json.lighthouseResult);
  } catch {
    return null;
  }
}

let warmServerlessBrowserPromise: Promise<import('puppeteer-core').Browser> | null = null;
const serverlessReportCache = new Map<
  string,
  { expiresAt: number; report: LighthouseStrategyReport }
>();
const SERVERLESS_CACHE_TTL_MS = 2 * 60 * 1000;

let activeServerlessContexts = 0;
const serverlessWaitQueue: Array<() => void> = [];

function acquireServerlessSlot<T>(task: () => Promise<T>): Promise<T> {
  return new Promise<void>((resolve) => {
    if (activeServerlessContexts < 1) {
      activeServerlessContexts += 1;
      resolve();
    } else {
      serverlessWaitQueue.push(() => {
        activeServerlessContexts += 1;
        resolve();
      });
    }
  }).then(async () => {
    try {
      return await task();
    } finally {
      activeServerlessContexts -= 1;
      const next = serverlessWaitQueue.shift();
      if (next) next();
    }
  });
}

async function getServerlessBrowser() {
  if (warmServerlessBrowserPromise) {
    try {
      const existing = await warmServerlessBrowserPromise;
      if (existing.connected) return existing;
    } catch {
      // Relaunch below
    }
    warmServerlessBrowserPromise = null;
  }

  warmServerlessBrowserPromise = (async () => {
    const [{ default: chromium }, { default: puppeteer }] = await Promise.all([
      import('@sparticuz/chromium'),
      import('puppeteer-core'),
    ]);
    // Skip extracting software WebGL tarballs so Chromium boots much faster on Vercel
    chromium.setGraphicsMode = false;
    const executablePath = await chromium.executablePath();
    const safeArgs = chromium.args.filter(
      (arg) => !arg.startsWith('--headless') && arg !== '--single-process'
    );
    const browser = await puppeteer.launch({
      executablePath,
      headless: 'shell',
      args: [
        ...safeArgs,
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-extensions',
        '--disable-background-networking',
        '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding',
        '--no-first-run',
        '--host-resolver-rules=MAP localhost 0.0.0.0, MAP *.local 0.0.0.0, MAP 169.254.169.254 0.0.0.0',
      ],
    });
    browser.once('disconnected', () => {
      warmServerlessBrowserPromise = null;
    });
    return browser;
  })().catch((err) => {
    warmServerlessBrowserPromise = null;
    throw err;
  });

  return warmServerlessBrowserPromise;
}

let warmLighthouseDepsPromise: Promise<void> | null = null;

/**
 * Lighthouse dynamically imports gatherers, audits, and helper packages via
 * computed paths in config-helpers.js, which @vercel/nft cannot statically walk.
 * Resolving/importing those runtime packages here ensures Vercel bundles them
 * and all of their transitive dependencies into /var/task/node_modules/.
 */
function preloadLighthouseRuntime(): Promise<void> {
  if (!warmLighthouseDepsPromise) {
    warmLighthouseDepsPromise = (async () => {
      const req = createRequire(pathToFileURL(path.join(process.cwd(), 'package.json')).href);
      try {
        req('http-link-header');
        req('js-library-detector');
        req.resolve('axe-core/axe.min.js');
        req.resolve('devtools-protocol/package.json');
        req.resolve('http-link-header/package.json');
        req.resolve('js-library-detector/library/libraries.js');
        req.resolve('third-party-web/dist/entities.json');
        req.resolve('third-party-web/dist/entities-nostats.json');
      } catch {
        // Ignore optional resolution failures
      }

      await Promise.allSettled([
        import('@formatjs/icu-messageformat-parser'),
        import('@paulirish/trace_engine'),
        import('@paulirish/trace_engine/models/trace/extras/ThirdParties.js'),
        import('ajv'),
        import('ajv-formats'),
        import('ajv-formats/dist/formats.js'),
        import('axe-core'),
        import('chrome-launcher'),
        import('csp_evaluator'),
        import('csp_evaluator/dist/csp.js'),
        import('csp_evaluator/dist/finding.js'),
        import('csp_evaluator/dist/lighthouse/lighthouse_checks.js'),
        import('csp_evaluator/dist/parser.js'),
        import('intl-messageformat'),
        import('lighthouse-logger'),
        import('lighthouse-stack-packs'),
        import('robots-parser'),
        import('speedline-core'),
        import('third-party-web'),
        import('third-party-web/nostats-subset.js'),
        import('tldts-icann'),
      ]);
    })();
  }
  return warmLighthouseDepsPromise;
}

async function runSparticuzLighthouse(
  targetUrl: string,
  strategies: Array<'mobile' | 'desktop'>
): Promise<Partial<Record<'mobile' | 'desktop', LighthouseStrategyReport>>> {
  const results: Partial<Record<'mobile' | 'desktop', LighthouseStrategyReport>> = {};
  const remaining: Array<'mobile' | 'desktop'> = [];

  await Promise.all(
    strategies.map(async (strat) => {
      const cacheKey = `${strat}:${targetUrl}`;
      const cached = serverlessReportCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        results[strat] = cached.report;
        return;
      }
      const psi = await tryPsiApiWithKey(targetUrl, strat);
      if (psi) {
        serverlessReportCache.set(cacheKey, {
          expiresAt: Date.now() + SERVERLESS_CACHE_TTL_MS,
          report: psi,
        });
        results[strat] = psi;
      } else {
        remaining.push(strat);
      }
    })
  );

  if (remaining.length === 0) return results;

  await preloadLighthouseRuntime();
  const { default: lighthouse, desktopConfig } = await import('lighthouse');

  for (const strategy of remaining) {
    await acquireServerlessSlot(async () => {
      const browser = await getServerlessBrowser();
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      try {
        const esbuildNameShim = 'globalThis.__name = globalThis.__name || ((t) => t);';
        await page.evaluateOnNewDocument(esbuildNameShim);
        await page.evaluate(esbuildNameShim);

        const flags: Flags = {
          logLevel: 'error',
          output: 'json',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
          disableStorageReset: true,
          disableFullPageScreenshot: true,
          maxWaitForFcp: 6500,
          maxWaitForLoad: 8500,
        };
        const config =
          strategy === 'desktop'
            ? {
                ...desktopConfig,
                settings: {
                  ...desktopConfig.settings,
                  pauseAfterFcpMs: 0,
                  pauseAfterLoadMs: 0,
                  networkQuietThresholdMs: 250,
                  cpuQuietThresholdMs: 250,
                },
              }
            : {
                extends: 'lighthouse:default',
                settings: {
                  pauseAfterFcpMs: 0,
                  pauseAfterLoadMs: 0,
                  networkQuietThresholdMs: 250,
                  cpuQuietThresholdMs: 250,
                },
              };

        const runnerResult = await Promise.race([
          lighthouse(
            targetUrl,
            flags,
            config,
            page as unknown as Parameters<typeof lighthouse>[3]
          ),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`Lighthouse ${strategy} audit timed out.`)), 48000)
          ),
        ]);

        if (!runnerResult?.lhr) {
          results[strategy] = buildEmptyStrategyReport(
            strategy,
            targetUrl,
            'Lighthouse returned no report.'
          );
          return;
        }

        const report = mapLhrToStrategyReport(
          strategy,
          targetUrl,
          runnerResult.lhr as unknown as RawLhrLike
        );
        try {
          const finalHost = new URL(report.finalUrl).hostname;
          if (!(await assertPublicHostname(finalHost))) {
            results[strategy] = buildEmptyStrategyReport(
              strategy,
              targetUrl,
              'Blocked non-public redirect target.'
            );
            return;
          }
        } catch {
          results[strategy] = buildEmptyStrategyReport(
            strategy,
            targetUrl,
            'Invalid final URL from browser.'
          );
          return;
        }

        serverlessReportCache.set(`${strategy}:${targetUrl}`, {
          expiresAt: Date.now() + SERVERLESS_CACHE_TTL_MS,
          report,
        });
        results[strategy] = report;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Lighthouse browser run failed.';
        if (/timed out|Protocol error|Target closed/i.test(message)) {
          warmServerlessBrowserPromise = null;
          browser.close().catch(() => {});
        }
        results[strategy] = buildEmptyStrategyReport(strategy, targetUrl, message);
      } finally {
        await Promise.race([page.close().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
        await Promise.race([
          context.close().catch(() => {}),
          new Promise((r) => setTimeout(r, 1500)),
        ]);
      }
    });
  }

  return results;
}

function sendJson(res: ServerResponse, statusCode: number, body: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
  const reqUrl = new URL(req.url || '/', 'http://localhost');
  const rawDomain = reqUrl.searchParams.get('domain') || '';
  const isMetaOnly = reqUrl.searchParams.get('mode') === 'meta';
  const strategyParam = reqUrl.searchParams.get('strategy');

  const parsedUrl = normalizeTargetUrl(rawDomain);
  if (!parsedUrl) {
    sendJson(res, 400, {
      error: 'Please enter a valid domain name (for example, yourbusiness.com).',
    });
    return;
  }

  const hostname = parsedUrl.hostname;
  if (!(await assertPublicHostname(hostname))) {
    sendJson(res, 404, {
      error: `We could not resolve "${hostname}" to a public website address. Double-check the domain spelling.`,
    });
    return;
  }

  // Dedicated fast single-strategy Lighthouse path (?strategy=mobile | ?strategy=desktop)
  if (strategyParam === 'mobile' || strategyParam === 'desktop') {
    const reports = await runSparticuzLighthouse(parsedUrl.toString(), [strategyParam]);
    const report =
      reports[strategyParam] ||
      buildEmptyStrategyReport(strategyParam, parsedUrl.toString(), 'Lighthouse report unavailable.');
    sendJson(res, 200, {
      domain: hostname,
      strategy: strategyParam,
      report,
    });
    return;
  }

  const auditedAt = new Date().toISOString();
  const rootDomain = toRootDomain(hostname);
  const resolvedIp = await dns
    .lookup(hostname)
    .then((r) => r.address)
    .catch(() => null);

  const fetchWithFallback = async (ua: string) => {
    try {
      return await fetchSafeWithRedirects(parsedUrl.toString(), 6000, ua);
    } catch {
      if (parsedUrl.protocol === 'https:') {
        try {
          return await fetchSafeWithRedirects(`http://${hostname}${parsedUrl.pathname}`, 5000, ua);
        } catch {
          return null;
        }
      }
      return null;
    }
  };

  const [
    lighthouseReports,
    tlsInfo,
    mxRecords,
    txtRecords,
    dmarcRecords,
    dnssecEnabled,
    desktopFetch,
    mobileFetch,
  ] = await Promise.all([
    isMetaOnly
      ? Promise.resolve(null)
      : runSparticuzLighthouse(parsedUrl.toString(), ['mobile', 'desktop']),
    inspectTlsCertificate(hostname),
    dns.resolveMx(rootDomain).catch(() => []),
    dns.resolveTxt(rootDomain).catch(() => []),
    dns.resolveTxt(`_dmarc.${rootDomain}`).catch(() => []),
    checkDnssecAd(rootDomain),
    fetchWithFallback(DESKTOP_UA),
    fetchWithFallback(MOBILE_UA),
  ]);

  const hasMx = mxRecords.length > 0;
  const flatTxt = txtRecords.flat().join(' ');
  const hasSpf = /v=spf1/i.test(flatTxt);
  const hasDmarc = /v=DMARC1/i.test(dmarcRecords.flat().join(' '));

  const lighthousePayload: DualLighthouseReport | undefined = lighthouseReports
    ? {
        mobile:
          lighthouseReports.mobile ||
          buildEmptyStrategyReport('mobile', parsedUrl.toString(), 'Mobile Lighthouse report unavailable.'),
        desktop:
          lighthouseReports.desktop ||
          buildEmptyStrategyReport('desktop', parsedUrl.toString(), 'Desktop Lighthouse report unavailable.'),
      }
    : undefined;

  if (!desktopFetch && !mobileFetch) {
    sendJson(res, 200, {
      domain: hostname,
      rootDomain,
      finalUrl: parsedUrl.toString(),
      auditedAt,
      resolvedIp,
      serverHeader: null,
      reachable: false,
      blocked: false,
      statusCode: 0,
      scores: {
        overall: null,
        seo: lighthousePayload?.mobile.categories.seo ?? null,
        mobile: lighthousePayload?.mobile.categories.performance ?? null,
        desktop: lighthousePayload?.desktop.categories.performance ?? null,
      },
      lighthouse: lighthousePayload,
      gradeLabel: 'Website Server Unreachable',
      summary: `DNS resolves "${hostname}", but the web server timed out on live HTTP requests.`,
      telemetry: {
        desktopMs: 0,
        mobileMs: 0,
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
        sslIssuer: tlsInfo.issuer,
        sslDaysLeft: tlsInfo.daysRemaining,
        hasEmailAuth: hasMx && (hasSpf || hasDmarc),
        hasMx,
        hasSpf,
        hasDmarc,
        dnssec: dnssecEnabled,
      },
      detectedTitle: null,
      detectedDescription: null,
      detectedH1: null,
    });
    return;
  }

  const primaryFetch = desktopFetch || mobileFetch!;
  const { response: dResp, finalUrl, statusCode: desktopStatus, ttfbMs: desktopMs } = primaryFetch;
  const finalOrigin = new URL(finalUrl).origin;
  const desktopCt = dResp.headers.get('content-type') || '';
  const serverHeader = dResp.headers.get('server') || null;
  const desktopHtml =
    desktopCt.includes('text/html') || desktopCt.includes('application/xhtml') || !desktopCt
      ? (await dResp.text()).slice(0, 500_000)
      : '';
  const mobileMs = mobileFetch ? mobileFetch.ttfbMs : desktopMs;

  const [robotsRes, sitemapRes] = await Promise.all([
    fetchTextSimple(`${finalOrigin}/robots.txt`, 2500),
    fetchTextSimple(`${finalOrigin}/sitemap.xml`, 2500),
  ]);

  let effectiveSitemap = sitemapRes;
  if (!effectiveSitemap.ok && robotsRes.ok) {
    const customSitemap = robotsRes.text.match(/^sitemap:\s*(https?:\/\/\S+)/im);
    if (customSitemap) {
      effectiveSitemap = await fetchTextSimple(customSitemap[1].trim(), 2500);
    }
  }

  const sitemapIsXml =
    effectiveSitemap.ok &&
    (/<urlset[\s>]/i.test(effectiveSitemap.text) || /<sitemapindex[\s>]/i.test(effectiveSitemap.text));
  const sitemapUrlCount = sitemapIsXml
    ? (effectiveSitemap.text.match(/<(url|sitemap)\b/gi) || []).length
    : 0;

  const titleMatch = desktopHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const detectedTitle = titleMatch ? decodeHtmlEntities(titleMatch[1]) : '';
  const detectedDescription = parseMetaContent(desktopHtml, 'name', 'description');
  const canonicalHref = parseLinkHref(desktopHtml, 'canonical');
  const htmlLangMatch = desktopHtml.match(/<html[^>]+lang=(?:"([^"]+)"|'([^']+)'|([a-zA-Z0-9-]+))/i);
  const detectedLang = htmlLangMatch
    ? (htmlLangMatch[1] ?? htmlLangMatch[2] ?? htmlLangMatch[3] ?? '').trim()
    : '';
  const h1Match = desktopHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const detectedH1 = h1Match ? decodeHtmlEntities(h1Match[1].replace(/<[^>]+>/g, ' ')) : '';
  const h2Matches = Array.from(desktopHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi));
  const h2Texts = h2Matches
    .map((m) => decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ' ')))
    .filter(Boolean);
  const wordCount = stripTagsToWords(desktopHtml).length;

  const imgTags = desktopHtml.match(/<img\b[^>]*>/gi) || [];
  const imgTotal = imgTags.length;
  const imgWithDims = imgTags.filter((t) => /\bwidth=/i.test(t) && /\bheight=/i.test(t)).length;
  const imgMissingDims = Math.max(0, imgTotal - imgWithDims);
  const imgMissingAlt = imgTags.filter((t) => {
    const m = t.match(/\balt=(?:"([^"]*)"|'([^']*)'|([^\s>]*))/i);
    const val = m ? (m[1] ?? m[2] ?? m[3] ?? '').trim() : '';
    return val.length === 0;
  }).length;
  const schemaTypes = extractJsonLdTypes(desktopHtml);

  const mobScore = lighthousePayload?.mobile.categories.performance ?? null;
  const deskScore = lighthousePayload?.desktop.categories.performance ?? null;
  const seoScore =
    lighthousePayload?.mobile.categories.seo ?? lighthousePayload?.desktop.categories.seo ?? null;

  sendJson(res, 200, {
    domain: hostname,
    rootDomain,
    finalUrl: lighthousePayload?.mobile.finalUrl || finalUrl,
    auditedAt,
    resolvedIp,
    serverHeader,
    reachable: desktopStatus > 0 && desktopStatus < 400,
    blocked: desktopStatus === 403 || desktopStatus === 429,
    statusCode: desktopStatus,
    scores: {
      overall:
        mobScore !== null && deskScore !== null && seoScore !== null
          ? Math.round((mobScore + deskScore + seoScore) / 3)
          : null,
      seo: seoScore,
      mobile: mobScore,
      desktop: deskScore,
    },
    lighthouse: lighthousePayload,
    gradeLabel: lighthousePayload ? 'Live PageSpeed Audit Complete' : 'Metadata & Server Check Complete',
    summary: lighthousePayload
      ? `Live check on ${hostname}: Mobile ${mobScore ?? '—'}/100 · Desktop ${deskScore ?? '—'}/100 · SEO ${seoScore ?? '—'}/100.`
      : `Live HTML, SSL & DNS check completed on ${hostname}.`,
    telemetry: {
      desktopMs,
      mobileMs,
      desktopKb: Math.round(Buffer.byteLength(desktopHtml, 'utf8') / 1024),
      mobileKb: Math.round(Buffer.byteLength(desktopHtml, 'utf8') / 1024),
      wordCount,
      h2Count: h2Matches.length,
      h2Sample: h2Texts.slice(0, 4),
      canonicalUrl: canonicalHref || null,
      detectedLang: detectedLang || null,
      imgTotal,
      imgMissingAlt,
      imgMissingDims,
      sitemapUrlCount,
      schemaTypes,
      sslIssuer: tlsInfo.issuer,
      sslDaysLeft: tlsInfo.daysRemaining,
      hasEmailAuth: hasMx && (hasSpf || hasDmarc),
      hasMx,
      hasSpf,
      hasDmarc,
      dnssec: dnssecEnabled,
    },
    detectedTitle: detectedTitle || null,
    detectedDescription: detectedDescription || null,
    detectedH1: detectedH1 || null,
  });
  } catch (err) {
    sendJson(res, 500, {
      error:
        err instanceof Error
          ? err.message
          : 'Live Lighthouse check encountered a server error.',
    });
  }
}
