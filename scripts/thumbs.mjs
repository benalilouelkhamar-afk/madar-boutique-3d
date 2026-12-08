import puppeteer from 'puppeteer-core';
import { PRODUCTS } from '../src/data.js';
import sharp from 'sharp';
import fs from 'fs';
fs.mkdirSync('public/img/products', { recursive: true });
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
await p.setViewport({ width: 800, height: 1000, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.log('[pageerror]', e.message));
for (const pr of PRODUCTS) for (let c = 0; c < pr.colors.length; c++) {
  await p.goto(`http://localhost:5173/render.html?id=${pr.id}&c=${c}`, { waitUntil: 'load' });
  await p.waitForFunction('window.__ready', { timeout: 60000 });
  await new Promise((r) => setTimeout(r, 800));
  const buf = await p.screenshot({ omitBackground: true, type: 'png' });
  await sharp(buf).trim({ threshold: 1 }).extend({ top: 30, bottom: 30, left: 30, right: 30, background: { r: 0, g: 0, b: 0, alpha: 0 } }).resize(700, 700, { fit: 'inside' }).webp({ quality: 86 }).toFile(`public/img/products/${pr.id}-${c}.webp`);
  console.log('ok', pr.id, c);
}
await b.close();
