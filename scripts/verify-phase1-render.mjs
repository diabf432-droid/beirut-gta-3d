/**
 * Phase 1 render smoke check.
 *
 * Boots the production build in headless Chromium, starts a game, and asserts:
 *   - the WebGL renderer comes up and the canvas has a real size
 *   - the scene actually draws something (pixel variance, not a blank buffer)
 *   - no shader compile/link errors or runtime exceptions are reported
 *
 * Exits non-zero on any failure so it can be used as a regression check.
 */
import pw from '/opt/appjet/browser/node_modules/playwright/index.js';
import { spawn } from 'node:child_process';

const { chromium } = pw;
const PORT = Number(process.env.VERIFY_PORT ?? 4175);
const BASE = `http://127.0.0.1:${PORT}`;

const failures = [];
const assert = (ok, message) => {
  if (!ok) failures.push(message);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${message}`);
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer(timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(BASE, { redirect: 'follow' });
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(400);
  }
  return false;
}

const server = spawn(
  'npx',
  ['vite', 'preview', '--port', String(PORT), '--host', '127.0.0.1'],
  { stdio: 'ignore', detached: false },
);

let browser;
try {
  assert(await waitForServer(), 'preview server responds');

  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => pageErrors.push(e.message));

  await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 30000 });

  // The title screen is localised; pick the primary action button by position.
  const started = await page.evaluate(() => {
    const buttons = [...document.querySelectorAll('button')];
    const play = buttons[buttons.length - 1];
    if (!play) return false;
    play.click();
    return true;
  });
  assert(started, 'title screen exposes a start control');

  await page.waitForSelector('canvas', { timeout: 20000 });
  await page.waitForTimeout(6000); // let a few frames render and assets settle

  const view = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return null;
    return { width: canvas.width, height: canvas.height };
  });
  assert(!!view, 'game canvas is mounted');
  assert(!!view && view.width > 0 && view.height > 0, 'canvas has a renderable size');

  // Sample the drawn frame: a blank/unlit buffer has near-zero variance.
  const stats = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return null;
    const sample = document.createElement('canvas');
    sample.width = 320;
    sample.height = 180;
    const ctx = sample.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(canvas, 0, 0, sample.width, sample.height);
    const data = ctx.getImageData(0, 0, sample.width, sample.height).data;
    let sum = 0;
    let sumSq = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      const v = (data[i] + data[i + 1] + data[i + 2]) / 3;
      sum += v;
      sumSq += v * v;
      count += 1;
    }
    const mean = sum / count;
    return { mean, stdDev: Math.sqrt(sumSq / count - mean * mean) };
  });

  assert(!!stats, 'frame buffer could be sampled');
  if (stats) {
    console.log(`      mean=${stats.mean.toFixed(2)} stdDev=${stats.stdDev.toFixed(2)}`);
    assert(stats.mean > 3, 'scene is not rendering pure black');
    assert(stats.stdDev > 4, 'scene has visible detail (non-blank frame)');
  }

  const shaderErrors = consoleErrors.filter((e) =>
    /Shader Error|WebGLProgram|shader|GLSL|compile/i.test(e),
  );
  assert(shaderErrors.length === 0, 'no shader compile/link errors');
  assert(pageErrors.length === 0, 'no uncaught page errors');

  if (consoleErrors.length) {
    console.log('      console errors: ' + JSON.stringify(consoleErrors.slice(0, 8)));
  }
} catch (err) {
  failures.push(`unexpected error: ${err instanceof Error ? err.message : String(err)}`);
  console.error(err);
} finally {
  if (browser) await browser.close().catch(() => {});
  server.kill('SIGTERM');
}

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
console.log('\nAll Phase 1 render checks passed');
