/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { IncomingMessage, ServerResponse } from 'http';
import dnsSync from 'dns';
import dns from 'dns/promises';
import net from 'net';
import tls from 'tls';

// Prefer IPv4 on serverless hosts (e.g. AWS/Vercel) that lack outbound IPv6 routing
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

async function resolvePreferredIp(hostname: string): Promise<string | null> {
  try {
    const results = await dns.lookup(hostname, { all: true });
    const ipv4 = results.find((r) => net.isIPv4(r.address));
    return ipv4?.address || results[0]?.address || null;
  } catch {
    return null;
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

    socket.setTimeout(3000, () => {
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

function sendJson(res: ServerResponse, statusCode: number, body: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

const META_CACHE_TTL_MS = 60 * 1000;
const metaCache = new Map<string, { expiresAt: number; payload: Record<string, unknown> }>();

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const rawDomain = reqUrl.searchParams.get('domain') || '';
    const parsedUrl = normalizeTargetUrl(rawDomain);

    if (!parsedUrl) {
      sendJson(res, 400, {
        error: 'Please enter a valid domain name (for example, yourbusiness.com).',
      });
      return;
    }

    const hostname = parsedUrl.hostname;
    const cacheKey = parsedUrl.toString();
    const cachedMeta = metaCache.get(cacheKey);
    if (cachedMeta && cachedMeta.expiresAt > Date.now()) {
      sendJson(res, 200, cachedMeta.payload);
      return;
    }

    if (!(await assertPublicHostname(hostname))) {
      sendJson(res, 404, {
        error: `We could not resolve "${hostname}" to a public website address. Double-check the domain spelling.`,
      });
      return;
    }

    const auditedAt = new Date().toISOString();
    const rootDomain = toRootDomain(hostname);

    const fetchWithFallback = async (ua: string, method: 'GET' | 'HEAD' = 'GET') => {
      const candidates = [parsedUrl.toString()];
      if (parsedUrl.protocol === 'https:') {
        candidates.push(`http://${hostname}${parsedUrl.pathname}`);
      }
      if (!hostname.startsWith('www.')) {
        candidates.push(`https://www.${hostname}${parsedUrl.pathname}`);
      }

      for (const candidate of candidates) {
        try {
          if (method === 'HEAD') {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 3500);
            const t0 = Date.now();
            try {
              const r = await fetch(candidate, {
                method: 'HEAD',
                redirect: 'follow',
                signal: ctrl.signal,
                headers: { 'User-Agent': ua },
              });
              return { response: r, finalUrl: r.url || candidate, statusCode: r.status, ttfbMs: Date.now() - t0 };
            } finally {
              clearTimeout(timer);
            }
          }
          return await fetchSafeWithRedirects(candidate, 6000, ua);
        } catch {
          // Try next candidate
        }
      }
      return null;
    };

    const [
      resolvedIp,
      tlsInfo,
      mxRecords,
      txtRecords,
      dmarcRecords,
      dnssecEnabled,
      desktopFetch,
      mobileHeadFetch,
      initialRobotsRes,
      initialSitemapRes,
    ] = await Promise.all([
      resolvePreferredIp(hostname),
      inspectTlsCertificate(hostname),
      dns.resolveMx(rootDomain).catch(() => []),
      dns.resolveTxt(rootDomain).catch(() => []),
      dns.resolveTxt(`_dmarc.${rootDomain}`).catch(() => []),
      checkDnssecAd(rootDomain),
      fetchWithFallback(DESKTOP_UA, 'GET'),
      fetchWithFallback(MOBILE_UA, 'HEAD'),
      fetchTextSimple(`${parsedUrl.origin}/robots.txt`, 2200),
      fetchTextSimple(`${parsedUrl.origin}/sitemap.xml`, 2200),
    ]);

    const hasMx = mxRecords.length > 0;
    const flatTxt = txtRecords.flat().join(' ');
    const hasSpf = /v=spf1/i.test(flatTxt);
    const hasDmarc = /v=DMARC1/i.test(dmarcRecords.flat().join(' '));

    if (!desktopFetch && !mobileHeadFetch) {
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
          seo: null,
          mobile: null,
          desktop: null,
        },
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

    const primaryFetch = desktopFetch || (await fetchWithFallback(MOBILE_UA, 'GET'))!;
    const { response: dResp, finalUrl, statusCode: desktopStatus, ttfbMs: desktopMs } = primaryFetch;
    const finalOrigin = new URL(finalUrl).origin;
    const desktopCt = dResp.headers.get('content-type') || '';
    const serverHeader = dResp.headers.get('server') || null;
    const desktopHtml =
      desktopCt.includes('text/html') || desktopCt.includes('application/xhtml') || !desktopCt
        ? (await dResp.text()).slice(0, 500_000)
        : '';
    const mobileMs = mobileHeadFetch ? mobileHeadFetch.ttfbMs : desktopMs;

    const [robotsRes, sitemapRes] =
      finalOrigin === parsedUrl.origin
        ? [initialRobotsRes, initialSitemapRes]
        : await Promise.all([
            fetchTextSimple(`${finalOrigin}/robots.txt`, 2000),
            fetchTextSimple(`${finalOrigin}/sitemap.xml`, 2000),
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
      (/<urlset[\s>]/i.test(effectiveSitemap.text) ||
        /<sitemapindex[\s>]/i.test(effectiveSitemap.text));
    const sitemapUrlCount = sitemapIsXml
      ? (effectiveSitemap.text.match(/<(url|sitemap)\b/gi) || []).length
      : 0;

    const titleMatch = desktopHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const detectedTitle = titleMatch ? decodeHtmlEntities(titleMatch[1]) : '';
    const detectedDescription = parseMetaContent(desktopHtml, 'name', 'description');
    const canonicalHref = parseLinkHref(desktopHtml, 'canonical');
    const htmlLangMatch = desktopHtml.match(
      /<html[^>]+lang=(?:"([^"]+)"|'([^']+)'|([a-zA-Z0-9-]+))/i
    );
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

    const payload = {
      domain: hostname,
      rootDomain,
      finalUrl,
      auditedAt,
      resolvedIp,
      serverHeader,
      reachable: desktopStatus > 0 && desktopStatus < 400,
      blocked: desktopStatus === 403 || desktopStatus === 429,
      statusCode: desktopStatus,
      scores: {
        overall: null,
        seo: null,
        mobile: null,
        desktop: null,
      },
      gradeLabel: 'Metadata & Server Check Complete',
      summary: `Live HTML, SSL & DNS check completed on ${hostname}.`,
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
    };
    metaCache.set(cacheKey, { expiresAt: Date.now() + META_CACHE_TTL_MS, payload });
    sendJson(res, 200, payload);
  } catch (err) {
    sendJson(res, 500, {
      error:
        err instanceof Error
          ? err.message
          : 'Live website check encountered a server error.',
    });
  }
}
