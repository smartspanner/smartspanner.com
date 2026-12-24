"""Check the exported CSV against the candidate without contacting Cloudflare."""
import csv
import json
from pathlib import Path
import sys
from urllib.parse import urlsplit


def verify(root, source):
    routes = json.loads((root / 'redirects.json').read_text())
    rules = {}
    for suffix in ('', '/', '.html'):
        alias = '/manufacturing-maintenance-software' + suffix
        if alias in routes and routes.pop(alias) != 'https://www.smartspanner.com/cmms-for-manufacturing/':
            raise ValueError('Review live manufacturing rule before launch')
    for key, target, status, query, subdomains, subpaths, suffix in csv.reader(source):
        if (status, query, subdomains) != ('301', 'TRUE', 'FALSE'):
            raise ValueError(f'Unexpected redirect options for {key}')
        if key in rules or (subpaths, suffix) != ('FALSE', 'FALSE'):
            raise ValueError(f'Duplicate or non-exact alias {key}')
        rules[key] = target

    if not routes or len(rules) != 2 * len(routes):
        raise ValueError('Incorrect alias count')
    for path, target in routes.items():
        for host in ('smartspanner.com', 'www.smartspanner.com'):
            if rules.get(host + path) != target:
                raise ValueError(f'Wrong destination for {host + path}')
        url = urlsplit(target)
        if url.netloc + url.path in rules:
            raise ValueError(f'Redirect chain to {target}')
    print(f'Checked {len(routes)} aliases on both hosts, excluding existing Single Redirects')
    return sorted(routes)


if __name__ == '__main__':
    with Path(sys.argv[2]).open() as source:
        paths = verify(Path(sys.argv[1]), source)
    if len(sys.argv) == 4:
        # Keep the existing apex redirect for every request outside the bulk list.
        exclusions = ' '.join(json.dumps(path) for path in paths)
        expression = ('http.host eq "smartspanner.com" and not '
                      '(http.request.method in {"GET" "HEAD"} and '
                      f'http.request.uri.path in {{{exclusions}}})')
        Path(sys.argv[3]).write_text(expression + '\n')
