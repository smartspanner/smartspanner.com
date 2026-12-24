import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(process.argv[2]);
const origin = 'https://www.smartspanner.com';
const browser = await chromium.launch();
try {
  const context = await browser.newContext({serviceWorkers:'block'});
  const page = await context.newPage();
  const errors = [], submissions = [];
  let status = 400;
  page.setDefaultTimeout(4500);
  page.on('pageerror', e => errors.push(e.message));
  // No network access, including on redirects or an unexpected form action.
  await context.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.hostname === 'api.hsforms.com' && req.method() === 'POST') {
      submissions.push(req.postDataJSON());
      return route.fulfill({status, json:{}});
    }
    if (url.origin !== origin || req.method() !== 'GET') return route.abort();
    const file = path.join(root, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
    return route.fulfill({path:file});
  });
  const events = () => page.evaluate(() => (window.dataLayer || []).filter(x => x[0]==='event' &&
    ['demo_request','guide_download','checklist_download'].includes(x[1])).map(x => x[1]));
  await page.goto(origin+'/');
  await page.click('#cookie-banner [data-cookie-action="accept"]');
  for (const [slug, target, type] of [
    ['book-a-demo','book-a-demo-thank-you','demo_request'],
    ['maintenance-compliance-software','maintenance-compliance-software/thank-you','checklist_download'],
    ['free-guide-choosing-your-cmms-vendors','guide-download','guide_download'],
    ['lp/replace-spreadsheets-with-cmms','lp/replace-spreadsheets-with-cmms/thank-you','guide_download'],
    ['lp/director/audit-ready-maintenance-checklist','lp/director/audit-ready-maintenance-checklist/thank-you','checklist_download']
  ]) {
    await page.goto(origin+'/'+slug+'/');
    const form = page.locator('form[data-lead-type]');
    await form.locator('[name=FirstName],[name=Name]').fill('Tester');
    await form.locator('[type=email]').fill('tester@example.invalid');
    if (type === 'demo_request') {
      await form.locator('summary').click();
      await form.locator('[name=Scenario]').fill('Example request');
    }
    const before = submissions.length;
    status = 400;
    await form.locator('[type=submit]').click();
    await form.locator('.hubspot-form-error').waitFor();
    assert.deepEqual(await events(), []);
    status = 200;
    await form.locator('[type=submit]').click();
    await page.waitForURL(origin+'/'+target+'/');
    assert.equal(submissions.length, before+2);
    const fields = Object.fromEntries(submissions.at(-1).fields.map(x=>[x.name,x.value]));
    assert.equal(fields.email,'tester@example.invalid');
    if (type === 'demo_request') assert.match(fields.message,/Example request/);
    assert.deepEqual(await events(), [type]);
    await page.reload();
    assert.deepEqual(await events(), []);
    console.log(slug,'passed');
  }
  await page.goto(origin+'/maintenance-assessment/');
  assert.equal(await page.locator('#ma-unlock:disabled,script[src*="tracking"],script[src*="cookie-consent"]').count(),0);
  for (const [from,to] of Object.entries(JSON.parse(fs.readFileSync(path.join(root,'redirects.json'))))) {
    await page.goto(origin+from+'?check=1#test', {waitUntil:'commit'});
    await page.waitForURL(to+'?check=1#test');
  }
  assert.deepEqual(errors,[]);
  console.log('Assessment isolation and redirects passed');
} finally {
  await browser.close();
}
