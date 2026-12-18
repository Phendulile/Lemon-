/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import 'dotenv/config';
import express from 'express';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import dnsSync from 'dns';
import dns from 'dns/promises';
import net from 'net';
import tls from 'tls';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import contactHandler from './api/contact.ts';
import seoMetaHandler from './api/seo-meta.ts';
let lighthouseModulePromise: Promise<typeof import('./lighthouseAudit.ts')> | null = null;
const loadLighthouseModule = () => {
  if (!lighthouseModulePromise) {
    lighthouseModulePromise = import('./lighthouseAudit.ts').catch((err) => {
      lighthouseModulePromise = null;
      throw err;
    });
  }
  return lighthouseModulePromise;
};

try {
  dnsSync.setDefaultResultOrder?.('ipv4first');
} catch {
  // Ignore if unsupported
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

type AuditPillar = 'SEO' | 'Mobile' | 'Desktop' | 'Domain';

interface SeoCheckItem {
  id: string;
  pillar: AuditPillar;
  label: string;
  passed: boolean;
  status: 'pass' | 'warn' | 'fail';
  points: number;
  maxPoints: number;
  detail: string;
  whyItMatters: string;
}

interface TlsInspectResult {
  valid: boolean;
  issuer: string | null;
  daysRemaining: number | null;
  error: string | null;
}

interface RedirectFetchResult {
  response: Response;
  finalUrl: string;
  hops: number;
  statusCode: number;
  ttfbMs: number;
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

const INDEX_TTL_MS = 24 * 60 * 60 * 1000;
const MAJESTIC_CACHE_FILE = path.join(os.tmpdir(), 'lemon_majestic_million.csv');
const TRANCO_CACHE_FILE = path.join(os.tmpdir(), 'lemon_tranco_top1m.csv');

let majesticBuffer: Buffer | null = null;
let majesticFetchedAt = 0;
let majesticLoading: Promise<Buffer | null> | null = null;

let trancoBuffer: Buffer | null = null;
let trancoFetchedAt = 0;
let trancoLoading: Promise<Buffer | null> | null = null;

async function ensureMajesticBuffer(): Promise<Buffer | null> {
  const now = Date.now();
  if (majesticBuffer && now - majesticFetchedAt < INDEX_TTL_MS) {
    return majesticBuffer;
  }
  if (majesticLoading) return majesticLoading;

  majesticLoading = (async () => {
    try {
      try {
        const stat = await fs.stat(MAJESTIC_CACHE_FILE);
        if (now - stat.mtimeMs < INDEX_TTL_MS && stat.size > 1_000_000) {
          majesticBuffer = await fs.readFile(MAJESTIC_CACHE_FILE);
          majesticFetchedAt = stat.mtimeMs;
          return majesticBuffer;
        }
      } catch {
        // Cache file absent or stale
      }

      const resp = await fetch('https://downloads.majestic.com/majestic_million.csv', {
        signal: AbortSignal.timeout(15000),
      });
      if (!resp.ok) return majesticBuffer;
      const buf = Buffer.from(await resp.arrayBuffer());
      if (buf.length > 1_000_000) {
        majesticBuffer = buf;
        majesticFetchedAt = Date.now();
        await fs.writeFile(MAJESTIC_CACHE_FILE, buf).catch(() => {});
      }
      return majesticBuffer;
    } catch {
      return majesticBuffer;
    } finally {
      majesticLoading = null;
    }
  })();

  return majesticLoading;
}

function extractLineAround(buf: Buffer, matchIndex: number): string {
  const prevNewline = buf.lastIndexOf(10, matchIndex);
  const start = prevNewline === -1 ? 0 : prevNewline + 1;
  const nextNewline = buf.indexOf(10, matchIndex);
  const end = nextNewline === -1 ? buf.length : nextNewline;
  return buf.subarray(start, end).toString('utf8').trim();
}

async function lookupMajesticDomain(
  rootDomain: string
): Promise<{
  available: boolean;
  data: { rank: number; refSubNets: number; refIps: number } | null;
}> {
  const buf = await ensureMajesticBuffer();
  if (!buf) return { available: false, data: null };

  const needle = Buffer.from(`,${rootDomain},`, 'utf8');
  let offset = 0;
  while (offset < buf.length) {
    const idx = buf.indexOf(needle, offset);
    if (idx === -1) break;
    const line = extractLineAround(buf, idx);
    const cols = line.split(',');
    if (cols.length >= 6 && cols[2].toLowerCase() === rootDomain) {
      const rank = Number(cols[0]);
      const refSubNets = Number(cols[4]);
      const refIps = Number(cols[5]);
      if (Number.isFinite(rank) && Number.isFinite(refSubNets)) {
        return {
          available: true,
          data: { rank, refSubNets, refIps: Number.isFinite(refIps) ? refIps : refSubNets },
        };
      }
    }
    offset = idx + 1;
  }
  return { available: true, data: null };
}

function extractCsvFromTrancoZip(zipBuf: Buffer): Buffer | null {
  if (zipBuf.length < 40 || zipBuf.readUInt32LE(0) !== 0x04034b50) return null;
  const method = zipBuf.readUInt16LE(8);
  let compSize = zipBuf.readUInt32LE(18);
  const nameLen = zipBuf.readUInt16LE(26);
  const extraLen = zipBuf.readUInt16LE(28);
  const dataStart = 30 + nameLen + extraLen;
  if (!compSize) {
    const cdOffset = zipBuf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
    if (cdOffset !== -1) {
      compSize = zipBuf.readUInt32LE(cdOffset + 20);
    }
  }
  if (!compSize || dataStart + compSize > zipBuf.length) return null;
  const rawSlice = zipBuf.subarray(dataStart, dataStart + compSize);
  return method === 8 ? zlib.inflateRawSync(rawSlice) : method === 0 ? rawSlice : null;
}

async function ensureTrancoBuffer(): Promise<Buffer | null> {
  const now = Date.now();
  if (trancoBuffer && now - trancoFetchedAt < INDEX_TTL_MS) {
    return trancoBuffer;
  }
  if (trancoLoading) return trancoLoading;

  trancoLoading = (async () => {
    try {
      try {
        const stat = await fs.stat(TRANCO_CACHE_FILE);
        if (now - stat.mtimeMs < INDEX_TTL_MS && stat.size > 1_000_000) {
          trancoBuffer = await fs.readFile(TRANCO_CACHE_FILE);
          trancoFetchedAt = stat.mtimeMs;
          return trancoBuffer;
        }
      } catch {
        // Cache file absent or stale
      }

      const resp = await fetch('https://tranco-list.eu/top-1m.csv.zip', {
        signal: AbortSignal.timeout(15000),
      });
      if (!resp.ok) return trancoBuffer;
      const zipBuf = Buffer.from(await resp.arrayBuffer());
      const csvBuf = extractCsvFromTrancoZip(zipBuf);
      if (csvBuf && csvBuf.length > 1_000_000) {
        trancoBuffer = csvBuf;
        trancoFetchedAt = Date.now();
        await fs.writeFile(TRANCO_CACHE_FILE, csvBuf).catch(() => {});
      }
      return trancoBuffer;
    } catch {
      return trancoBuffer;
    } finally {
      trancoLoading = null;
    }
  })();

  return trancoLoading;
}

async function lookupTrancoRank(
  rootDomain: string
): Promise<{ available: boolean; rank: number | null }> {
  const buf = await ensureTrancoBuffer();
  if (!buf) return { available: false, rank: null };

  const needle = Buffer.from(`,${rootDomain}`, 'utf8');
  let offset = 0;
  while (offset < buf.length) {
    const idx = buf.indexOf(needle, offset);
    if (idx === -1) break;
    const line = extractLineAround(buf, idx);
    const cols = line.split(',');
    if (cols.length === 2 && cols[1].toLowerCase() === rootDomain) {
      const rank = Number(cols[0]);
      if (Number.isFinite(rank)) return { available: true, rank };
    }
    offset = idx + 1;
  }
  return { available: true, rank: null };
}

async function fetchWikipediaCitations(rootDomain: string): Promise<number> {
  const hosts = ['en.wikipedia.org', 'de.wikipedia.org'];
  const counts = await Promise.all(
    hosts.map(async (wikiHost) => {
      try {
        const resp = await fetch(
          `https://${wikiHost}/w/api.php?action=query&list=exturlusage&euquery=${encodeURIComponent(
            rootDomain
          )}&eulimit=25&format=json`,
          {
            headers: { 'User-Agent': 'LemonVisibilityAudit/2.0' },
            signal: AbortSignal.timeout(3000),
          }
        );
        if (!resp.ok) return 0;
        const json = (await resp.json()) as { query?: { exturlusage?: unknown[] } };
        return Array.isArray(json?.query?.exturlusage) ? json.query.exturlusage.length : 0;
      } catch {
        return 0;
      }
    })
  );
  return Math.max(...counts, 0);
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

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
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
  const decoded = decodeHtmlEntities(cleaned);
  return decoded
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((w) => w.length >= 2);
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

async function fetchSafeWithRedirects(
  startUrl: string,
  timeoutMs: number,
  userAgent: string
): Promise<RedirectFetchResult> {
  let currentUrl = startUrl;
  let hops = 0;
  const startTime = Date.now();

  while (hops <= 5) {
    const parsed = new URL(currentUrl);
    const isPublic = await assertPublicHostname(parsed.hostname);
    if (!isPublic) {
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
          hops,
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
      hops,
      statusCode: response.status,
      ttfbMs: Date.now() - startTime,
    };
  }

  throw new Error('Too many redirects.');
}

async function fetchTextSimple(
  url: string,
  timeoutMs: number
): Promise<{ ok: boolean; status: number; contentType: string; text: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const parsed = new URL(url);
    const isPublic = await assertPublicHostname(parsed.hostname);
    if (!isPublic) {
      return { ok: false, status: 0, contentType: '', text: '' };
    }
    const resp = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LemonVisibilityAudit/2.0)',
        Accept: 'text/plain,application/xml,text/xml,application/json,*/*',
      },
    });
    const finalParsed = new URL(resp.url || url);
    if (!(await assertPublicHostname(finalParsed.hostname))) {
      return { ok: false, status: 0, contentType: '', text: '' };
    }
    const contentType = resp.headers.get('content-type') || '';
    const text = resp.ok ? (await resp.text()).slice(0, 350_000) : '';
    return { ok: resp.ok, status: resp.status, contentType, text };
  } catch {
    return { ok: false, status: 0, contentType: '', text: '' };
  } finally {
    clearTimeout(timer);
  }
}

function inspectTlsCertificate(hostname: string): Promise<TlsInspectResult> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (res: TlsInspectResult) => {
      if (settled) return;
      settled = true;
      resolve(res);
    };

    const socket = tls.connect(
      {
        host: hostname,
        servername: hostname,
        port: 443,
        rejectUnauthorized: false,
      },
      () => {
        try {
          const cert = socket.getPeerCertificate();
          const authorized = socket.authorized;
          const authError = socket.authorizationError ? String(socket.authorizationError) : null;
          let issuer: string | null = null;
          if (cert && cert.issuer) {
            const rawIssuer = cert.issuer.O || cert.issuer.CN;
            issuer = Array.isArray(rawIssuer) ? rawIssuer[0] || null : rawIssuer || null;
          }
          let daysRemaining: number | null = null;
          if (cert && cert.valid_to) {
            const expiryMs = Date.parse(cert.valid_to);
            if (!Number.isNaN(expiryMs)) {
              daysRemaining = Math.floor((expiryMs - Date.now()) / (1000 * 60 * 60 * 24));
            }
          }
          socket.destroy();
          finish({
            valid: authorized && (daysRemaining === null || daysRemaining > 0),
            issuer,
            daysRemaining,
            error: authorized ? null : authError || 'Certificate trust check failed',
          });
        } catch {
          socket.destroy();
          finish({
            valid: false,
            issuer: null,
            daysRemaining: null,
            error: 'Could not read SSL certificate',
          });
        }
      }
    );

    socket.setTimeout(3000, () => {
      socket.destroy();
      finish({ valid: false, issuer: null, daysRemaining: null, error: 'TLS handshake timed out' });
    });

    socket.on('error', (err) => {
      socket.destroy();
      finish({ valid: false, issuer: null, daysRemaining: null, error: err.message });
    });
  });
}

async function checkHttpRedirectsToHttps(hostname: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const resp = await fetch(`http://${hostname}/`, {
      method: 'HEAD',
      redirect: 'manual',
      signal: controller.signal,
    });
    if (resp.status >= 300 && resp.status < 400) {
      const loc = resp.headers.get('location') || '';
      return loc.toLowerCase().startsWith('https://');
    }
    return false;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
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
        if (Array.isArray(record['@graph'])) {
          record['@graph'].forEach(collect);
        }
      };
      collect(parsed);
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }
  return Array.from(types);
}

function parseMetaContent(html: string, attr: 'name' | 'property', key: string): string {
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metaTags) {
    const keyRegex = new RegExp(`\\b${attr}=(?:["']${key}["']|${key}(?=[\\s/>]))`, 'i');
    if (keyRegex.test(tag)) {
      const contentMatch = tag.match(/\bcontent=(?:"([\s\S]*?)"|'([\s\S]*?)'|([^\s>]+))/i);
      const rawVal = contentMatch ? contentMatch[1] ?? contentMatch[2] ?? contentMatch[3] ?? '' : '';
      if (rawVal) {
        return decodeHtmlEntities(rawVal);
      }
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

function countInternalLinks(html: string, hostname: string): number {
  const matches = html.matchAll(/<a\b[^>]*\bhref=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi);
  let count = 0;
  for (const m of matches) {
    const href = (m[1] ?? m[2] ?? m[3] ?? '').trim();
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) continue;
    if (href.startsWith('/')) {
      count += 1;
    } else if (href.startsWith('http://') || href.startsWith('https://')) {
      try {
        const u = new URL(href);
        if (u.hostname === hostname || u.hostname.endsWith(`.${hostname}`)) {
          count += 1;
        }
      } catch {
        // ignore invalid href
      }
    }
  }
  return count;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.all('/api/contact', async (req, res) => {
    try {
      await contactHandler(req, res);
    } catch (err) {
      console.error('Contact handler error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Unable to send your message right now. Please try again.' });
      }
    }
  });

  app.get('/api/seo-meta', async (req, res) => {
    try {
      await seoMetaHandler(req, res);
    } catch (err) {
      console.error('SEO meta handler error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Unable to inspect site metadata right now.' });
      }
    }
  });

  app.get('/api/seo-check', async (req, res) => {
    try {
    if (req.query.mode === 'meta') {
      await seoMetaHandler(req, res);
      return;
    }
    const rawDomain = typeof req.query.domain === 'string' ? req.query.domain : '';
    const parsedUrl = normalizeTargetUrl(rawDomain);

    if (!parsedUrl) {
      res.status(400).json({
        error: 'Please enter a valid domain name (for example, yourbusiness.com).',
      });
      return;
    }

    const hostname = parsedUrl.hostname;
    const isPublic = await assertPublicHostname(hostname);
    if (!isPublic) {
      res.status(404).json({
        error: `We could not resolve "${hostname}" to a public website address. Double-check the domain spelling.`,
      });
      return;
    }

    const strategyParam = req.query.strategy;
    if (strategyParam === 'mobile' || strategyParam === 'desktop') {
      const { runSingleStrategyAudit } = await loadLighthouseModule();
      const report = await runSingleStrategyAudit(
        parsedUrl.toString(),
        strategyParam,
        assertPublicHostname
      );
      res.status(200).json({
        domain: hostname,
        strategy: strategyParam,
        report,
      });
      return;
    }

    const auditedAt = new Date().toISOString();
    const resolvedIp = await dns
      .lookup(hostname)
      .then((r) => r.address)
      .catch(() => null);

    const fetchWithFallback = async (ua: string): Promise<RedirectFetchResult | null> => {
      try {
        return await fetchSafeWithRedirects(parsedUrl.toString(), 6500, ua);
      } catch {
        if (parsedUrl.protocol === 'https:') {
          try {
            return await fetchSafeWithRedirects(
              `http://${hostname}${parsedUrl.pathname}`,
              5500,
              ua
            );
          } catch {
            return null;
          }
        }
        return null;
      }
    };

    const rootDomain = toRootDomain(hostname);
    const isMetaOnly = req.query.mode === 'meta';

    // Run Lighthouse (unless mode=meta), TLS cert, HTTP->HTTPS check, DNS, Majestic Top-1M, Tranco Top-1M, Wikipedia, Wayback CDX, and HTML metadata fetches in parallel
    const [
      lighthouseReport,
      tlsInfo,
      httpRedirectsHttps,
      mxRecords,
      txtRecords,
      dmarcRecords,
      caaRecords,
      dnssecEnabled,
      majesticLookup,
      trancoLookup,
      wikiRefs,
      waybackData,
      desktopFetch,
      mobileFetch,
    ] = await Promise.all([
      isMetaOnly
        ? Promise.resolve(null)
        : loadLighthouseModule().then(({ runPageSpeedLighthouseAudit }) =>
            runPageSpeedLighthouseAudit(parsedUrl.toString(), assertPublicHostname)
          ),
      inspectTlsCertificate(hostname),
      checkHttpRedirectsToHttps(hostname),
      dns.resolveMx(rootDomain).catch(() => []),
      dns.resolveTxt(rootDomain).catch(() => []),
      dns.resolveTxt(`_dmarc.${rootDomain}`).catch(() => []),
      dns.resolveCaa(rootDomain).catch(() => []),
      checkDnssecAd(rootDomain),
      lookupMajesticDomain(rootDomain),
      lookupTrancoRank(rootDomain),
      fetchWikipediaCitations(rootDomain),
      fetchTextSimple(
        `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(
          rootDomain
        )}&output=json&limit=120&collapse=timestamp:6&fl=timestamp`,
        3500
      ).then((r) => {
        try {
          return r.ok ? JSON.parse(r.text) : null;
        } catch {
          return null;
        }
      }),
      fetchWithFallback(DESKTOP_UA),
      fetchWithFallback(MOBILE_UA),
    ]);

    const majesticAvailable = majesticLookup.available;
    const majesticInfo = majesticLookup.data;
    const trancoAvailable = trancoLookup.available;
    const trancoRank = trancoLookup.rank;

    const hasMx = mxRecords.length > 0;
    const flatTxt = txtRecords.flat().join(' ');
    const hasSpf = /v=spf1/i.test(flatTxt);
    const hasDmarc = /v=DMARC1/i.test(dmarcRecords.flat().join(' '));
    const hasCaa = caaRecords.length > 0;
    const archiveMonthCount =
      Array.isArray(waybackData) && waybackData.length > 1 ? waybackData.length - 1 : 0;
    const earliestArchiveTs: string | null =
      Array.isArray(waybackData) && Array.isArray(waybackData[1]) && waybackData[1][0]
        ? String(waybackData[1][0])
        : null;
    const archiveYear =
      earliestArchiveTs && earliestArchiveTs.length >= 4 ? earliestArchiveTs.slice(0, 4) : null;
    const domainAgeYears = archiveYear
      ? Math.max(0, new Date().getFullYear() - Number(archiveYear))
      : null;

    // Build Domain Rating & Infrastructure Trust Pillar (0-100)
    const buildDomainChecks = (
      isHttpsUrl: boolean,
      hstsVal: string
    ): { checks: SeoCheckItem[]; domainScore: number } => {
      const domainChecks: SeoCheckItem[] = [];

      // 1. Referring Domains & Backlink Authority via Majestic Million Top-1M (55 pts)
      const backlinkPts = !majesticAvailable
        ? 0
        : majesticInfo
        ? Math.min(
            55,
            Math.max(20, Math.round((Math.log10(Math.max(10, majesticInfo.refSubNets)) / 5.2) * 55))
          )
        : 0;
      domainChecks.push({
        id: 'domain-backlinks',
        pillar: 'Domain',
        label: 'Referring Subnets & Backlink Authority (Majestic 1M)',
        passed: backlinkPts >= 35,
        status: !majesticAvailable ? 'warn' : backlinkPts >= 35 ? 'pass' : backlinkPts >= 20 ? 'warn' : 'fail',
        points: backlinkPts,
        maxPoints: majesticAvailable ? 55 : 0,
        detail: !majesticAvailable
          ? 'Majestic Million backlink index temporarily unreachable; excluded from Domain score.'
          : majesticInfo
          ? `Global Rank #${majesticInfo.rank.toLocaleString()} in Majestic Million · ${majesticInfo.refSubNets.toLocaleString()} referring subnets (${majesticInfo.refIps.toLocaleString()} referring IPs).`
          : `Not listed in Majestic Top 1,000,000 backlink index (< ~165 unique referring subnets globally)—common for local/regional domains.`,
        whyItMatters:
          'External backlinks from independent domains are the primary driver of Domain Rating and competitive Google rankings.',
      });

      // 2. Global Web Popularity (Tranco Top-1M) & Public Citations (20 pts)
      const trancoPts = !trancoAvailable || trancoRank === null
        ? 0
        : trancoRank <= 10_000
        ? 10
        : trancoRank <= 100_000
        ? 7
        : trancoRank <= 500_000
        ? 4
        : 2;
      const wikiPts = wikiRefs >= 20 ? 10 : wikiRefs >= 5 ? 6 : wikiRefs >= 1 ? 3 : 0;
      const footprintPts = trancoPts + wikiPts;
      const footprintMax = (trancoAvailable ? 10 : 0) + 10;
      domainChecks.push({
        id: 'domain-footprint',
        pillar: 'Domain',
        label: 'Global Popularity (Tranco 1M) & Public Citations',
        passed: footprintPts >= 12,
        status: footprintPts >= 12 ? 'pass' : footprintPts >= 5 ? 'warn' : 'fail',
        points: footprintPts,
        maxPoints: footprintMax,
        detail: [
          !trancoAvailable
            ? 'Tranco index unavailable'
            : trancoRank !== null
            ? `Tranco Rank #${trancoRank.toLocaleString()}`
            : 'Outside Tranco Top 1M traffic rank',
          wikiRefs > 0
            ? `${wikiRefs}${wikiRefs >= 25 ? '+' : ''} Wikipedia citations`
            : '0 Wikipedia external citations',
        ].join(' · '),
        whyItMatters:
          'Independent citations and sustained global traffic distinguish high-authority national brands from local brochures.',
      });

      // 3. Domain Age & Web Archive Continuity (10 pts)
      let agePts = 0;
      if (domainAgeYears !== null) {
        if (domainAgeYears >= 15 && archiveMonthCount >= 60) agePts = 10;
        else if (domainAgeYears >= 10) agePts = 6;
        else if (domainAgeYears >= 4) agePts = 3;
        else if (domainAgeYears >= 1) agePts = 1;
      }
      domainChecks.push({
        id: 'domain-age',
        pillar: 'Domain',
        label: 'Domain Age & Archive Continuity',
        passed: agePts >= 6,
        status: agePts >= 6 ? 'pass' : agePts >= 3 ? 'warn' : 'fail',
        points: agePts,
        maxPoints: 10,
        detail: archiveYear
          ? `Earliest Wayback snapshot from ${archiveYear} (~${domainAgeYears} yr${domainAgeYears === 1 ? '' : 's'}, ${archiveMonthCount} archived months).`
          : 'No historical Wayback Machine snapshots found (new or unindexed domain).',
        whyItMatters: 'Consistent multi-year domain history builds baseline search trust.',
      });

      // 4. SSL, HTTPS Enforcement, HSTS & CAA Hardening (8 pts)
      const sslValidPts =
        tlsInfo.valid && (tlsInfo.daysRemaining === null || tlsInfo.daysRemaining > 14)
          ? 2
          : tlsInfo.valid
          ? 1
          : 0;
      const transportPts =
        sslValidPts +
        (isHttpsUrl && httpRedirectsHttps ? 2 : isHttpsUrl ? 1 : 0) +
        (hstsVal ? 2 : 0) +
        (hasCaa ? 2 : 0);
      domainChecks.push({
        id: 'domain-transport',
        pillar: 'Domain',
        label: 'SSL / HTTPS Redirect, HSTS & CAA Policy',
        passed: transportPts >= 6,
        status: transportPts >= 6 ? 'pass' : transportPts >= 3 ? 'warn' : 'fail',
        points: transportPts,
        maxPoints: 8,
        detail: [
          tlsInfo.valid
            ? `SSL by ${tlsInfo.issuer || 'CA'} (${tlsInfo.daysRemaining ?? '?'}d left)`
            : tlsInfo.error || 'No valid port-443 SSL',
          httpRedirectsHttps ? 'http→https redirect' : 'No http→https redirect',
          hstsVal ? 'HSTS enabled' : 'No HSTS',
          hasCaa ? `${caaRecords.length} CAA record${caaRecords.length > 1 ? 's' : ''}` : 'No DNS CAA',
        ].join(' · '),
        whyItMatters: 'HSTS and DNS CAA protect domain integrity against downgrades and unauthorized certs.',
      });

      // 5. DNSSEC & Domain Email Auth: MX / SPF / DMARC (7 pts)
      const dnsTrustPts =
        (dnssecEnabled ? 2 : 0) + (hasMx ? 1 : 0) + (hasSpf ? 2 : 0) + (hasDmarc ? 2 : 0);
      domainChecks.push({
        id: 'domain-dns-trust',
        pillar: 'Domain',
        label: 'DNSSEC & Email Auth (MX / SPF / DMARC)',
        passed: dnsTrustPts >= 5,
        status: dnsTrustPts >= 5 ? 'pass' : dnsTrustPts >= 3 ? 'warn' : 'fail',
        points: dnsTrustPts,
        maxPoints: 7,
        detail: [
          dnssecEnabled ? 'DNSSEC signed' : 'No DNSSEC',
          hasMx ? `${mxRecords.length} MX` : 'No MX',
          hasSpf ? 'SPF valid' : 'No SPF',
          hasDmarc ? 'DMARC valid' : 'No DMARC',
        ].join(' · '),
        whyItMatters: 'Cryptographic DNSSEC and DMARC/SPF records protect brand email and DNS trust.',
      });

      const earnedDomainPts = domainChecks.reduce((s, c) => s + c.points, 0);
      const maxDomainPts = domainChecks.reduce((s, c) => s + c.maxPoints, 0);
      const domainScore =
        maxDomainPts > 0 ? Math.round((earnedDomainPts / maxDomainPts) * 100) : 0;
      return { checks: domainChecks, domainScore };
    };

    const lhMobileReachable = Boolean(
      lighthouseReport &&
        !lighthouseReport.mobile.runtimeError &&
        lighthouseReport.mobile.categories.performance !== null
    );
    const lhDesktopReachable = Boolean(
      lighthouseReport &&
        !lighthouseReport.desktop.runtimeError &&
        lighthouseReport.desktop.categories.performance !== null
    );

    if (!desktopFetch && !mobileFetch && !lhMobileReachable && !lhDesktopReachable) {
      const { checks: domainChecks, domainScore } = buildDomainChecks(
        parsedUrl.protocol === 'https:',
        ''
      );
      res.status(200).json({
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
          seo: null,
          mobile: null,
          desktop: null,
          domain: domainScore,
        },
        lighthouse: lighthouseReport ?? undefined,
        gradeLabel: 'Website Server Unreachable',
        summary: `DNS resolves "${hostname}", but the web server timed out on both Mobile and Desktop requests.`,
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
          imgDecorative: 0,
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
          archiveYear,
          archiveMonths: archiveMonthCount,
          majesticAvailable,
          majesticRank: majesticInfo?.rank ?? null,
          refSubNets: majesticInfo?.refSubNets ?? 0,
          refIps: majesticInfo?.refIps ?? 0,
          trancoAvailable,
          trancoRank,
          wikiRefs,
          dnssec: dnssecEnabled,
          hasHsts: false,
          hasCaa,
          hasCsp: false,
          hasXcto: false,
        },
        detectedTitle: null,
        detectedDescription: null,
        detectedH1: null,
        checks: domainChecks,
      });
      return;
    }

    if (!desktopFetch && !mobileFetch && lighthouseReport && (lhMobileReachable || lhDesktopReachable)) {
      const { checks: domainChecks, domainScore } = buildDomainChecks(
        parsedUrl.protocol === 'https:',
        ''
      );
      const mobPerf = lighthouseReport.mobile.categories.performance;
      const deskPerf = lighthouseReport.desktop.categories.performance;
      const seoLh = lighthouseReport.mobile.categories.seo ?? lighthouseReport.desktop.categories.seo;
      const overallValid = [mobPerf, deskPerf, seoLh].filter(
        (v): v is number => v !== null
      );
      const overallLh = overallValid.length
        ? Math.round(overallValid.reduce((a, b) => a + b, 0) / overallValid.length)
        : null;
      res.status(200).json({
        domain: hostname,
        rootDomain,
        finalUrl: lighthouseReport.mobile.finalUrl || parsedUrl.toString(),
        auditedAt,
        resolvedIp,
        serverHeader: null,
        reachable: true,
        blocked: false,
        statusCode: 200,
        scores: {
          overall: overallLh,
          seo: seoLh,
          mobile: mobPerf,
          desktop: deskPerf,
          domain: domainScore,
        },
        lighthouse: lighthouseReport,
        gradeLabel: 'Live Browser Lighthouse Audit Complete',
        summary: `Google Lighthouse measured ${hostname}: Mobile Perf ${mobPerf ?? '—'}/100 · Desktop Perf ${deskPerf ?? '—'}/100 · SEO ${seoLh ?? '—'}/100.`,
        telemetry: {
          desktopMs: Math.round(lighthouseReport.desktop.metrics.ttfb.numericValue ?? 0),
          mobileMs: Math.round(lighthouseReport.mobile.metrics.ttfb.numericValue ?? 0),
          desktopKb: 0,
          mobileKb: 0,
          wordCount: 0,
          h2Count: 0,
          h2Sample: [],
          canonicalUrl: null,
          detectedLang: null,
          imgTotal: 0,
          imgDecorative: 0,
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
          archiveYear,
          archiveMonths: archiveMonthCount,
          majesticAvailable,
          majesticRank: majesticInfo?.rank ?? null,
          refSubNets: majesticInfo?.refSubNets ?? 0,
          refIps: majesticInfo?.refIps ?? 0,
          trancoAvailable,
          trancoRank,
          wikiRefs,
          dnssec: dnssecEnabled,
          hasHsts: false,
          hasCaa,
          hasCsp: false,
          hasXcto: false,
        },
        detectedTitle: null,
        detectedDescription: null,
        detectedH1: null,
        checks: domainChecks,
      });
      return;
    }

    const primaryFetch = desktopFetch || mobileFetch!;
    const { response: dResp, finalUrl, statusCode: desktopStatus, ttfbMs: desktopMs } = primaryFetch;
    const finalParsed = new URL(finalUrl);
    const finalOrigin = finalParsed.origin;
    const isHttps = finalUrl.startsWith('https://');
    const desktopEncoding = dResp.headers.get('content-encoding') || '';
    const xRobotsTag = dResp.headers.get('x-robots-tag') || '';
    const hstsHeader = dResp.headers.get('strict-transport-security') || '';
    const cspHeader = dResp.headers.get('content-security-policy') || '';
    const xctoHeader = dResp.headers.get('x-content-type-options') || '';
    const xfoHeader = dResp.headers.get('x-frame-options') || '';
    const referrerHeader = dResp.headers.get('referrer-policy') || '';
    const desktopCt = dResp.headers.get('content-type') || '';

    let desktopHtml = '';
    if (desktopCt.includes('text/html') || desktopCt.includes('application/xhtml') || !desktopCt) {
      desktopHtml = (await dResp.text()).slice(0, 500_000);
    }

    let mobileHtml = '';
    let mobileMs = desktopMs;
    let mobileEncoding = desktopEncoding;
    let mobileStatus = desktopStatus;
    let mobileFinalUrl = finalUrl;

    if (mobileFetch) {
      mobileMs = mobileFetch.ttfbMs;
      mobileStatus = mobileFetch.statusCode;
      mobileFinalUrl = mobileFetch.finalUrl;
      mobileEncoding = mobileFetch.response.headers.get('content-encoding') || '';
      const mobileCt = mobileFetch.response.headers.get('content-type') || '';
      if (mobileCt.includes('text/html') || mobileCt.includes('application/xhtml') || !mobileCt) {
        mobileHtml = (await mobileFetch.response.text()).slice(0, 500_000);
      }
    }
    if (!mobileHtml) {
      mobileHtml = desktopHtml;
    }

    const looksLikeBotChallenge =
      desktopStatus === 403 ||
      desktopStatus === 429 ||
      desktopStatus >= 500 ||
      /Attention Required! \| Cloudflare|Just a moment\.\.\.|cf-browser-verification/i.test(
        desktopHtml
      );

    const serverHeader = dResp.headers.get('server') || null;

    if ((looksLikeBotChallenge || !desktopHtml.trim()) && !lhMobileReachable && !lhDesktopReachable) {
      const { checks: domainChecks, domainScore } = buildDomainChecks(isHttps, hstsHeader);
      res.status(200).json({
        domain: hostname,
        rootDomain,
        finalUrl,
        auditedAt,
        resolvedIp,
        serverHeader,
        reachable: false,
        blocked: true,
        statusCode: desktopStatus,
        scores: {
          overall: null,
          seo: null,
          mobile: null,
          desktop: null,
          domain: domainScore,
        },
        lighthouse: lighthouseReport,
        gradeLabel: `Firewall Blocked Automated Scan (HTTP ${desktopStatus})`,
        summary: `${hostname} returned HTTP ${desktopStatus} blocking automated page scans. Verified Domain Rating scored ${domainScore}/100 from live Majestic, Tranco, SSL, DNS & archive checks.`,
        telemetry: {
          desktopMs,
          mobileMs,
          desktopKb: Math.round(Buffer.byteLength(desktopHtml, 'utf8') / 1024),
          mobileKb: Math.round(Buffer.byteLength(mobileHtml, 'utf8') / 1024),
          wordCount: 0,
          h2Count: 0,
          h2Sample: [],
          canonicalUrl: null,
          detectedLang: null,
          imgTotal: 0,
          imgDecorative: 0,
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
          archiveYear,
          archiveMonths: archiveMonthCount,
          majesticAvailable,
          majesticRank: majesticInfo?.rank ?? null,
          refSubNets: majesticInfo?.refSubNets ?? 0,
          refIps: majesticInfo?.refIps ?? 0,
          trancoAvailable,
          trancoRank,
          wikiRefs,
          dnssec: dnssecEnabled,
          hasHsts: Boolean(hstsHeader),
          hasCaa,
          hasCsp: Boolean(cspHeader),
          hasXcto: /nosniff/i.test(xctoHeader),
        },
        detectedTitle: null,
        detectedDescription: null,
        detectedH1: null,
        checks: domainChecks,
      });
      return;
    }

    // Fetch robots.txt & sitemap.xml in parallel
    const [robotsRes, sitemapRes] = await Promise.all([
      fetchTextSimple(`${finalOrigin}/robots.txt`, 3000),
      fetchTextSimple(`${finalOrigin}/sitemap.xml`, 3000),
    ]);

    const robotsText = robotsRes.text.replace(/^\uFEFF/, '');
    const robotsIsRealText =
      robotsRes.ok &&
      !/<html[\s>]/i.test(robotsText) &&
      (/user-agent\s*:/i.test(robotsText) || /sitemap\s*:/i.test(robotsText));

    let effectiveSitemapRes = sitemapRes;
    if (!effectiveSitemapRes.ok && robotsIsRealText) {
      const customSitemapMatch = robotsText.match(/^sitemap:\s*(https?:\/\/\S+)/im);
      if (customSitemapMatch) {
        effectiveSitemapRes = await fetchTextSimple(customSitemapMatch[1].trim(), 3000);
      }
    }

    const sitemapIsRealXml =
      effectiveSitemapRes.ok &&
      (/<urlset[\s>]/i.test(effectiveSitemapRes.text) ||
        /<sitemapindex[\s>]/i.test(effectiveSitemapRes.text));
    const sitemapUrlCount = sitemapIsRealXml
      ? (effectiveSitemapRes.text.match(/<(url|sitemap)\b/gi) || []).length
      : 0;

    const wildcardBlockMatch = robotsText.match(/user-agent:\s*\*[\s\S]*?(?=user-agent:|$)/i);
    const blocksAllCrawlers =
      robotsIsRealText && wildcardBlockMatch
        ? /disallow:\s*\/\s*$/im.test(wildcardBlockMatch[0])
        : false;

    const blocksAiBots =
      robotsIsRealText &&
      /(user-agent:\s*(gptbot|oai-searchbot|google-extended|claudebot|perplexitybot)[\s\S]*?disallow:\s*\/\s*$)/im.test(
        robotsText
      );

    // Inspect Desktop & Mobile HTML
    const desktopKb = Math.round(Buffer.byteLength(desktopHtml, 'utf8') / 1024);
    const mobileKb = Math.round(Buffer.byteLength(mobileHtml, 'utf8') / 1024);

    const titleMatch = desktopHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const detectedTitle = titleMatch ? decodeHtmlEntities(titleMatch[1]) : '';
    const detectedDescription = parseMetaContent(desktopHtml, 'name', 'description');
    const robotsMeta = parseMetaContent(desktopHtml, 'name', 'robots');
    const canonicalHref = parseLinkHref(desktopHtml, 'canonical');
    const htmlLangMatch = desktopHtml.match(
      /<html[^>]+lang=(?:"([^"]+)"|'([^']+)'|([a-zA-Z0-9-]+))/i
    );
    const detectedLang = htmlLangMatch
      ? (htmlLangMatch[1] ?? htmlLangMatch[2] ?? htmlLangMatch[3] ?? '').trim()
      : '';
    const hasLang = detectedLang.length >= 2;
    const hasNoindex = /\bnoindex\b/i.test(robotsMeta) || /\bnoindex\b/i.test(xRobotsTag);

    const h1AllMatches = Array.from(desktopHtml.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi));
    const h1Texts = h1AllMatches
      .map((m) => decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ' ')))
      .filter(Boolean);
    const detectedH1 = h1Texts[0] || '';
    const h2AllMatches = Array.from(desktopHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi));
    const h2Texts = h2AllMatches
      .map((m) => decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ' ')))
      .filter(Boolean);
    const h2Count = h2AllMatches.length;

    const desktopWords = stripTagsToWords(desktopHtml);
    const wordCount = desktopWords.length;
    const mobileWords = stripTagsToWords(mobileHtml);
    const mobileWordCount = mobileWords.length;

    const isJsShell =
      wordCount < 60 && /<div[^>]+id=["'](root|app|__next|__nuxt)["']/i.test(desktopHtml);

    const imgTags = desktopHtml.match(/<img\b[^>]*>/gi) || [];
    const imgTotal = imgTags.length;
    const imgDecorative = imgTags.filter((tag) => {
      const hasEmptyAlt = /\balt=(?:""|''|(?=\s|>))/i.test(tag);
      const isHidden = /aria-hidden=["']?true["']?|role=["']?presentation["']?|role=["']?none["']?/i.test(
        tag
      );
      return hasEmptyAlt && isHidden;
    }).length;
    const imgMissingAlt = imgTags.filter((tag) => {
      const isHidden = /aria-hidden=["']?true["']?|role=["']?presentation["']?|role=["']?none["']?/i.test(
        tag
      );
      if (isHidden) return false;
      const altMatch = tag.match(/\balt=(?:"([^"]*)"|'([^']*)'|([^\s>]*))/i);
      const altText = altMatch ? (altMatch[1] ?? altMatch[2] ?? altMatch[3] ?? '').trim() : '';
      return altText.length === 0;
    }).length;
    const imgWithDims = imgTags.filter(
      (tag) => /\bwidth=/i.test(tag) && /\bheight=/i.test(tag)
    ).length;
    const imgMissingDims = Math.max(0, imgTotal - imgWithDims);
    const informativeImgs = Math.max(0, imgTotal - imgDecorative);
    const altCovered = Math.max(0, informativeImgs - imgMissingAlt);
    const altRatio = informativeImgs > 0 ? altCovered / informativeImgs : 1;
    const dimsRatio = imgTotal > 0 ? imgWithDims / imgTotal : 1;

    const mobileImgTags = mobileHtml.match(/<img\b[^>]*>/gi) || [];
    const hasResponsiveSrcset =
      /<picture[\s>]/i.test(mobileHtml) ||
      mobileImgTags.some((t) => /\bsrcset=/i.test(t));

    const internalLinkCount = countInternalLinks(desktopHtml, finalParsed.hostname);

    const schemaTypes = extractJsonLdTypes(desktopHtml);
    const hasRichBusinessSchema = schemaTypes.some((t) =>
      /organization|localbusiness|corporation|professionalservice|store|restaurant|dentist|medicalbusiness|service|product|website/i.test(
        t
      )
    );
    const ogTitle = parseMetaContent(desktopHtml, 'property', 'og:title');
    const ogDesc = parseMetaContent(desktopHtml, 'property', 'og:description');
    const ogImage = parseMetaContent(desktopHtml, 'property', 'og:image');

    const hasTelOrMailto = /href=["'](tel:|mailto:)/i.test(desktopHtml);
    const hasContactOrMapLink = /contact|google\.com\/maps|maps\.app\.goo\.gl/i.test(desktopHtml);
    const hasContactSignal = hasTelOrMailto || hasContactOrMapLink;

    const isGenericTitle =
      /^(home|welcome|untitled|document|react app|vite app|create next app|index)$/i.test(
        detectedTitle
      );

    // ========= 1. SEO PILLAR (0-100) =========
    const seoChecks: SeoCheckItem[] = [];

    // SEO 1: Indexability & robots.txt (20)
    const seoIndexPts = hasNoindex || blocksAllCrawlers ? 0 : robotsIsRealText ? 20 : 10;
    seoChecks.push({
      id: 'seo-indexability',
      pillar: 'SEO',
      label: 'Indexability & robots.txt Rules',
      passed: seoIndexPts === 20,
      status: seoIndexPts === 20 ? 'pass' : seoIndexPts > 0 ? 'warn' : 'fail',
      points: seoIndexPts,
      maxPoints: 20,
      detail: hasNoindex
        ? 'CRITICAL: "noindex" tag tells Google NOT to index this homepage.'
        : blocksAllCrawlers
        ? 'CRITICAL: robots.txt contains "Disallow: /" blocking crawlers.'
        : robotsIsRealText
        ? 'Allows search indexing with a valid plain-text robots.txt.'
        : 'Allows indexing, but no valid plain-text robots.txt file found.',
      whyItMatters: 'Controls whether Google can crawl and display your pages.',
    });

    // SEO 2: XML Sitemap (15)
    const seoSitemapPts = sitemapIsRealXml ? (sitemapUrlCount >= 3 ? 15 : 10) : 0;
    seoChecks.push({
      id: 'seo-sitemap',
      pillar: 'SEO',
      label: 'XML Sitemap Verification',
      passed: seoSitemapPts === 15,
      status: seoSitemapPts === 15 ? 'pass' : seoSitemapPts > 0 ? 'warn' : 'fail',
      points: seoSitemapPts,
      maxPoints: 15,
      detail: sitemapIsRealXml
        ? `Valid XML sitemap found with ${sitemapUrlCount} URL/sitemap entries.`
        : effectiveSitemapRes.ok
        ? 'Found /sitemap.xml URL, but it returned HTML instead of XML <urlset>.'
        : 'No valid XML sitemap.xml found.',
      whyItMatters: 'Helps search engines discover all service and location pages quickly.',
    });

    // SEO 3: Search Page Title (15)
    const seoTitlePts =
      detectedTitle && !isGenericTitle && detectedTitle.length >= 30 && detectedTitle.length <= 62
        ? 15
        : detectedTitle && !isGenericTitle && detectedTitle.length >= 15
        ? 8
        : detectedTitle
        ? 2
        : 0;
    seoChecks.push({
      id: 'seo-title',
      pillar: 'SEO',
      label: 'Google Title Tag (<title>)',
      passed: seoTitlePts === 15,
      status: seoTitlePts === 15 ? 'pass' : seoTitlePts >= 7 ? 'warn' : 'fail',
      points: seoTitlePts,
      maxPoints: 15,
      detail: !detectedTitle
        ? 'Missing <title> tag.'
        : isGenericTitle
        ? `Generic title ("${detectedTitle}") misses service & location keywords.`
        : `${detectedTitle.length} chars (ideal Google length is 30–62 characters).`,
      whyItMatters: 'Primary ranking signal and headline shown in Google results.',
    });

    // SEO 4: Meta Description (15)
    const seoDescPts =
      detectedDescription.length >= 110 && detectedDescription.length <= 165
        ? 15
        : detectedDescription.length >= 50
        ? 8
        : detectedDescription.length > 0
        ? 4
        : 0;
    seoChecks.push({
      id: 'seo-description',
      pillar: 'SEO',
      label: 'Search Result Summary (Meta Description)',
      passed: seoDescPts === 15,
      status: seoDescPts === 15 ? 'pass' : seoDescPts >= 7 ? 'warn' : 'fail',
      points: seoDescPts,
      maxPoints: 15,
      detail: !detectedDescription
        ? 'Missing <meta name="description"> tag.'
        : `${detectedDescription.length} chars (ideal summary is 110–160 characters).`,
      whyItMatters: 'Convinces searchers to click your result instead of competitors.',
    });

    // SEO 5: Canonical & Language (10)
    const canonicalValid =
      canonicalHref.length > 0 &&
      (canonicalHref.startsWith('https://') || canonicalHref.startsWith('/'));
    const seoCanonPts = (canonicalValid ? 5 : 0) + (hasLang ? 5 : 0);
    seoChecks.push({
      id: 'seo-canonical-lang',
      pillar: 'SEO',
      label: 'Canonical URL & Language Tag',
      passed: seoCanonPts === 10,
      status: seoCanonPts === 10 ? 'pass' : seoCanonPts >= 5 ? 'warn' : 'fail',
      points: seoCanonPts,
      maxPoints: 10,
      detail: [
        canonicalValid ? 'Canonical URL set' : 'Missing canonical link',
        hasLang ? `lang="${detectedLang}"` : 'Missing <html lang>',
      ].join(' · '),
      whyItMatters: 'Prevents duplicate URL indexing issues across variants.',
    });

    // SEO 6: H1 + H2 Structure & Topic Copy (15)
    const headingScore =
      h1AllMatches.length === 1 && detectedH1.length >= 8 && h2Count >= 2
        ? 8
        : h1AllMatches.length >= 1 && detectedH1.length > 0
        ? 4
        : 0;
    const copySeoScore = wordCount >= 450 ? 7 : wordCount >= 200 ? 4 : wordCount >= 80 ? 2 : 0;
    const seoStructPts = headingScore + copySeoScore;
    seoChecks.push({
      id: 'seo-structure',
      pillar: 'SEO',
      label: 'H1/H2 Headings & Keyword Copy Depth',
      passed: seoStructPts >= 13,
      status: seoStructPts >= 13 ? 'pass' : seoStructPts >= 7 ? 'warn' : 'fail',
      points: seoStructPts,
      maxPoints: 15,
      detail: `${h1AllMatches.length} H1, ${h2Count} H2 headings · ${wordCount} readable words in HTML.`,
      whyItMatters: 'Gives Google clear service context to rank for buyer keywords.',
    });

    // SEO 7: AI Search (GEO) Schema & Crawler Permission (10)
    const schemaPts = hasRichBusinessSchema ? 7 : schemaTypes.length > 0 ? 4 : 0;
    const aiAllowPts = !blocksAiBots ? 3 : 0;
    const seoGeoPts = schemaPts + aiAllowPts;
    seoChecks.push({
      id: 'seo-geo',
      pillar: 'SEO',
      label: 'GEO Structured Schema (JSON-LD) & AI Search Access',
      passed: seoGeoPts >= 8,
      status: seoGeoPts >= 8 ? 'pass' : seoGeoPts >= 4 ? 'warn' : 'fail',
      points: seoGeoPts,
      maxPoints: 10,
      detail: [
        schemaTypes.length > 0
          ? `Schema: ${schemaTypes.slice(0, 3).join(', ')}`
          : 'No JSON-LD business schema',
        blocksAiBots ? 'AI crawlers blocked' : 'AI crawlers permitted',
      ].join(' · '),
      whyItMatters: 'Helps Google AI Overviews, ChatGPT, and Gemini quote your business accurately.',
    });

    let seoScore = seoChecks.reduce((s, c) => s + c.points, 0);
    if (hasNoindex || blocksAllCrawlers) seoScore = Math.min(seoScore, 20);

    // ========= 2. MOBILE PILLAR (0-100) =========
    const mobileChecks: SeoCheckItem[] = [];
    const viewportMeta = parseMetaContent(mobileHtml, 'name', 'viewport');
    const hasViewportTag = viewportMeta.length > 0;
    const hasDeviceWidth = /width=device-width/i.test(viewportMeta);
    const locksPinchZoom = /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?(?=[,\s;]|$)/i.test(
      viewportMeta
    );

    // Mobile 1: Viewport & Zoom Accessibility (25)
    const mobViewportPts =
      hasDeviceWidth && !locksPinchZoom
        ? 25
        : hasDeviceWidth
        ? 18
        : hasViewportTag
        ? 12
        : 0;
    mobileChecks.push({
      id: 'mobile-viewport',
      pillar: 'Mobile',
      label: 'Mobile Viewport & Responsive Scaling',
      passed: mobViewportPts === 25,
      status: mobViewportPts === 25 ? 'pass' : mobViewportPts >= 12 ? 'warn' : 'fail',
      points: mobViewportPts,
      maxPoints: 25,
      detail: !hasViewportTag
        ? 'Missing <meta name="viewport"> tag—page renders zoomed-out like a tiny desktop screen on phones.'
        : !hasDeviceWidth
        ? `Viewport tag found ("${viewportMeta}"), but missing width=device-width.`
        : locksPinchZoom
        ? 'width=device-width set, but user-scalable=no / maximum-scale=1 restricts accessibility zoom.'
        : `Proper mobile viewport configured ("${viewportMeta}").`,
      whyItMatters: 'Google uses mobile-first indexing; broken viewports immediately drive phone bounce rates up.',
    });

    // Mobile 2: Live Mobile Fetch Speed (25)
    const mobSpeedPts =
      mobileMs <= 350 ? 25 : mobileMs <= 650 ? 18 : mobileMs <= 1100 ? 10 : 2;
    mobileChecks.push({
      id: 'mobile-speed',
      pillar: 'Mobile',
      label: 'Live Mobile Response Speed (TTFB)',
      passed: mobSpeedPts >= 20,
      status: mobSpeedPts >= 20 ? 'pass' : mobSpeedPts >= 10 ? 'warn' : 'fail',
      points: mobSpeedPts,
      maxPoints: 25,
      detail: `iPhone User-Agent request answered in ${mobileMs} ms (HTTP ${mobileStatus}${mobileFinalUrl !== finalUrl ? ` via ${new URL(mobileFinalUrl).hostname}` : ''}).`,
      whyItMatters: 'Phone networks add latency—slow server TTFB hurts mobile rankings and user patience.',
    });

    // Mobile 3: Mobile Weight & Compression (15)
    const mobCompressed = /gzip|br|deflate|zstd/i.test(mobileEncoding);
    const mobWeightPts =
      (mobCompressed ? 8 : 0) + (mobileKb <= 150 ? 7 : mobileKb <= 350 ? 4 : 1);
    mobileChecks.push({
      id: 'mobile-payload',
      pillar: 'Mobile',
      label: 'Mobile Payload Weight & Compression',
      passed: mobWeightPts >= 13,
      status: mobWeightPts >= 13 ? 'pass' : mobWeightPts >= 8 ? 'warn' : 'fail',
      points: mobWeightPts,
      maxPoints: 15,
      detail: `${mobileKb} KB mobile HTML${mobCompressed ? `, compressed (${mobileEncoding})` : ', no gzip/brotli HTTP compression'}.`,
      whyItMatters: 'Uncompressed heavy pages stall on 4G connections.',
    });

    // Mobile 4: Responsive Images, CLS Dimensions & Alt Text (25)
    const mobImgPts =
      mobileImgTags.length === 0
        ? 14
        : (hasResponsiveSrcset ? 10 : 0) +
          Math.round(dimsRatio * 8) +
          (altRatio >= 0.9 ? 7 : altRatio >= 0.6 ? 4 : 0);
    mobileChecks.push({
      id: 'mobile-images',
      pillar: 'Mobile',
      label: 'Responsive Mobile Images & CLS Sizing',
      passed: mobImgPts >= 20,
      status: mobImgPts >= 20 ? 'pass' : mobImgPts >= 10 ? 'warn' : 'fail',
      points: mobImgPts,
      maxPoints: 25,
      detail:
        mobileImgTags.length === 0
          ? 'No raster <img> tags detected in raw mobile HTML.'
          : `${mobileImgTags.length} images · ${hasResponsiveSrcset ? 'uses srcset/picture' : 'no responsive srcset/picture'} · ${imgWithDims}/${imgTotal} have width/height · ${altCovered}/${informativeImgs} informative imgs have alt.`,
      whyItMatters: 'Missing srcset forces phones to load oversized files; missing width/height causes layout shift (CLS).',
    });

    // Mobile 5: Mobile Readability & Tap-to-Contact (10)
    const mobReadPts =
      (mobileWordCount >= 150 ? 6 : mobileWordCount >= 60 ? 3 : 0) +
      (hasContactSignal ? 4 : 0);
    mobileChecks.push({
      id: 'mobile-usability',
      pillar: 'Mobile',
      label: 'Mobile Text Readability & Tap Contact Access',
      passed: mobReadPts === 10,
      status: mobReadPts >= 8 ? 'pass' : mobReadPts >= 4 ? 'warn' : 'fail',
      points: mobReadPts,
      maxPoints: 10,
      detail: `${mobileWordCount} visible words on mobile · ${hasTelOrMailto ? 'tap-to-call/email link found' : hasContactOrMapLink ? 'contact route found' : 'no tap-to-contact link'}.`,
      whyItMatters: 'Mobile visitors want immediate readable answers and one-tap ways to call or enquire.',
    });

    const mobileScore = mobileChecks.reduce((s, c) => s + c.points, 0);

    // ========= 3. DESKTOP PILLAR (0-100) =========
    const desktopChecks: SeoCheckItem[] = [];

    // Desktop 1: Desktop Response Speed (25)
    const deskSpeedPts =
      desktopMs <= 350 ? 25 : desktopMs <= 650 ? 18 : desktopMs <= 1100 ? 10 : 2;
    desktopChecks.push({
      id: 'desktop-speed',
      pillar: 'Desktop',
      label: 'Live Desktop Response Speed (TTFB)',
      passed: deskSpeedPts >= 20,
      status: deskSpeedPts >= 20 ? 'pass' : deskSpeedPts >= 10 ? 'warn' : 'fail',
      points: deskSpeedPts,
      maxPoints: 25,
      detail: `Desktop Chrome request answered in ${desktopMs} ms (HTTP ${desktopStatus}).`,
      whyItMatters: 'Fast initial response improves Core Web Vitals and keeps visitors engaged.',
    });

    // Desktop 2: Compression & Payload Efficiency (15)
    const deskCompressed = /gzip|br|deflate|zstd/i.test(desktopEncoding);
    const deskPayloadPts =
      (deskCompressed ? 8 : 0) + (desktopKb <= 250 ? 7 : desktopKb <= 500 ? 4 : 1);
    desktopChecks.push({
      id: 'desktop-payload',
      pillar: 'Desktop',
      label: 'Desktop Transfer Compression & HTML Weight',
      passed: deskPayloadPts >= 13,
      status: deskPayloadPts >= 13 ? 'pass' : deskPayloadPts >= 8 ? 'warn' : 'fail',
      points: deskPayloadPts,
      maxPoints: 15,
      detail: `${desktopKb} KB HTML payload${deskCompressed ? ` (${desktopEncoding} compression)` : ' (uncompressed)'}.`,
      whyItMatters: 'Smaller compressed documents parse faster across desktop browsers.',
    });

    // Desktop 3: Content Depth & Rendering Reliability (20)
    const deskContentPts =
      wordCount >= 450 ? 20 : wordCount >= 250 ? 14 : wordCount >= 100 ? 7 : 2;
    desktopChecks.push({
      id: 'desktop-content',
      pillar: 'Desktop',
      label: 'Page Content Depth & HTML Rendering',
      passed: deskContentPts >= 16,
      status: deskContentPts >= 16 ? 'pass' : deskContentPts >= 10 ? 'warn' : 'fail',
      points: deskContentPts,
      maxPoints: 20,
      detail: isJsShell
        ? `Only ${wordCount} readable words in initial HTML—relies on client-side JS rendering.`
        : `${wordCount} readable words extracted from desktop HTML.`,
      whyItMatters: 'Clear on-page copy explains your services thoroughly and prevents blank JS-shell delays.',
    });

    // Desktop 4: Visual Structure & Internal Navigation (15)
    const deskNavPts =
      (h1AllMatches.length === 1 && h2Count >= 2 ? 8 : h1AllMatches.length >= 1 ? 4 : 0) +
      (internalLinkCount >= 5 ? 7 : internalLinkCount >= 1 ? 3 : 0);
    desktopChecks.push({
      id: 'desktop-navigation',
      pillar: 'Desktop',
      label: 'Section Structure & Internal Navigation Links',
      passed: deskNavPts >= 12,
      status: deskNavPts >= 12 ? 'pass' : deskNavPts >= 7 ? 'warn' : 'fail',
      points: deskNavPts,
      maxPoints: 15,
      detail: `${h1AllMatches.length} H1, ${h2Count} H2 headings · ${internalLinkCount} internal site navigation link${internalLinkCount === 1 ? '' : 's'}.`,
      whyItMatters: 'Clear section headings and internal links help desktop users explore services effortlessly.',
    });

    // Desktop 5: Layout Stability (CLS Dims), Alt Coverage & Social Cards (15)
    const deskAltPts =
      imgTotal === 0 ? 5 : (altRatio >= 0.9 ? 5 : altRatio >= 0.5 ? 3 : 0);
    const deskClsPts = imgTotal === 0 ? 5 : Math.round(dimsRatio * 5);
    const deskOgPts = ogTitle && ogDesc && ogImage ? 5 : ogTitle || ogImage ? 3 : 0;
    const deskVisualPts = deskAltPts + deskClsPts + deskOgPts;
    desktopChecks.push({
      id: 'desktop-media-og',
      pillar: 'Desktop',
      label: 'CLS Image Sizing, Alt Text & Social Share Cards',
      passed: deskVisualPts >= 12,
      status: deskVisualPts >= 12 ? 'pass' : deskVisualPts >= 7 ? 'warn' : 'fail',
      points: deskVisualPts,
      maxPoints: 15,
      detail: [
        imgTotal > 0 ? `${imgWithDims}/${imgTotal} images with width/height` : '0 <img> tags',
        imgTotal > 0 ? `${altCovered}/${imgTotal} alt` : '',
        ogTitle && ogImage ? 'Open Graph complete' : 'Incomplete Open Graph',
      ]
        .filter(Boolean)
        .join(' · '),
      whyItMatters: 'Explicit image width/height stops layout jumps; alt & OG tags improve accessibility and link previews.',
    });

    // Desktop 6: Browser Security Hardening Headers (10)
    const hasCsp = Boolean(cspHeader);
    const hasXcto = /nosniff/i.test(xctoHeader);
    const hasFrameProt = Boolean(xfoHeader) || /frame-ancestors/i.test(cspHeader);
    const hasRefPolicy = Boolean(referrerHeader);
    const secHeaderPts =
      (hasCsp ? 3 : 0) + (hasXcto ? 3 : 0) + (hasFrameProt ? 2 : 0) + (hasRefPolicy ? 2 : 0);
    desktopChecks.push({
      id: 'desktop-security-headers',
      pillar: 'Desktop',
      label: 'Browser Security Headers (CSP / XFO / Nosniff)',
      passed: secHeaderPts >= 7,
      status: secHeaderPts >= 7 ? 'pass' : secHeaderPts >= 4 ? 'warn' : 'fail',
      points: secHeaderPts,
      maxPoints: 10,
      detail: [
        hasCsp ? 'CSP present' : 'Missing CSP',
        hasXcto ? 'X-Content-Type-Options: nosniff' : 'Missing nosniff',
        hasFrameProt ? 'Clickjacking protection' : 'Missing X-Frame-Options',
        hasRefPolicy ? 'Referrer-Policy set' : 'Missing Referrer-Policy',
      ].join(' · '),
      whyItMatters: 'Security headers protect visitors from clickjacking and MIME-sniffing exploits.',
    });

    const desktopScore = desktopChecks.reduce((s, c) => s + c.points, 0);

    // ========= 4. DOMAIN PILLAR (0-100) =========
    const { checks: domainChecks, domainScore } = buildDomainChecks(isHttps, hstsHeader);
    const allChecks = [...seoChecks, ...mobileChecks, ...desktopChecks, ...domainChecks];

    const lhMobilePerf = lighthouseReport?.mobile.categories.performance ?? null;
    const lhDesktopPerf = lighthouseReport?.desktop.categories.performance ?? null;
    const lhSeo =
      lighthouseReport?.mobile.categories.seo ??
      lighthouseReport?.desktop.categories.seo ??
      seoScore;

    const finalMobileScore = lhMobilePerf ?? mobileScore;
    const finalDesktopScore = lhDesktopPerf ?? desktopScore;
    const finalOverallScore = Math.round(
      (lhSeo + finalMobileScore + finalDesktopScore) / 3
    );

    const gradeLabel =
      finalOverallScore >= 85
        ? 'Strong Performance & SEO'
        : finalOverallScore >= 60
        ? 'Moderate — Core Web Vitals or SEO Gaps'
        : finalOverallScore >= 40
        ? 'Needs Optimisation Across Devices'
        : 'Critical Visibility & Speed Issues';

    const summary = hasNoindex
      ? `Critical alert: ${hostname} has a "noindex" directive hiding it from Google. Mobile Perf ${finalMobileScore}/100 · Desktop Perf ${finalDesktopScore}/100 · SEO ${lhSeo}/100.`
      : `Live check on ${hostname}: Mobile ${finalMobileScore}/100 · Desktop ${finalDesktopScore}/100 · SEO ${lhSeo}/100.`;

    res.status(200).json({
      domain: hostname,
      rootDomain,
      finalUrl: lighthouseReport?.mobile.finalUrl || finalUrl,
      auditedAt,
      resolvedIp,
      serverHeader,
      reachable: true,
      blocked: false,
      statusCode: desktopStatus,
      scores: {
        overall: finalOverallScore,
        seo: lhSeo,
        mobile: finalMobileScore,
        desktop: finalDesktopScore,
        domain: domainScore,
      },
      lighthouse: lighthouseReport ?? undefined,
      gradeLabel,
      summary,
      telemetry: {
        desktopMs,
        mobileMs,
        desktopKb,
        mobileKb,
        wordCount,
        h2Count,
        h2Sample: h2Texts.slice(0, 4),
        canonicalUrl: canonicalHref || null,
        detectedLang: detectedLang || null,
        imgTotal,
        imgDecorative,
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
        archiveYear,
        archiveMonths: archiveMonthCount,
        majesticAvailable,
        majesticRank: majesticInfo?.rank ?? null,
        refSubNets: majesticInfo?.refSubNets ?? 0,
        refIps: majesticInfo?.refIps ?? 0,
        trancoAvailable,
        trancoRank,
        wikiRefs,
        dnssec: dnssecEnabled,
        hasHsts: Boolean(hstsHeader),
        hasCaa,
        hasCsp: Boolean(cspHeader),
        hasXcto: /nosniff/i.test(xctoHeader),
      },
      detectedTitle: detectedTitle || null,
      detectedDescription: detectedDescription || null,
      detectedH1: detectedH1 || null,
      checks: allChecks,
    });
    } catch (err) {
      console.error('SEO check handler error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Unable to complete the SEO audit right now. Please try again.' });
      }
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const MIME_TYPES: Record<string, string> = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.mjs': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.json': 'application/json; charset=utf-8',
      '.xml': 'application/xml; charset=utf-8',
      '.txt': 'text/plain; charset=utf-8',
      '.webp': 'image/webp',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.woff2': 'font/woff2',
    };
    const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.mjs', '.css', '.svg', '.json', '.xml', '.txt']);
    interface CachedAsset {
      raw: Buffer;
      br?: Buffer;
      gzip?: Buffer;
      contentType: string;
      cacheControl: string;
    }
    const assetCache = new Map<string, CachedAsset>();

    const getCacheControl = (relPath: string): string => {
      if (relPath.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
      if (relPath === '/index.html') return 'public, max-age=0, must-revalidate';
      if (relPath === '/robots.txt' || relPath === '/sitemap.xml' || relPath === '/favicon.svg') {
        return 'public, max-age=3600';
      }
      return 'public, max-age=604800';
    };

    const loadStaticAsset = async (absPath: string, relPath: string): Promise<CachedAsset | null> => {
      const existing = assetCache.get(relPath);
      if (existing) return existing;
      try {
        const stat = await fs.stat(absPath);
        if (!stat.isFile()) return null;
        const raw = await fs.readFile(absPath);
        const ext = path.extname(absPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const entry: CachedAsset = {
          raw,
          contentType,
          cacheControl: getCacheControl(relPath),
        };
        if (COMPRESSIBLE_EXTS.has(ext) && raw.length > 512) {
          const [brBuf, gzBuf] = await Promise.all([
            new Promise<Buffer>((resolve) =>
              zlib.brotliCompress(
                raw,
                { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } },
                (_e, out) => resolve(out || raw)
              )
            ),
            new Promise<Buffer>((resolve) =>
              zlib.gzip(raw, { level: 6 }, (_e, out) => resolve(out || raw))
            ),
          ]);
          if (brBuf.length < raw.length) entry.br = brBuf;
          if (gzBuf.length < raw.length) entry.gzip = gzBuf;
        }
        assetCache.set(relPath, entry);
        return entry;
      } catch {
        return null;
      }
    };

    const sendAsset = (req: express.Request, res: express.Response, asset: CachedAsset) => {
      res.setHeader('Content-Type', asset.contentType);
      res.setHeader('Cache-Control', asset.cacheControl);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      res.setHeader('Vary', 'Accept-Encoding');

      const ae = String(req.headers['accept-encoding'] || '');
      if (asset.br && /\bbr\b/i.test(ae)) {
        res.setHeader('Content-Encoding', 'br');
        res.setHeader('Content-Length', String(asset.br.length));
        res.end(asset.br);
        return;
      }
      if (asset.gzip && /\bgzip\b/i.test(ae)) {
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Content-Length', String(asset.gzip.length));
        res.end(asset.gzip);
        return;
      }
      res.setHeader('Content-Length', String(asset.raw.length));
      res.end(asset.raw);
    };

    app.use(async (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      if (req.path.startsWith('/api/')) return next();

      const reqPath = req.path === '/' ? '/index.html' : req.path;
      const safeRel = path.posix.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, '');
      const candidatePath = path.join(distPath, safeRel);
      if (candidatePath.startsWith(distPath)) {
        const asset = await loadStaticAsset(candidatePath, safeRel.startsWith('/') ? safeRel : `/${safeRel}`);
        if (asset) {
          sendAsset(req, res, asset);
          return;
        }
      }

      const fallbackHtml = await loadStaticAsset(path.join(distPath, 'index.html'), '/index.html');
      if (fallbackHtml) {
        sendAsset(req, res, fallbackHtml);
        return;
      }
      next();
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lemon Marketing server running on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    const closeBrowser = lighthouseModulePromise
      ? lighthouseModulePromise.then((m) => m.closeAuditBrowser()).catch(() => {})
      : Promise.resolve();
    server.close(() => {
      void closeBrowser.finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(0), 2500).unref();
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start Lemon Marketing server:', err);
  process.exit(1);
});
