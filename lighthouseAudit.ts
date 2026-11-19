/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import puppeteer from 'puppeteer';
import lighthouse, { desktopConfig, type Flags } from 'lighthouse';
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

// Serialize heavy Chromium Lighthouse runs cleanly to avoid container RAM spikes
let queueTail: Promise<void> = Promise.resolve();
const inflightDualAudits = new Map<string, Promise<DualLighthouseReport>>();
const inflightSingleAudits = new Map<string, Promise<LighthouseStrategyReport>>();

function enqueueChromiumTask<T>(task: () => Promise<T>): Promise<T> {
  const run = queueTail.then(task, task);
  queueTail = run.then(
    () => undefined,
    () => undefined
  );
  return run;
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

async function runSingleStrategyOnBrowser(
  browser: Awaited<ReturnType<typeof puppeteer.launch>>,
  targetUrl: string,
  strategy: 'mobile' | 'desktop',
  assertPublicHost: (hostname: string) => Promise<boolean>
): Promise<LighthouseStrategyReport> {
  const page = await browser.newPage();
  try {
    // Prevent esbuild/tsx keepNames helper (__name) ReferenceError inside Lighthouse page.evaluate
    const esbuildNameShim = 'globalThis.__name = globalThis.__name || ((t) => t);';
    await page.evaluateOnNewDocument(esbuildNameShim);
    await page.evaluate(esbuildNameShim);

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
  }
}

function launchLocalBrowser() {
  return puppeteer.launch({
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
}

export async function runSingleStrategyAudit(
  targetUrl: string,
  strategy: 'mobile' | 'desktop',
  assertPublicHost: (hostname: string) => Promise<boolean>
): Promise<LighthouseStrategyReport> {
  const psiDirect = await tryPsiApiWithKey(targetUrl, strategy);
  if (psiDirect) return psiDirect;

  const key = `${strategy}:${targetUrl}`;
  const existing = inflightSingleAudits.get(key);
  if (existing) return existing;

  const promise = enqueueChromiumTask(async () => {
    const browser = await launchLocalBrowser();
    try {
      return await runSingleStrategyOnBrowser(browser, targetUrl, strategy, assertPublicHost);
    } finally {
      await browser.close().catch(() => {});
    }
  }).finally(() => {
    inflightSingleAudits.delete(key);
  });

  inflightSingleAudits.set(key, promise);
  return promise;
}

export async function runPageSpeedLighthouseAudit(
  targetUrl: string,
  assertPublicHost: (hostname: string) => Promise<boolean>
): Promise<DualLighthouseReport> {
  const [psiMob, psiDesk] = await Promise.all([
    tryPsiApiWithKey(targetUrl, 'mobile'),
    tryPsiApiWithKey(targetUrl, 'desktop'),
  ]);
  if (psiMob && psiDesk) {
    return { mobile: psiMob, desktop: psiDesk };
  }

  const existing = inflightDualAudits.get(targetUrl);
  if (existing) return existing;

  const promise = enqueueChromiumTask(async () => {
    const browser = await launchLocalBrowser();
    try {
      const mobile =
        psiMob ?? (await runSingleStrategyOnBrowser(browser, targetUrl, 'mobile', assertPublicHost));
      const desktop =
        psiDesk ??
        (await runSingleStrategyOnBrowser(browser, targetUrl, 'desktop', assertPublicHost));
      return { mobile, desktop };
    } finally {
      await browser.close().catch(() => {});
    }
  }).finally(() => {
    inflightDualAudits.delete(targetUrl);
  });

  inflightDualAudits.set(targetUrl, promise);
  return promise;
}
