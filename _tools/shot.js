// Screenshot a page at several scroll positions. Usage: node shot.js <file> <outPrefix> <width> <height> <scrollY,scrollY,...> [skipLoader]
const path = require('path');
const puppeteer = require('puppeteer-core');

(async () => {
  const [file, prefix, w = 1440, h = 900, ys = '0'] = process.argv.slice(2);
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: +w, height: +h, deviceScaleFactor: 1, isMobile: +w < 700, hasTouch: +w < 700 });
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ' ' + m.text()); });
  await page.evaluateOnNewDocument(() => sessionStorage.setItem('ibl-seen', '1'));
  await page.goto('file:///' + path.resolve(file).replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 3500));
  const list = ys.split(',').map((v) => (isNaN(+v) ? v : +v));
  for (let i = 0; i < list.length; i++) {
    await page.evaluate((y) => { if (typeof y === 'string') { const [s, o] = y.split('@'); const el = document.querySelector(s); y = el.getBoundingClientRect().top + scrollY + (+o || 0); } window.scrollTo(0, y); }, list[i]);
    await new Promise((r) => setTimeout(r, 2200));
    await page.screenshot({ path: `${prefix}-${i}.jpg`, type: 'jpeg', quality: 60 });
  }
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  console.log('scrollHeight', H);
  console.log(errors.join('\n') || 'no errors');
  await browser.close();
})();
