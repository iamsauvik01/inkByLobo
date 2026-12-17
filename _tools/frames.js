// Loads each video in headless Chrome, grabs frames at a few timestamps, writes posters + a contact sheet.
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const sharp = require('sharp');

const VID = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]);
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  const files = fs.readdirSync(VID).filter(f => f.endsWith('.mp4')).sort();
  const tiles = [];
  for (const f of files) {
    const url = 'file:///' + path.join(VID, f).replace(/\\/g, '/');
    await page.goto('file:///' + path.join(__dirname, 'blank.html').replace(/\\/g, '/'));
    const res = await page.evaluate(async (url) => {
      const v = document.createElement('video');
      v.muted = true; v.src = url; 
      document.body.appendChild(v);
      await new Promise((r, j) => { v.onloadeddata = r; v.onerror = () => j(new Error('load ' + (v.error && v.error.code))); });
      const out = { w: v.videoWidth, h: v.videoHeight, d: v.duration, frames: [] };
      for (const t of [0.15, 0.5, 0.85]) {
        v.currentTime = v.duration * t;
        await new Promise(r => v.onseeked = r);
        const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
        c.getContext('2d').drawImage(v, 0, 0);
        out.frames.push(c.toDataURL('image/jpeg', 0.85));
      }
      return out;
    }, url).catch(e => ({ err: e.message }));
    if (res.err) { console.log(f, 'ERR', res.err); continue; }
    console.log(f, `${res.w}x${res.h}`, res.d.toFixed(1) + 's');
    const bufs = res.frames.map(d => Buffer.from(d.split(',')[1], 'base64'));
    await sharp(bufs[1]).resize({ width: 900 }).webp({ quality: 75 }).toFile(path.join(OUT, f.replace('.mp4', '.webp')));
    for (const b of bufs) {
      tiles.push(await sharp(b).resize(200, 356, { fit: 'cover' }).composite([{ input: Buffer.from(`<svg width="200" height="356"><rect width="60" height="30" fill="red"/><text x="5" y="23" font-size="20" fill="white" font-family="Arial">${f.slice(1, 3)}</text></svg>`), top: 0, left: 0 }]).png().toBuffer());
    }
  }
  await browser.close();
  const cols = 9, rows = Math.ceil(tiles.length / cols);
  await sharp({ create: { width: cols * 200, height: rows * 356, channels: 3, background: '#000' } })
    .composite(tiles.map((t, k) => ({ input: t, left: (k % cols) * 200, top: Math.floor(k / cols) * 356 })))
    .jpeg({ quality: 70 }).toFile(path.resolve(__dirname, 'vcontact.jpg'));
})();
