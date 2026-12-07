const puppeteer = require('puppeteer-core');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const routes = process.env.AUDIT_ROUTES?.split(',') || ['/', '/events/', '/corporates/', '/real-estate/', '/location-partners/', '/distributors/', '/contact/', '/privacy-policy/', '/terms-and-conditions/', '/refund-cancellation-policy/', '/missing-page'];
const widths = process.env.AUDIT_WIDTHS?.split(',').map(Number) || [320, 375, 390, 430, 768, 820, 1024, 1280, 1366, 1440, 1920, 2560];
const browserPath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await puppeteer.launch({ executablePath: browserPath, userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'arcadelx-audit-')), headless: true, args: ['--no-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const issues = [];
  for (const route of routes) {
    for (const width of widths) {
      await page.setViewport({ width, height: width < 500 ? 760 : 900, deviceScaleFactor: 1 });
      const response = await page.goto(`http://localhost:3000${route}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await new Promise(resolve => setTimeout(resolve, 250));
      const result = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const doc = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
        const bad = [...document.querySelectorAll('body *')].filter(el => {
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || style.position === 'fixed' || style.pointerEvents === 'none' || el.closest('.swiper')) return false;
          const rect = el.getBoundingClientRect();
          return rect.width > 4 && (rect.left < -8 || rect.right > vw + 8) && !el.closest('[aria-hidden="true"]');
        }).slice(0, 8).map(el => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`);
        const clippedText = [...document.querySelectorAll('h1,h2,h3,p,button,a,label')].filter(el => {
          const style = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return style.display !== 'none' && rect.width > 4 && rect.height > 4 && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 3 && style.overflowX !== 'visible';
        }).slice(0, 8).map(el => `${el.tagName.toLowerCase()}:${el.textContent.trim().slice(0, 35)}`);
        return { doc, vw, bad, clippedText };
      });
      if (result.doc > result.vw + 2 || result.bad.length || result.clippedText.length) issues.push({ route, width, status: response?.status(), ...result });
      console.log(`${route} ${width}: ${response?.status()} doc=${result.doc} bad=${result.bad.join(',')} clipped=${result.clippedText.join('|')}`);
    }
  }
  console.log('ISSUES', JSON.stringify(issues));
  await browser.close();
})().catch(error => { console.error(error); process.exitCode = 1; });
