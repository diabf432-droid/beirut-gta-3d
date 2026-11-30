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
import { spawn, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const { chromium } = pw;
const PORT = Number(process.env.VERIFY_PORT ?? 4175);
// Point VERIFY_BASE at a deployed URL to verify the live app instead of a
// locally spawned preview server (no server is started in that case).
const EXTERNAL_BASE = process.env.VERIFY_BASE;
const BASE = EXTERNAL_BASE ?? `http://127.0.0.1:${PORT}`;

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

const server = EXTERNAL_BASE
  ? null
  : spawn('npx', ['vite', 'preview', '--port', String(PORT), '--host', '127.0.0.1'], {
      stdio: 'ignore',
      detached: false,
    });

let browser;
try {
  assert(await waitForServer(), `app responds at ${BASE}`);

  // MOBILE=1 emulates a phone so the same assertions run at a phone viewport
  // with touch enabled (the game shows its touch controls and drops heavy post-FX).
  const MOBILE = process.env.MOBILE === '1';
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage(
    MOBILE
      ? {
          viewport: { width: 390, height: 844 },
          deviceScaleFactor: 3,
          isMobile: true,
          hasTouch: true,
        }
      : { viewport: { width: 1280, height: 720 } },
  );
  console.log(`      viewport: ${MOBILE ? '390x844 (mobile, touch)' : '1280x720 (desktop)'}`);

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

  try {
    await page.waitForSelector('canvas', { timeout: 20000 });
  } catch (err) {
    // Distinguish "the game never started" from "the canvas exists but is not visible".
    const diag = await page.evaluate(() => {
      const canvases = [...document.querySelectorAll('canvas')].map((c) => {
        const r = c.getBoundingClientRect();
        const st = getComputedStyle(c);
        return {
          w: Math.round(r.width),
          h: Math.round(r.height),
          display: st.display,
          visibility: st.visibility,
          opacity: st.opacity,
        };
      });
      return {
        canvases,
        buttons: [...document.querySelectorAll('button')].map((b) =>
          (b.textContent || '').trim().slice(0, 24),
        ),
        text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 240),
      };
    });
    console.log('      diagnostics: ' + JSON.stringify(diag));
    console.log('      console errors: ' + JSON.stringify(consoleErrors.slice(0, 6)));
    console.log('      page errors: ' + JSON.stringify(pageErrors.slice(0, 6)));
    throw err;
  }
  await page.waitForTimeout(6000); // let a few frames render and assets settle

  const view = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return null;
    return { width: canvas.width, height: canvas.height };
  });
  assert(!!view, 'game canvas is mounted');
  assert(!!view && view.width > 0 && view.height > 0, 'canvas has a renderable size');

  // Capture the canvas element itself. Reading a WebGL canvas through
  // drawImage() returns an empty buffer unless preserveDrawingBuffer is set,
  // so measure the composited element screenshot instead.
  const shotPath = join(tmpdir(), 'phase1-canvas.png');
  // The HUD minimap is also a <canvas>; target the three.js render surface.
  await page.locator('canvas[data-engine]').first().screenshot({ path: shotPath });
  const stat = (fmt) =>
    Number(execFileSync('convert', [shotPath, '-format', `%[fx:${fmt}]`, 'info:']).toString().trim());
  const stats = { mean: stat('mean'), stdDev: stat('standard_deviation') };

  assert(!!stats && Number.isFinite(stats.mean), 'frame buffer could be sampled');
  if (stats) {
    console.log(
      `      mean=${stats.mean.toFixed(3)} stdDev=${stats.stdDev.toFixed(3)} (${shotPath})`,
    );
    assert(stats.mean > 0.01, 'scene is not rendering pure black');
    assert(stats.stdDev > 0.02, 'scene has visible detail (non-blank frame)');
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
  if (server) server.kill('SIGTERM');
}

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
console.log('\nAll Phase 1 render checks passed');
