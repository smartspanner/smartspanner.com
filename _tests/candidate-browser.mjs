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
    if (url.href === 'https://tenx.fraction.app/smartspanner-forms/api/website/forms' && req.method() === 'POST') {
      submissions.push(req.postDataJSON());
      return route.fulfill({status, json:{accepted:true,pdf_version:'11111111-1111-4111-8111-111111111111'}});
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
  // Follow the public entry points without opening the external signup service.
  for (const width of [1440,320]) {
    await page.setViewportSize({width,height:900});
    await page.goto(origin+'/');
    assert.equal(await page.locator('#practice-title').innerText(),'Smartspanner on the shop floor');
    const headerDemo = page.locator('#ss-navigation .ss-demo');
    assert.equal(await headerDemo.textContent(),'Request a demo');
    assert.equal(await headerDemo.getAttribute('href'),'/book-a-demo/');
    assert.equal(await headerDemo.getAttribute('data-ss-form-type'),'demo_request');
    const trial = page.locator('main [data-ss-form-type="trial_signup"]').first();
    assert.equal(await trial.getAttribute('href'),'https://app.smartspanner.com/signup');
    if (width === 320) {
      await page.focus('.ss-menu');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      assert.ok(await page.locator('#ss-navigation summary:focus').count());
      await page.keyboard.press('Enter');
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#ss-navigation details[open]').count(),0);
      await page.keyboard.press('Escape');
      assert.ok(await page.locator('.ss-menu:focus').count());
    }
    const player = page.locator('#overview iframe');
    assert.equal(await player.getAttribute('src'), null);
    const workOrder = page.locator('.practice a').first();
    await workOrder.click();
    assert.equal(await player.getAttribute('src'),
      'https://player.mediadelivery.net/embed/770161/bcce5eaf-8c19-48bd-a919-27106c2bbd50?autoplay=true');
    assert.equal(await player.getAttribute('title'),'Complete a work order');
    assert.equal(await page.locator('#overview a').count(),0);
    assert.equal(await page.locator('#overview-title').innerText(),'Complete a work order');
    const checkPlayerFit = async height => {
      await page.setViewportSize({width,height});
      assert.ok(await page.locator('#overview').evaluate(dialog =>
        dialog.scrollHeight <= dialog.clientHeight && dialog.scrollWidth <= dialog.clientWidth));
      await page.setViewportSize({width,height:900});
    };
    await checkPlayerFit(568);
    await page.click('#overview button');
    await page.waitForSelector('#overview:not([open]) iframe:not([src])',{state:'attached'});
    for (const id of ['cda456ca-bad7-4717-825f-a7b3f1dafca2','e56bb993-a8f8-4956-8718-f57fe75ca95e']) {
      const link = page.locator('.practice a[href="https://player.mediadelivery.net/play/770161/'+id+'"]');
      await link.click();
      assert.equal(await player.getAttribute('src'),'https://player.mediadelivery.net/embed/770161/'+id+'?autoplay=true');
      assert.equal(await player.getAttribute('title'),await link.locator('h3').textContent());
      await page.keyboard.press('Escape');
      await page.waitForSelector('#overview:not([open]) iframe:not([src])',{state:'attached'});
    }
    await page.click('.overview');
    assert.equal(await page.locator('#overview.portrait').count(),0);
    await checkPlayerFit(390);
    assert.ok((await player.getAttribute('src')).startsWith('https://player.mediadelivery.net/embed/'));
    await page.click('#overview button');
    await page.waitForSelector('#overview:not([open]) iframe:not([src])',{state:'attached'});
    if (width === 320) await page.click('.ss-menu');
    await headerDemo.click();
    assert.equal(await headerDemo.getAttribute('href'),'#demo-request');
    await page.waitForSelector('#demo-request');
    if (width === 320) await page.locator('.ss-directory summary').last().click();
    await page.click('.ss-directory a[href="/contact/"]');
    for (const href of ['tel:+441913001217','mailto:sales@smartspanner.com','mailto:support@smartspanner.com']) {
      await page.waitForSelector('main a[href="'+href+'"]');
    }
    await page.goto(origin+'/maintenance-checklists/');
    assert.ok(await page.locator('.guide-copy table').first().isVisible());
    assert.ok(await page.locator('.guide-body').evaluate(body =>
      body.querySelector('aside').getBoundingClientRect().top >= body.querySelector('article').getBoundingClientRect().bottom));
    const demo = page.locator('#try-checklist');
    assert.ok(await demo.locator('[data-result=pass]').isDisabled());
    assert.ok(await demo.getByRole('button',{name:'N/A'}).isDisabled());
    assert.ok(await demo.locator('img').isHidden());
    const prompt = demo.locator('#check-prompt');
    assert.match(await prompt.innerText(), /Select No · Fail/);
    const intro = await demo.locator('.check-intro').boundingBox();
    const card = await demo.locator('.check-demo').boundingBox();
    assert.ok(card.width <= 620);
    assert.ok(card.height < (width === 320 ? 510 : 440));
    assert.ok(width === 320 ? intro.y + intro.height <= card.y : intro.x + intro.width <= card.x);
    const layout = () => demo.evaluate(el => {
      const panel = el.querySelector('.check-demo');
      return [el.offsetHeight, panel.offsetHeight, panel.offsetTop - el.offsetTop];
    });
    const initialLayout = await layout();
    const checkLayout = async () => assert.deepEqual(await layout(), initialLayout);
    await demo.locator('[data-result=fail]').click();
    assert.match(await prompt.innerText(), /Select Record photo/);
    await page.waitForFunction(() => document.querySelector('#try-checklist img').naturalWidth > 0);
    assert.ok(await demo.locator('img').isVisible());
    await checkLayout();
    assert.equal(await demo.locator('textarea:visible').count(),0);
    assert.ok((await demo.locator('img').boundingBox()).width > 200);
    {
      await demo.locator('input[type=file]').setInputFiles(path.join(root,'pump-seal.webp'));
      await demo.locator('[data-complete]:enabled').waitFor();
      assert.ok((await demo.locator('img').getAttribute('src')).startsWith('blob:'));
      await checkLayout();
    }
    await demo.locator('[data-complete]').click();
    await checkLayout();
    assert.ok(await demo.locator('img').isHidden());
    assert.equal(await demo.locator('.check-line:visible').count(),3);
    assert.equal(await demo.locator('.check-panel button:visible').count(),0);
    const alertsButton = demo.locator('[data-alerts]');
    const action = await alertsButton.boundingBox();
    const completed = await demo.locator('.check-demo').boundingBox();
    assert.ok(action.y >= completed.y + completed.height);
    assert.ok(Math.abs(action.x + action.width / 2 - completed.x - completed.width / 2) < 1);
    await alertsButton.click();
    await checkLayout();
    assert.ok(await demo.locator('img').isHidden());
    const alerts = demo.locator('.check-alerts li');
    assert.equal(await alerts.count(),3);
    assert.equal(await alerts.filter({hasText:'Closed'}).count(),2);
    assert.equal(await alerts.locator('button').count(),1);
    await alerts.filter({hasText:'Pending'}).getByRole('button',{name:/Raise WO/}).press('Enter');
    assert.equal(await demo.locator('[data-title]').innerText(),'Work order raised');
    await checkLayout();
    assert.ok(await demo.locator('img').isHidden());
    const description = await demo.locator('[data-description]').textContent();
    assert.ok(description.includes('Step 3') && description.includes('Water dripping from the shaft seal.'));
    assert.ok(description.includes(await demo.locator('#seal-question').textContent()));
    assert.ok(await demo.evaluate(el => el.scrollWidth <= el.clientWidth));
    await demo.locator('[data-reset]').click();
    await checkLayout();
    assert.match(await prompt.innerText(), /Select No · Fail/);
    assert.ok(await demo.locator('img').isHidden());
    assert.ok(await demo.locator('[data-result=fail]').isVisible());
    assert.equal(await demo.locator('img').getAttribute('src'),null);
    for (const [slug,clip] of [
      ['work-order-management-software','bcce5eaf-8c19-48bd-a919-27106c2bbd50'],
      ['asset-management-software','cda456ca-bad7-4717-825f-a7b3f1dafca2'],
      ['spare-part-inventory-software','e56bb993-a8f8-4956-8718-f57fe75ca95e']
    ]) {
      await page.goto(origin+'/'+slug+'/');
      assert.equal(await player.getAttribute('src'),null);
      await page.locator('a[data-walkthrough]').click();
      assert.ok((await player.getAttribute('src')).includes(clip));
      await checkPlayerFit(568);
      await page.keyboard.press('Escape');
    }
    assert.deepEqual(await events(),[]);
  }
  await page.goto(origin+'/blog/cmms-benefits/');
  const table = page.locator('.guide-copy table').first();
  await page.waitForSelector('.guide-copy table[tabindex="0"]');
  await table.focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>document.querySelector('.guide-copy table').scrollLeft>0);
  await page.setViewportSize({width:1440,height:900});
  await page.waitForSelector('.guide-copy table[tabindex="0"]',{state:'detached'});
  console.log('Keyboard, image loading and buyer journeys passed');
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
    const consent = form.getByRole('checkbox', {name:/Email me SmartSpanner updates/});
    assert.ok(await consent.isVisible());
    assert.equal(await consent.isChecked(),false);
    assert.equal(await consent.evaluate(input=>input.required),false);
    if (type !== 'demo_request') await form.locator('[name=LastName]').fill('Example');
    if (slug === 'free-guide-choosing-your-cmms-vendors') await consent.check();
    await form.locator('[type=email]').fill('tester@example.invalid');
    if (type === 'demo_request') {
      await form.locator('#ss_hear_about_us').selectOption('linkedin');
      await form.locator('summary').click();
      await form.locator('[name=Scenario]').fill('Example request');
    }
    const before = submissions.length;
    status = 400;
    await form.locator('[type=submit]').click();
    await form.locator('.markt-form-error').waitFor();
    assert.deepEqual(await events(), []);
    status = 202;
    await form.locator('[type=submit]').click();
    await page.waitForURL(url=>url.pathname==='/'+target+'/');
    if(type!=='demo_request') assert.ok((await page.locator('a[download]').first().getAttribute('href')).endsWith('/pdf/11111111-1111-4111-8111-111111111111'));
    assert.equal(submissions.length, before+2);
    assert.equal(submissions.at(-1).id,submissions.at(-2).id);
    const fields = submissions.at(-1).fields;
    assert.equal(fields.email,'tester@example.invalid');
    assert.equal(fields.firstname,'Tester');
    if (type !== 'demo_request') assert.equal(fields.lastname,'Example');
    assert.equal(submissions.at(-1).marketing,slug==='free-guide-choosing-your-cmms-vendors');
    if (type === 'demo_request') assert.match(fields.message,/Example request/);
    assert.deepEqual(await events(), [type]);
    await page.reload();
    assert.deepEqual(await events(), []);
    console.log(slug,'passed');
  }
  for (const slug of ['maintenance-assessment','audit-readiness-assessment']) {
    assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('<loc>'+origin+'/'+slug+'/</loc>'));
    await page.goto(origin+'/'+slug+'/');
    const consent = page.locator('#ma-print-form input[name=marketing]');
    assert.equal(await consent.count(),1);
    assert.equal(await consent.evaluate(input=>input.required || input.checked || input.disabled),false);
    assert.match(await page.locator('#ma-print-form [data-marketing-notice]').innerText(),/Email me SmartSpanner updates/);
    assert.equal(await page.locator('meta[name=robots][content*=noindex], #ma-unlock:disabled,script[src*="tracking"],script[src*="cookie-consent"]').count(),0);
  }
  const beforeAudit = submissions.length;
  await page.evaluate(() => sessionStorage.setItem('smartspanner-assessment-print-unlocked-v1','yes'));
  await page.reload();
  for (const stage of await page.locator('.aa-stage').all()) {
    for (const check of await stage.locator('.aa-check').all()) {
      await check.locator('label').nth(2).click();
    }
    await page.click('#aa-next');
  }
  assert.equal(submissions.length,beforeAudit);
  assert.equal(await page.locator('#aa-gaps li').count(),3);
  assert.ok(await page.locator('#aa-summary').isVisible());
  await page.emulateMedia({media:'print'});
  assert.ok(await page.locator('#aa-action-list').isHidden());
  await page.emulateMedia({media:'screen'});
  await page.click('#ma-unlock');
  await page.fill('#ma-print-name','Taylor');
  await page.fill('#ma-print-email','taylor@example.invalid');
  status = 400;
  await page.click('#ma-print-submit');
  await page.locator('#ma-print-error:not(:empty)').waitFor();
  assert.ok(await page.locator('#ma-full-report').isHidden());
  status = 202;
  await page.click('#ma-print-submit');
  await page.locator('#aa-action-list').waitFor();
  assert.ok(await page.locator('#ma-print').isVisible());
  assert.deepEqual(submissions.at(-1), {
    id:submissions.at(-2).id, form:'cmms_assessment', marketing:false, notice:'',
    fields:{firstname:'Taylor',email:'taylor@example.invalid',lead_source_detail:'Audit Readiness Assessment: Full Report'},
    page:origin+'/audit-readiness-assessment/'
  });
  for (const [from,to] of Object.entries(JSON.parse(fs.readFileSync(path.join(root,'redirects.json'))))) {
    await page.goto(origin+from+'?check=1#test', {waitUntil:'commit'});
    await page.waitForURL(to+'?check=1#test');
  }
  assert.deepEqual(errors,[]);
  console.log('Assessment isolation and redirects passed');
} finally {
  await browser.close();
}
