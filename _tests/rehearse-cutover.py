"""Exercise two static builds on a private nginx socket, without touching live routing."""
import csv
import hashlib
import http.client
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import time
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET


class LocalConnection(http.client.HTTPConnection):
    def connect(self):
        self.sock = socket.socket(socket.AF_UNIX)
        self.sock.settimeout(5)
        self.sock.connect(str(endpoint))


def get(path, expected=200):
    connection = LocalConnection('localhost')
    try:
        connection.request('GET', path)
        response = connection.getresponse()
        if response.status != expected:
            raise RuntimeError(f'{path} returned {response.status}, expected {expected}')
        return response.read()
    finally:
        connection.close()


def switch(build):
    pending = work / 'pending'
    pending.symlink_to(builds / build)
    os.replace(pending, work / 'current')
    return {path: hashlib.sha256(get(path)).digest() for path in paths}


def check():
    before = switch('baseline')
    after = switch('candidate')
    if before['/'] == after['/']:
        raise RuntimeError('Homepage did not change')
    for path in ['/newsite/review/', '/docs/migration/register.csv', '/AGENTS.md']:
        get(path, 404)
    redirects = json.loads(get('/redirects.json'))
    urls = ET.fromstring(get('/sitemap.xml')).findall('{*}url/{*}loc')
    if not urls or not redirects:
        raise RuntimeError('Missing sitemap entries or redirects')
    for location in [node.text for node in urls] + list(redirects.values()):
        url = urlsplit(location)
        if url.scheme != 'https' or url.netloc != 'www.smartspanner.com' or url.path in redirects:
            raise RuntimeError(f'Unexpected destination {location}')
        get(url.path)
    for path in redirects:
        get(path)  # Static fallback pages return 200 on this server.
    print(f'{len(urls)} sitemap entries and {len(redirects)} static redirects checked')
    restored = switch('baseline')
    if restored != before:
        raise RuntimeError('Rollback changed response bodies')
    print(f'Rollback restored all {len(paths)} responses byte for byte')


builds = Path(sys.argv[1]).resolve()
with (builds / 'register.csv').open() as stream:
    paths = {row['Path'] for row in csv.DictReader(stream)}
paths.update(['/robots.txt', '/sitemap.xml', '/redirects.json'])
with tempfile.TemporaryDirectory(prefix='ss-check-', dir='/tmp') as tmp:
    work = Path(tmp)
    endpoint = work / 'local.sock'
    config = work / 'nginx.conf'
    config.write_text(f'''
daemon off;
master_process off;
pid {work}/nginx.pid;
error_log stderr crit;
events {{}}
http {{
    access_log off;
    server {{
        listen unix:{endpoint};
        root {work}/current;
        index index.html;
    }}
}}
''')
    with subprocess.Popen(['nginx', '-p', tmp + '/', '-c', str(config)]) as server:
        try:
            for _ in range(100):
                if endpoint.exists():
                    break
                if server.poll() is not None:
                    raise RuntimeError('nginx failed to start')
                time.sleep(0.02)
            check()
        finally:
            server.terminate()
