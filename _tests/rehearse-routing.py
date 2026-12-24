"""Rehearse routing offline. Pass a production-URL Jekyll build with preview_navigation enabled.
Writes only to a new temporary directory. Never publish this output.
"""
import csv
import json
import re
import shutil
import sys
import tempfile
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

if not __debug__:
    sys.exit('Run without -O so validation checks are enabled.')
source = Path(sys.argv[1]).resolve()
preview = source / 'newsite'
origin = 'https://www.smartspanner.com'
assert (preview / 'privacy-policy/index.html').is_file(), 'Enable preview_navigation for the isolated build'
assert (source / 'CNAME').read_text().strip() == 'www.smartspanner.com'
out = Path(tempfile.mkdtemp(prefix='smartspanner-routing-'))
print(out)
root = out / 'offline-only'
shutil.copytree(source, root, ignore=lambda folder, names: ['newsite'] if Path(folder) == source else [])
register = list(csv.DictReader(Path('docs/migration/register.csv').open()))
existing = {key: value.removeprefix(origin) for key,value in json.loads((root / 'redirects.json').read_text()).items()}
planned = {
    '/work-order-software/': '/work-order-management-software/',
    '/facilities-management-maintenance/': '/facility-management-software/',
    '/iot-condition-monitoring/': '/iot-maintenance-software/',
    '/cmms-kpi-performance-indicators/': '/reporting/',
    '/product-updates/': '/features/',
}
if 'Planned destination' in register[0]:
    assert planned == {row['Path']: row['Planned destination'] for row in register if row['Planned destination']}
assert not existing.keys() & planned.keys()
assert existing == {row['Path']:row['Existing redirect'] for row in register if row['Existing redirect']}
redirects = existing | planned

def file(route):
    path = (root / route.lstrip('/')).resolve()
    assert path.is_relative_to(root), route
    return path / 'index.html' if route.endswith('/') else path

for row in register:
    assert file(row['Path']).is_file(), row['Path']
pages = set()
for src in preview.rglob('*'):
    if not src.is_file():
        continue
    path = '/' + src.relative_to(preview).as_posix()
    route = path.removesuffix('index.html')
    if route in ['/review/', '/product-updates/']:
        continue
    if route == '/404/':
        route = '/404.html'
    target = file(route)
    target.parent.mkdir(parents=True, exist_ok=True)
    if src.suffix == '.html':
        html = src.read_text().replace('/newsite/', '/')
        assert 'noindex' in html and 'tenx.fraction.app' not in html, route
        assert 'rel="canonical" href="' + origin + route + '"' in html, route
        target.write_text(html)
        pages.add(route)
    else:
        assert not target.exists() or route in ['/llms.txt','/llms-full.txt'], route
        shutil.copyfile(src,target)

for old,new in redirects.items():
    assert new not in redirects and file(new).is_file() and old not in pages, (old,new)
    if old in planned:
        file(old).write_text(f'<meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url={new}"><a href="{new}">Continue</a>')
    assert new in file(old).read_text(), old
with (out/'redirects.csv').open('w') as stream:
    writer = csv.writer(stream)
    writer.writerow(['Source','Destination','Decision'])
    for old,new in sorted(redirects.items()):
        writer.writerow([old,new,'Proposed' if old in planned else 'Retain'])

assert not (root / 'review').exists()
assert not (root / 'newsite').exists()
assert not (root / 'docs').exists()
assert not (root / '_tests').exists()
live = {urlsplit(e.text).path for e in ElementTree.parse(root/'sitemap.xml').iterfind('.//{*}loc')}
assert live - pages == set(planned), live-pages
excluded = {'/404.html','/privacy-policy/','/terms-of-service/','/audit-readiness-assessment/'}
(out/'proposed-sitemap.txt').write_text(''.join(origin+x+'\n' for x in sorted(pages-excluded)))
print(len(register),'registered,',len(existing),'aliases,',len(planned),'proposed,',len(pages),'pages,',len(pages-excluded),'sitemap candidates')
errors = set()
for page in pages:
    for ref in re.findall(r'(?:href|src|srcset)="([^"]+)"',file(page).read_text()):
        url = urlsplit(urljoin(origin + page,ref))
        if url.netloc != 'www.smartspanner.com':
            continue
        dest = file(url.path)
        if not dest.is_file() or url.path in redirects:
            errors.add((page,ref))
        elif url.fragment and dest.suffix == '.html' and f'id="{url.fragment}"' not in dest.read_text():
            errors.add((page,ref))
for error in sorted(errors)[:12]:
    print(error)
assert not errors, len(errors)
print('Offline route checks passed. Forms, indexing and HTTP redirects are not live.')

if sys.argv[2:] == ['--candidate']:
    assert 'js-hubspot-demo-form' in file('/book-a-demo/').read_text()
    assert 'data-portal-id="9191859"' in file('/maintenance-assessment/').read_text()
    sitemap = ElementTree.Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
    for route in sorted(pages):
        html = file(route).read_text()
        assert 'Forms disabled' not in html and 'Nothing is sent or saved' not in html, route
        if route in excluded:
            continue
        html = html.replace('<meta name="robots" content="noindex, nofollow">', '')
        assert 'noindex' not in html, route
        file(route).write_text(html)
        ElementTree.SubElement(ElementTree.SubElement(sitemap, 'url'), 'loc').text = origin + route
    ElementTree.ElementTree(sitemap).write(root/'sitemap.xml', encoding='utf-8', xml_declaration=True)
    for old, new in redirects.items():
        file(old).write_text(f'''<!doctype html><html lang="en"><meta charset="utf-8">
<title>Redirecting</title><link rel="canonical" href="{origin}{new}">
<meta name="robots" content="noindex">
<script>location.replace("{new}" + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url={new}">
<a href="{new}">Continue</a></html>''')
    (root/'redirects.json').write_text(json.dumps({old: origin+new for old,new in redirects.items()}))
    candidate = out / 'candidate'
    root.rename(candidate)
    print('Isolated release candidate with active forms. Use mocked requests only.')
    print(candidate)
