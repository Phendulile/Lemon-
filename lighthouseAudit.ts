/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import puppeteer, { type Browser } from 'puppeteer';
import lighthouse, { desktopConfig, type Config, type Flags } from 'lighthouse';
import {
  buildEmptyStrategyReport,
  mapLhrToStrategyReport,
  type DualLighthouseReport,
  type LighthouseCategoryKey,
  type LighthouseDiagnosticItem,
  type LighthouseMetricItem,
  type LighthouseStrategyReport,
  type RawLhrLike,
} from './src/lib/lighthouseMapper.ts';

export type {
  DualLighthouseReport,
  LighthouseCategoryKey,
  LighthouseDiagnosticItem,
  LighthouseMetricItem,
  LighthouseStrategyReport,
};

// Keep one warm shared Chromium process and serialize Lighthouse CDP runs so full CPU
// goes cleanly to each strategy without multi-browser starvation or CDP contention
let sharedBrowserPromise: Promise<Browser> | null = null;
let queueTail: Promise<void> = Promise.resolve();

const REPORT_CACHE_TTL_MS = 3 * 60 * 1000;
const reportCache = new Map<string, { expiresAt: number; report: LighthouseStrategyReport }>();
const inflightDualAudits = new Map<string, Promise<DualLighthouseReport>>();
const inflightSingleAudits = new Map<string, Promise<LighthouseStrategyReport>>();

const FAST_MOBILE_CONFIG: Config = {
  extends: 'lighthouse:default',
  settings: {
    pauseAfterFcpMs: 300,
    pauseAfterLoadMs: 300,
    networkQuietThresholdMs: 400,
    cpuQuietThresholdMs: 400,
  },
};

const FAST_DESKTOP_CONFIG: Config = {
  ...desktopConfig,
  settings: {
    ...desktopConfig.settings,
    pauseAfterFcpMs: 300,
    pauseAfterLoadMs: 300,
    networkQuietThresholdMs: 400,
    cpuQuietThresholdMs: 400,
  },
};

function enqueueChromiumTask<T>(task: () => Promise<T>): Promise<T> {
  const run = queueTail.then(task, task);
  queueTail = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function launchLocalBrowser(): Promise<Browser> {
  return puppeteer.launch({
    headless: 'shell',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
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
}

async function getSharedBrowser(): Promise<Browser> {
  if (sharedBrowserPromise) {
    try {
      const existing = await sharedBrowserPromise;
      if (existing.connected) return existing;
    } catch {
      // Relaunch below
    }
    sharedBrowserPromise = null;
  }

  sharedBrowserPromise = launchLocalBrowser().catch((err) => {
    sharedBrowserPromise = null;
    throw err;
  });

  const browser = await sharedBrowserPromise;
  browser.once('disconnected', () => {
    sharedBrowserPromise = null;
  });
  return browser;
}

export async function warmAuditBrowser(): Promise<void> {
  try {
    await getSharedBrowser();
  } catch {
    // Non-fatal warm-up error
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

    const resp = await fetch(endpoint.toString(), { signal: AbortSignal.timeout(25000) });
    if (!resp.ok) return null;
    const json = (await resp.json()) as { lighthouseResult?: RawLhrLike };
    if (!json?.lighthouseResult) return null;
    return mapLhrToStrategyReport(strategy, targetUrl, json.lighthouseResult);
  } catch {
    return null;
  }
}

async function runSingleStrategyOnBrowser(
  browser: Browser,
  targetUrl: string,
  strategy: 'mobile' | 'desktop',
  assertPublicHost: (hostname: string) => Promise<boolean>
): Promise<LighthouseStrategyReport> {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  try {
    // Prevent esbuild/tsx keepNames helper (__name) ReferenceError inside Lighthouse page.evaluate
    const esbuildNameShim = 'globalThis.__name = globalThis.__name || ((t) => t);';
    await page.evaluateOnNewDocument(esbuildNameShim);
    await page.evaluate(esbuildNameShim);

    const flags: Flags = {
      logLevel: 'error',
      output: 'json',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      disableFullPageScreenshot: true,
      maxWaitForFcp: 9000,
      maxWaitForLoad: 12000,
    };

    const config = strategy === 'desktop' ? FAST_DESKTOP_CONFIG : FAST_MOBILE_CONFIG;

    const runnerResult = await Promise.race([
      lighthouse(
        targetUrl,
        flags,
        config,
        page as unknown as Parameters<typeof lighthouse>[3]
      ),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Lighthouse ${strategy} audit timed out.`)), 35000)
      ),
    ]);

    if (!runnerResult?.lhr) {
      return buildEmptyStrategyReport(strategy, targetUrl, 'Lighthouse returned no report.');
    }

    const report = mapLhrToStrategyReport(
      strategy,
      targetUrl,
      runnerResult.lhr as unknown as RawLhrLike
    );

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
    await context.close().catch(() => {});
  }
}

export async function runSingleStrategyAudit(
  targetUrl: string,
  strategy: 'mobile' | 'desktop',
  assertPublicHost: (hostname: string) => Promise<boolean>
): Promise<LighthouseStrategyReport> {
  const cacheKey = `${strategy}:${targetUrl}`;
  const cached = reportCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.report;
  }

  const existing = inflightSingleAudits.get(cacheKey);
  if (existing) return existing;

  const promise = (async () => {
    const psiDirect = await tryPsiApiWithKey(targetUrl, strategy);
    if (psiDirect) {
      reportCache.set(cacheKey, { expiresAt: Date.now() + REPORT_CACHE_TTL_MS, report: psiDirect });
      return psiDirect;
    }

    const report = await enqueueChromiumTask(async () => {
      const browser = await getSharedBrowser();
      return runSingleStrategyOnBrowser(browser, targetUrl, strategy, assertPublicHost);
    });

    if (!report.runtimeError) {
      reportCache.set(cacheKey, { expiresAt: Date.now() + REPORT_CACHE_TTL_MS, report });
    }
    return report;
  })().finally(() => {
    inflightSingleAudits.delete(cacheKey);
  });

  inflightSingleAudits.set(cacheKey, promise);
  return promise;
}

export async function runPageSpeedLighthouseAudit(
  targetUrl: string,
  assertPublicHost: (hostname: string) => Promise<boolean>
): Promise<DualLighthouseReport> {
  const existing = inflightDualAudits.get(targetUrl);
  if (existing) return existing;

  const promise = (async () => {
    const mobile = await runSingleStrategyAudit(targetUrl, 'mobile', assertPublicHost);
    const desktop = await runSingleStrategyAudit(targetUrl, 'desktop', assertPublicHost);
    return { mobile, desktop };
  })().finally(() => {
    inflightDualAudits.delete(targetUrl);
  });

  inflightDualAudits.set(targetUrl, promise);
  return promise;
}
