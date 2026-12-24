"""Export a candidate's redirect map as a Cloudflare Bulk Redirect List."""
import csv
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit


def export(root, output):
    host = 'www.smartspanner.com'
    apex = 'smartspanner.com'
    if (root / 'CNAME').read_text().strip() != host:
        raise ValueError('Unexpected publishing host')
    mapping = json.loads((root / 'redirects.json').read_text())
    rows = csv.writer(output, lineterminator='\n')
    for path, target in sorted(mapping.items()):
        url = urlsplit(target)
        if not all(re.fullmatch(r'/[a-zA-Z0-9._/-]+', p) and '//' not in p
                   and '..' not in p for p in (path, url.path)):
            raise ValueError('Invalid redirect path')
        if target != f'https://{host}{url.path}' or url.path in mapping:
            raise ValueError('Unexpected redirect host, query or chain')
        destination = root / url.path.lstrip('/')
        if url.path.endswith('/'):
            destination /= 'index.html'
        if not destination.is_file():
            raise ValueError(f'Missing destination {url.path}')
        for name in (host, apex):
            rows.writerow([name + path, target, 301, 'TRUE', 'FALSE', 'FALSE', 'FALSE'])
    # Keep paths and query strings for non-alias requests on the bare domain.
    rows.writerow([apex + '/', f'https://{host}/', 301, 'TRUE', 'FALSE', 'TRUE', 'TRUE'])


if __name__ == '__main__':
    export(Path(sys.argv[1]), sys.stdout)
