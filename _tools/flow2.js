const path = require('path');
const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.evaluateOnNewDocument(() => sessionStorage.setItem('ibl-seen', '1'));
  await p.goto('file:///' + path.resolve('index.html').replace(/\\/g, '/'));
  await new Promise((r) => setTimeout(r, 3000));
  await p.evaluate(() => { window.__nav = []; document.querySelector('.hdr__nav a[href="studios.html"]').click(); });
  for (let i = 0; i < 4; i++) {
    await new Promise((r) => setTimeout(r, 180));
    const t = await p.evaluate(() => [getComputedStyle(document.querySelector('.pt__layer--red')).transform, getComputedStyle(document.querySelector('.pt__layer--ink')).transform].join(' | ')).catch((e) => 'nav');
    console.log(i, t);
  }
  await b.close();
})();
