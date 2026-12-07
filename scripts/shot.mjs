import puppeteer from 'puppeteer-core';
const [,, url, out, w = '1440', h = '900', js = ''] = process.argv;
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
await p.setViewport({ width: +w, height: +h, deviceScaleFactor: 1, isMobile: +w < 600, hasTouch: +w < 600 });
p.on('console', (m) => { if (['error', 'warn'].includes(m.type())) console.log('[' + m.type() + ']', m.text()); });
p.on('pageerror', (e) => console.log('[pageerror]', e.message));
await p.evaluateOnNewDocument(() => { window.__SHOT__ = true; });
await p.goto(url, { waitUntil: 'load', timeout: 90000 });
await new Promise((r) => setTimeout(r, +(process.env.WAIT||7000)));
if (js) { await p.evaluate(js); await new Promise((r) => setTimeout(r, 2500)); }
await p.screenshot({ path: out, type: out.endsWith('.png') ? 'png' : 'jpeg', ...(out.endsWith('.png') ? {} : { quality: 85 }) });
await b.close();
