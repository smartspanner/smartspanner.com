// Run against the dev build. This test never submits forms or contacts a server.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '../_site/newsite');
const read = slug => fs.readFileSync(path.join(dir, slug, 'index.html'), 'utf8');
const pages = fs.readdirSync(dir, {recursive:true}).filter(file => file.endsWith('index.html'))
  .map(file => file.slice(0, -'index.html'.length));

test('review index covers every draft once', () => {
  const panel = read('review').split('<section class="review-index">')[1].split('</section>')[0];
  const routes = [...panel.matchAll(/href="[^"]*?\/newsite\/([^"]*)"/g)].map(match => match[1]);
  assert.deepEqual(routes.sort(), pages.filter(page => page !== 'review/' && page !== 'product-updates/').sort());
});

test('preview navigation stays in the test build and metadata stays private', () => {
  assert.doesNotMatch(fs.readFileSync(path.join(dir, '../sitemap.xml'), 'utf8'), /\/newsite\//);
  for (const slug of pages) {
    const html = read(slug);
    assert.match(html, /name="robots" content="noindex/, slug);
    assert.match(html, /rel="canonical" href="https:\/\/www\.smartspanner\.com\//, slug);
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(json);
    for (const [, href] of html.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
      if (!href.startsWith('/')) continue;
      const [route, fragment] = href.split('?')[0].replace(/^\/smartspanner\.com/, '').split('#');
      if (route.startsWith('/assets/') || route.startsWith('/terms-of-service/archive/')) continue;
      assert.ok(route.startsWith('/newsite/'), slug + ' links to ' + href);
      if (/\.(webp|pdf)$/.test(route)) { assert.ok(fs.existsSync(path.join(dir,route.slice(9)))); continue; }
      const target = read(route.slice(9));
      if (fragment) assert.ok(target.includes('id="' + fragment + '"'), href);
    }
  }
});

test('preview forms cannot submit to production and policy references are intact', () => {
  for (const slug of ['book-a-demo', 'maintenance-compliance-software','free-guide-choosing-your-cmms-vendors'])
    assert.match(read(slug), /<form[^>]+method="dialog"/);
  for (const slug of ['lp/director/audit-ready-maintenance-checklist','lp/replace-spreadsheets-with-cmms'])
    assert.match(read(slug), /form-action 'none'; connect-src 'none'/);
  assert.match(read('maintenance-assessment'), /data-portal-id="" data-form-id=""/);
  assert.match(read('terms-of-service'), /id="support-training"><strong>2.4/);
  assert.match(read('support-and-training'), /terms-of-service\/#support-training/);
  assert.match(read('pricing'), /Filter by asset criticality/);
});

test('pricing links to relevant features and keeps both assessments distinct', () => {
  const plans = read('pricing').split('<div class="comparison">').slice(1).map(card => card.split('</ul>')[0]);
  assert.deepEqual(plans.map(card => [...card.matchAll(/<li><a href="[^"]*?\/newsite\//g)].length), [10, 6, 11]);
  assert.match(plans[0], /<li>Email reminders<\/li>/);
  assert.match(plans[1], /<li>Technician leave<\/li>/);
  assert.match(plans[2], /\/fire-risk-assessment-software\/">Fire risk assessments</);
  assert.match(plans[2], /\/risk-assessment-software\/">Risk assessments</);
  assert.doesNotMatch(plans.join(''), /coming soon|target=/i);
});

test('feature directory is linked and every row names a current plan', () => {
  for (const slug of ['features', 'pricing']) assert.match(read(slug), /href="[^"]*\/newsite\/all-features\/"/);
  const directory = read('all-features').split('<section class="catalogue"')[1].split('</section>')[0];
  const rows = [...directory.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(match => match[1]);
  assert.ok(rows.length >= 36);
  assert.ok(rows.some(row => row.includes('/risk-assessment-software/">Risk assessments</a>') && row.includes('<span>Advanced</span>')));
  assert.ok(rows.some(row => row.includes('Multi-factor authentication (MFA)') && row.includes('<span>Essential</span>')));
  assert.ok(read('pricing').split('Included in every plan')[1].split('</ul>')[0].includes('Multi-factor authentication (MFA)'));
  assert.ok(read('security').includes('Multi-factor authentication (MFA) is included on every plan'));
  for (const row of rows) assert.match(row, /<span>(Essential|Professional|Advanced)<\/span>/);
  assert.ok(rows.some(row => /Asset criticality/.test(row) && /Critical, Normal or Low/.test(row) && /Essential/.test(row)));
  assert.ok(rows.some(row => /Work order priority/.test(row) && /Critical, High, Medium or Low/.test(row)));
});

test('public previews do not link to the retired support site', () => {
  for (const slug of pages) assert.doesNotMatch(read(slug), /https?:\/\/support\.smartspanner\.com/, slug);
  assert.match(read('contact'), /mailto:support@smartspanner\.com/);
  assert.match(read('pricing'), /\/newsite\/support-and-training\//);
});

test('preview pages have distinct titles and descriptions', () => {
  const titles = new Set(), descriptions = new Set();
  for (const slug of pages) {
    const html = read(slug);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && !titles.has(title), slug);
    assert.ok(description && !descriptions.has(description), slug);
    assert.doesNotMatch(title, /Smartspanner.*Smartspanner/i);
    titles.add(title);
    descriptions.add(description);
  }
});

test('the guide index links to each article under its own title', () => {
  const index = read('blog');
  assert.match(index, /"@type": "CollectionPage"/);
  for (const slug of pages.filter(page => /^blog\/.+\/$/.test(page))) {
    const article = read(slug);
    const title = article.match(/<h1>([^<]+)<\/h1>/)[1];
    assert.ok(index.includes('/newsite/' + slug + '">' + title + ' →'), slug);
    assert.match(article, /"@type": "Article"/);
  }
});

test('release notes stay in the app', () => {
  assert.ok(read('product-updates').includes('http-equiv="refresh" content="0; url=/smartspanner.com/newsite/features/"'));
  for (const slug of pages) assert.doesNotMatch(read(slug), /\/product-updates\//, slug);
});

test('visitors can reach public pages from the homepage without the review directory', () => {
  const reachable = new Set(['']);
  for (const slug of reachable) {
    for (const [, target] of read(slug).matchAll(/<a\b[^>]*?href="(?:\/smartspanner\.com)?\/newsite\/([^"?#]*)/g)) {
      if (target !== 'review/' && pages.includes(target)) reachable.add(target);
    }
  }
  const special = ['review/', '404/', 'product-updates/'];
  assert.deepEqual(pages.filter(slug => !special.includes(slug) && !reachable.has(slug)), []);
});

test('preview page identities use the public canonical URLs', () => {
  const origin = 'https://www.smartspanner.com';
  for (const slug of pages) {
    if (['review/', '404/', 'product-updates/'].includes(slug)) continue;
    const html = read(slug);
    const canonical = origin + '/' + slug;
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'), slug);
    if (html.includes('property="og:url"')) assert.ok(html.includes('property="og:url" content="' + canonical + '"'), slug);
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      for (const node of JSON.parse(json)['@graph'] || []) {
        if (node['@id']) assert.ok(node['@id'].startsWith(origin + '/'), slug);
        if (node['@type'] === 'BreadcrumbList') assert.equal(node.itemListElement.at(-1).item, canonical);
        if (node['@type'] === 'SoftwareApplication') assert.equal(node.offers.url, origin + '/pricing/');
      }
    }
  }
});

test('preview product guides cover the catalogue and link to retained destinations', () => {
  const catalogue = read('all-features');
  const graph = JSON.parse(catalogue.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const features = graph.find(node => node['@type'] === 'SoftwareApplication').featureList;
  assert.ok(features.length >= 36);
  for (const name of ['llms.txt', 'llms-full.txt']) {
    const guide = fs.readFileSync(path.join(dir, name), 'utf8');
    assert.doesNotMatch(guide, /tenx\.fraction|newsite\/|support\.smartspanner|coming soon|\{[%{]/i);
    for (const [, slug] of guide.matchAll(/https:\/\/www\.smartspanner\.com\/([^\s)]*)/g)) {
      assert.ok(pages.includes(slug) || slug === 'llms-full.txt', slug);
    }
    if (name === 'llms-full.txt') for (const feature of features) assert.ok(guide.includes(feature), feature);
  }
});

test('regional guides show the same three monthly rates as the pricing page', () => {
  const pricing = read('pricing');
  for (const [region, code, symbol] of [
    ['uk', 'GBP', '£'], ['usa', 'USD', 'US$'], ['australia', 'AUD', 'A$'], ['new-zealand', 'NZD', 'NZ$']
  ]) {
    const guide = read('cmms-software-' + region);
    const prices = [...pricing.matchAll(new RegExp('data-price="' + code + '" data-rate="(\\d+)" data-plan="([^"]+)"', 'g'))];
    assert.equal(prices.length, 3);
    for (const [, rate, plan] of prices) {
      assert.ok(guide.includes('<dt>' + plan + '</dt>'), plan);
      assert.ok(guide.includes('<dd>' + symbol + rate + '</dd>'), region);
    }
    assert.ok(guide.includes('/newsite/pricing/?currency=' + code));
  }
});

test('work order and fire risk assessments are available on Advanced across public summaries', () => {
  for (const file of ['pricing/index.html', 'shire-system-alternative/index.html', 'llms.txt', 'llms-full.txt',
    'newsite/pricing/index.html', 'newsite/all-features/index.html', 'newsite/llms-full.txt']) {
    const text = fs.readFileSync(path.join(dir, '..', file), 'utf8').replace(/<[^>]*>/g, ' ');
    assert.match(text, /risk assessments/i, file);
    assert.doesNotMatch(text, /risk assessments?[^.\n]{0,80}coming soon/i, file);
  }
  const guide = fs.readFileSync(path.join(dir, 'llms-full.txt'), 'utf8');
  for (const feature of ['risk-assessment-software', 'fire-risk-assessment-software']) {
    assert.ok(guide.includes('/' + feature + '/) (Advanced)'), feature);
  }
});

test('registered office appears on Contact and stays out of the footer', () => {
  const contact = read('contact');
  assert.match(contact, /Registered office<\/h2>\s*<p>Smartspanner Ltd, Unit 6 Queens Court, Gateshead, NE11 0BU/);
  assert.match(contact, /Registered in England and Wales under company number 08592005/);
  const footer = contact.split('<footer id="footer"')[1].split('</footer>')[0];
  assert.doesNotMatch(footer, /<address|Queens Court|NE11/);
  assert.match(footer, /mailto:sales@smartspanner.com/);
  assert.match(footer, /tel:\+441913001217/);
});
