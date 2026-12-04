'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOTS = ['1-thesis.jpg', '2-decision.jpg', '3-stranded.jpg', '4-debrief.jpg'];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function run() {
  const server = http.createServer((req, res) => {
    const clean = (req.url || '/').split('?')[0];
    if (clean === '/check.html') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<!doctype html><html><body><canvas id="c"></canvas></body></html>');
      return;
    }
    const fp = path.join(ROOT, clean);
    if (!fs.existsSync(fp)) {
      res.writeHead(404);
      res.end('404');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'image/jpeg' });
    fs.createReadStream(fp).pipe(res);
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const debugPort = 9750 + Math.floor(Math.random() * 150);
  const profileDir = path.join(ROOT, '.cdp-shotcheck');
  fs.rmSync(profileDir, { recursive: true, force: true });

  const chrome = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--no-first-run',
      '--window-size=1280,720',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${profileDir}`,
      `http://127.0.0.1:${port}/check.html`
    ],
    { stdio: 'ignore' }
  );

  try {
    let ws = null;
    for (let i = 0; i < 40; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) {
          ws = new WebSocket(page.webSocketDebuggerUrl);
          await new Promise((res, rej) => {
            ws.addEventListener('open', res, { once: true });
            ws.addEventListener('error', rej, { once: true });
          });
          break;
        }
      } catch (e) {}
      await sleep(150);
    }

    let seq = 1;
    const pending = new Map();
    ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        const p = pending.get(m.id);
        pending.delete(m.id);
        if (m.error) p.reject(new Error(m.error.message));
        else p.resolve(m.result);
      }
    });
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = seq++;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await sleep(600);
    for (const file of SHOTS) {
      const expr = `(async () => {
        const img = new Image();
        img.src = 'http://127.0.0.1:${port}/screenshots/${file}';
        await new Promise((r, j) => { img.onload = r; img.onerror = j; });
        const c = document.getElementById('c');
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        const total = c.width * c.height;
        let lumSum = 0;
        let deepShadow = 0;
        const buckets = Object.create(null);
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          lumSum += lum;
          if (lum < 25) deepShadow++;
          const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
          buckets[key] = (buckets[key] || 0) + 1;
        }
        let maxBucket = 0;
        for (const k in buckets) if (buckets[k] > maxBucket) maxBucket = buckets[k];
        return {
          file: '${file}',
          width: img.width,
          height: img.height,
          meanBrightness: +(lumSum / total).toFixed(1),
          deepShadowPct: +((deepShadow / total) * 100).toFixed(2),
          maxFlatColorPct: +((maxBucket / total) * 100).toFixed(2)
        };
      })()`;

      const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      const info = res.result.value;
      console.log(
        `${info.file.padEnd(16)} | ${info.width}x${info.height} | MeanBright=${info.meanBrightness} | DeepShadow=${info.deepShadowPct}% | MaxFlatBucket=${info.maxFlatColorPct}%`
      );
      if (info.width !== 1280 || info.height !== 720) {
        throw new Error(`Invalid dimensions for ${file}: ${info.width}x${info.height}`);
      }
    }

    ws.close();
  } finally {
    chrome.kill();
    server.close();
    setTimeout(() => {
      try {
        fs.rmSync(profileDir, { recursive: true, force: true });
      } catch (e) {}
    }, 300);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
