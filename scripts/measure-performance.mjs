/* global window, requestAnimationFrame */
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const PORT = 4173;
const URL = `http://127.0.0.1:${PORT}`;

async function waitForServer(url, timeoutMs = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Preview server did not start at ${url}`);
}

const server = spawn(
  process.execPath,
  [
    'node_modules/vite/bin/vite.js',
    'preview',
    '--host',
    '127.0.0.1',
    '--port',
    String(PORT),
    '--strictPort',
  ],
  { stdio: 'ignore' },
);

try {
  await waitForServer(URL);

  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.addInitScript(() => {
    window.__lcp = 0;
    window.__cls = 0;
    window.__longTasks = [];
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      window.__lcp = entries[entries.length - 1]?.startTime ?? 0;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__longTasks.push(entry.duration);
    }).observe({ type: 'longtask', buffered: true });
  });

  await page.goto(`${URL}/protocol/dns`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    const resources = performance.getEntriesByType('resource');
    const js = resources.filter((entry) => entry.name.endsWith('.js'));
    return {
      lcpMs: Math.round(window.__lcp),
      cls: Number(window.__cls.toFixed(4)),
      longTasksMs: window.__longTasks.map((value) => Math.round(value)),
      domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
      loadMs: Math.round(navigation.loadEventEnd),
      totalTransferBytes: resources.reduce((sum, entry) => sum + (entry.transferSize ?? 0), 0),
      jsTransferBytes: js.reduce((sum, entry) => sum + (entry.transferSize ?? 0), 0),
      jsFiles: js.map((entry) => ({
        name: entry.name.split('/').pop(),
        transferBytes: entry.transferSize ?? 0,
      })),
    };
  });

  await page.goto(`${URL}/protocol/tcp`, { waitUntil: 'networkidle' });
  await page.getByRole('combobox').selectOption('0.5');
  await page.getByTestId('timeline-play').click();

  const fps = await page.evaluate(async () => {
    let frames = 0;
    const started = performance.now();
    await new Promise((resolve) => {
      const tick = (now) => {
        frames += 1;
        if (now - started < 500) {
          requestAnimationFrame(tick);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(tick);
    });
    return Number((frames / ((performance.now() - started) / 1000)).toFixed(1));
  });

  console.log(JSON.stringify({ ...metrics, animationFps: fps }, null, 2));
  await browser.close();
} finally {
  server.kill();
}
