// Writes every figure as SVG and rasterises it to a 3x PNG (the PNGs go into the Word file).
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIGURES } from './figs.mjs';
import { openChrome } from './cdp.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'figs');
mkdirSync(out, { recursive: true });

export async function renderFigures(chrome) {
  const sizes = {};
  for (const [name, fn] of Object.entries(FIGURES)) {
    const svg = fn();
    writeFileSync(join(out, name), svg);
    const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
    sizes[name] = { w, h };
    await chrome.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 3, mobile: false });
    await chrome.goto('file://' + join(out, name));
    const r = await chrome.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
    writeFileSync(join(out, name.replace('.svg', '.png')), Buffer.from(r.data, 'base64'));
  }
  await chrome.send('Emulation.clearDeviceMetricsOverride');
  return sizes;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const chrome = await openChrome();
  try { console.log(await renderFigures(chrome)); } finally { await chrome.close(); }
}
