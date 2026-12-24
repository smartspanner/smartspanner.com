// Run after a dev build with PLAYWRIGHT_MODULE pointing to Playwright.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch();
const base = 'https://preview.invalid/smartspanner.com/newsite/';
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!url.href.startsWith(base) || route.request().method() !== 'GET') return route.abort();
    const path = url.pathname.slice('/smartspanner.com/'.length);
    const file = path.endsWith('/') ? path + 'index.html' : path;
    return route.fulfill({path: fileURLToPath(new URL('../_site/' + file, import.meta.url))});
  });
  page.setDefaultTimeout(4000);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height: 900});
    await page.goto(base + 'pricing/?currency=USD');
    await page.click('.estimate summary');
    assert.equal(await page.getAttribute('[aria-pressed=true][data-code]', 'data-code'), 'USD');
    for (const invalid of ['', '0', '-1', '1.5', 'ten']) {
      await page.fill('#users', invalid);
      assert.match(await page.innerText('.estimate output'), /whole number/);
    }
    await page.fill('#users', '123');
    for (const code of ['USD', 'EUR', 'AUD', 'NZD', 'GBP']) {
      await page.click('[data-code=' + code + ']');
      const rates = await page.locator('[data-price]:visible').allTextContents();
      assert.equal(rates.length, 3);
      if (code === 'GBP') assert.deepEqual(rates, ['£18', '£25', '£35']);
      const totals = rates.map(rate => rate.replace(/\d+$/, n => (123 * Number(n)).toLocaleString('en-GB')));
      assert.deepEqual(await page.locator('.estimate output b').allTextContents(), totals);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    for (const plan of ['Essential', 'Professional', 'Advanced']) {
      await page.locator('.plan-features').filter({hasText: plan}).click();
      await page.waitForSelector('.catalogue select');
      assert.equal(await page.inputValue('.catalogue select'), plan);
      assert.ok(await page.locator('.catalogue li:visible').count());
      await page.goBack();
    }
    await page.goto(base + 'index.html');
    const gaps = await page.locator('.ss-company > *').evaluateAll(items => {
      const boxes = items.map(el => el.getBoundingClientRect());
      return boxes.slice(1).map((box, i) => box.top - boxes[i].bottom);
    });
    assert.deepEqual(gaps, [16, 16, 16, 16], 'Even footer spacing at ' + width);
    await page.click('.ss-company .ss-demo + .ss-market summary');
    const menu = await page.locator('.ss-market-options').boundingBox();
    assert.ok(menu.x >= 0 && menu.x + menu.width <= width, 'Currency options fit the viewport');
    await page.click('[data-currency=AUD]');
    assert.equal(await page.locator('[data-price=AUD]:visible').count(), 3);
    await page.goto(base + 'pricing/');
    assert.equal(await page.locator('[data-price=AUD]:visible').count(), 3);
    await page.click('[data-code=NZD]');
    await page.reload();
    assert.equal(await page.locator('[data-price=NZD]:visible').count(), 3);
    await page.goto(base + 'index.html');
    assert.match(await page.innerText('.ss-market summary'), /New Zealand/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Pricing and plan links passed at', width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
