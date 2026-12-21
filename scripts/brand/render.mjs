// Renders the site's brand images with the locally installed Chrome:
//   public/og.png               1200x630 link preview, from scripts/brand/og.html
//   public/apple-touch-icon.png 180x180, from public/favicon.svg
//   public/favicon.ico          32x32 PNG in an ICO wrapper, from public/favicon.svg
// No dependencies: it drives Chrome over the DevTools protocol with Node's
// built-in fetch and WebSocket (Node 22+). Set CHROME to override the path.
//
//   node scripts/brand/render.mjs
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = new URL('../../', import.meta.url);
const file = (p) => new URL(p, root);
const chromePath = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = mkdtempSync(join(tmpdir(), 'brand-'));
const port = 9334;
const chrome = spawn(chromePath, [
  '--headless=new', `--remote-debugging-port=${port}`, '--hide-scrollbars',
  `--user-data-dir=${profile}`, 'about:blank',
]);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50 && !targets; i++) {
  await wait(200);
  targets = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).catch(() => undefined);
}
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  pending.get(m.id)?.(m);
  pending.delete(m.id);
});
const send = (method, params = {}) =>
  new Promise((r) => {
    pending.set(++id, r);
    ws.send(JSON.stringify({ id, method, params }));
  });

async function shoot(url, width, height, ready = 'true') {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  for (let i = 0; i < 100; i++) {
    const r = await send('Runtime.evaluate', { expression: ready, awaitPromise: true, returnByValue: true });
    if (r.result?.result?.value === true) break;
    await wait(100);
  }
  const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width, height, scale: 1 } });
  return Buffer.from(shot.result.data, 'base64');
}

/** An ICO file holding one PNG image (supported since Windows Vista). */
function ico(png, size) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2); // icon
  head.writeUInt16LE(1, 4); // one image
  head.writeUInt8(size, 6);
  head.writeUInt8(size, 7);
  head.writeUInt16LE(1, 10); // planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(png.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, png]);
}

const svg = readFileSync(file('public/favicon.svg'), 'utf8');
const svgPage = (size) =>
  'data:text/html,' +
  encodeURIComponent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);

try {
  writeFileSync(
    file('public/og.png'),
    await shoot(pathToFileURL(file('scripts/brand/og.html').pathname.slice(1)).href, 1200, 630,
      'document.fonts.ready.then(() => document.fonts.size > 0)'),
  );
  writeFileSync(file('public/apple-touch-icon.png'), await shoot(svgPage(180), 180, 180));
  writeFileSync(file('public/favicon.ico'), ico(await shoot(svgPage(32), 32, 32), 32));
  console.log('wrote public/og.png, public/apple-touch-icon.png, public/favicon.ico');
} finally {
  ws.close();
  chrome.kill();
  await wait(300);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
