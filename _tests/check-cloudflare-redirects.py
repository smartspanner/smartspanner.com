"""Check the exported CSV against the candidate without contacting Cloudflare."""
import csv
import json
from pathlib import Path
import sys
from urllib.parse import urlsplit


def verify(root, source):
    routes = json.loads((root / 'redirects.json').read_text())
    rules = {}
    fallback = None
    for key, target, status, query, subdomains, subpaths, suffix in csv.reader(source):
        if (status, query, subdomains) != ('301', 'TRUE', 'FALSE'):
            raise ValueError(f'Unexpected redirect options for {key}')
        if key == 'smartspanner.com/':
            if fallback or (subpaths, suffix) != ('TRUE', 'TRUE'):
                raise ValueError('Invalid apex rule')
            fallback = target
        elif key in rules or (subpaths, suffix) != ('FALSE', 'FALSE'):
            raise ValueError(f'Duplicate or non-exact alias {key}')
        else:
            rules[key] = target

    if fallback != 'https://www.smartspanner.com/' or len(rules) != 2 * len(routes):
        raise ValueError('Missing apex rule or incorrect alias count')
    for path, target in routes.items():
        for host in ('smartspanner.com', 'www.smartspanner.com'):
            if rules.get(host + path) != target:
                raise ValueError(f'Wrong destination for {host + path}')
        url = urlsplit(target)
        if url.netloc + url.path in rules:
            raise ValueError(f'Redirect chain to {target}')
    print(f'Checked {len(routes)} aliases on both hosts and the apex fallback')


if __name__ == '__main__':
    with Path(sys.argv[2]).open() as source:
        verify(Path(sys.argv[1]), source)
