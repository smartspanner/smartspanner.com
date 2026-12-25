"""Validate the public Jekyll output and retained routes without modifying it."""
import csv
import json
import re
import sys
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

if not __debug__:
    sys.exit('Run without -O so validation checks are enabled.')
root = Path(sys.argv[1]).resolve()
origin = 'https://www.smartspanner.com'
assert (root / 'CNAME').read_text().strip() == 'www.smartspanner.com'
register = list(csv.DictReader(Path('docs/migration/register.csv').open()))
existing = {key: value.removeprefix(origin) for key,value in json.loads((root / 'redirects.json').read_text()).items()}
redirects = existing
for row in register:
    target = row.get('Planned destination') or row['Existing redirect']
    if target:
        assert redirects[row['Path']] == target, row
def file(route):
    path = (root / route.lstrip('/')).resolve()
    assert path.is_relative_to(root), route
    return path / 'index.html' if route.endswith('/') else path

for row in register:
    assert file(row['Path']).is_file(), row['Path']

for route, target in redirects.items():
    assert target not in redirects and file(target).is_file(), route
    assert origin + target in file(route).read_text(), route
for internal in ['review','newsite','docs','_tests','AGENTS.md']:
    assert not (root / internal).exists(), internal
pages = {urlsplit(e.text).path for e in ElementTree.parse(root/'sitemap.xml').iterfind('.//{*}loc')}
assert {'/', '/maintenance-assessment/', '/audit-readiness-assessment/'} <= pages
for route in pages:
    html = file(route).read_text()
    assert 'noindex' not in html and 'tenx.fraction.app' not in html, route
    assert 'rel="canonical" href="' + origin + route + '"' in html, route
pages.update(['/privacy-policy/', '/terms-of-service/', '/404.html'])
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
print("Public routes, internal links and fragments passed")
