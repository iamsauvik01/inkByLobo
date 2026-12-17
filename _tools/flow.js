// Captures the loader and a page transition in sequence.
const path = require('path');
const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file:///' + path.resolve('index.html').replace(/\\/g, '/'));
  const snap = async (n, ms) => { await new Promise((r) => setTimeout(r, ms)); await p.screenshot({ path: `_tools/shots/f-${n}.jpg`, type: 'jpeg', quality: 55 }); };
  await snap(0, 900); await snap(1, 1400); await snap(2, 2200);
  await p.click('.hdr__nav a[href="academy.html"]');
  await snap(3, 650);
  await p.waitForNavigation().catch(() => {});
  await snap(4, 150); await snap(5, 1600);
  console.log(errs.join('\n') || 'no errors', p.url());
  await b.close();
})();
