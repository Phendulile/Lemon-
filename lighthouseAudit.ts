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
const inflightAudits = new Map<string, Promise<DualLighthouseReport>>();

function enqueueChromiumTask<T>(task: () => Promise<T>): Promise<T> {
  const run = queueTail.then(task, task);
  queueTail = run.then(
    () => undefined,
    () => undefined
  );
  return run;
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
