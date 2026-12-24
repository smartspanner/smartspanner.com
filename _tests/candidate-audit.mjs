// Run on the isolated build. Set AXE_PATH to axe-core/axe.min.js.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(process.argv[2]);
const origin = 'https://www.smartspanner.com';
const routes = [...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>(.*?)<\/loc>/g)]
  .map(match => new URL(match[1]).pathname);
const indexable = new Set(routes);
routes.push('/privacy-policy/', '/terms-of-service/', '/audit-readiness-assessment/', '/404.html');
const browser = await chromium.launch();
const problems = [];
const titles = new Set(), descriptions = new Set();
try {
  const page = await browser.newPage({serviceWorkers:'block'});
  let bytes, route;
  page.on('pageerror', e => problems.push([route,e.message]));
  await page.route('**/*', request => {
    const url = new URL(request.request().url());
    if (url.origin !== origin || request.request().method() !== 'GET') return request.abort();
    const file = path.join(root,url.pathname,url.pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      problems.push([route,'missing resource',url.pathname]);
      return request.abort();
    }
    bytes += fs.statSync(file).size;
    return request.fulfill({path:file});
  });
  for (route of routes) {
    for (const width of [1440,320]) {
      await page.setViewportSize({width,height:900});
      bytes = 0;
      await page.goto(origin+route);
      const info = await page.evaluate(async () => {
        await document.fonts.ready;
        return {
          title: document.title,
          description: document.querySelector('meta[name=description]')?.content,
          canonical: document.querySelector('link[rel=canonical]')?.href,
          noindex: document.querySelector('meta[name=robots]')?.content.includes('noindex'),
          overflow: document.documentElement.scrollWidth - innerWidth,
          headings: [...document.querySelectorAll('h1')].filter(el=>el.getClientRects().length).length,
          schema: [...document.querySelectorAll('script[type="application/ld+json"]')].map(el=>JSON.parse(el.textContent)).length,
        };
      });
      if (width === 1440) {
        if (info.canonical !== origin+route || !!info.noindex === indexable.has(route)) problems.push([route,'indexing']);
        for (const [field,seen] of [['title',titles],['description',descriptions]]) {
          if (!info[field] || seen.has(info[field])) problems.push([route,field]);
          seen.add(info[field]);
        }
      }
      if (info.overflow > 0 || info.headings !== 1) problems.push([route,width,info.overflow,info.headings]);
      const size = bytes;
      await page.addScriptTag({path:process.env.AXE_PATH});
      const violations = await page.evaluate(async () => (await axe.run({
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
      })).violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target)]));
      if (violations.length) problems.push([route,width,violations]);
      console.log(JSON.stringify({route,width,bytes:size,schema:info.schema,violations}));
    }
  }
  console.error(routes.length,'pages checked at two widths');
  assert.deepEqual(problems,[]);
} finally { await browser.close(); }
