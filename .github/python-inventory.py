"""Compare upstream CPython with OSV. Pyodide is a separate WASM build."""
import json
import os
from pathlib import Path
import re
import subprocess
import urllib.request

packages = Path('node_modules/pyodide')
version = json.loads((packages / 'pyodide-lock.json').read_text())['info']['python']
pyodide = json.loads((packages / 'package.json').read_text())['version']
if not re.fullmatch(r'3\.\d+\.\d+', version):
    raise ValueError('Unexpected CPython version')
tag = 'refs/tags/v' + version
tags = subprocess.check_output(['git', 'ls-remote', 'https://github.com/python/cpython.git',
                                tag, tag + '^{}'], text=True, timeout=60)
refs = {ref: sha for sha, ref in map(str.split, tags.splitlines())}
commit = refs.get(tag + '^{}', refs[tag])
if not re.fullmatch('[a-f0-9]{40}', commit):
    raise ValueError('Invalid commit')
query = {'commit': commit}
cves = set()
while True:
    request = urllib.request.Request('https://api.osv.dev/v1/query',
        data=json.dumps(query).encode(), headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(request, timeout=90) as response:
        result = json.load(response)
    for entry in result.get('vulns', []):
        if not entry.get('withdrawn'):
            cves.update(c for c in [entry['id'], *entry.get('aliases', [])]
                        if re.fullmatch(r'CVE-\d{4}-\d+', c))
    if not result.get('next_page_token'):
        break
    query['page_token'] = result['next_page_token']
summary = (f'### Pyodide {pyodide} / upstream CPython {version}\n\n'
           f'OSV returned {len(cves)} distinct CVE references for {commit}. '
           'These require review for WASM applicability and downstream patches.\n\n'
           + ' '.join(f'[{c}](https://osv.dev/vulnerability/{c})' for c in sorted(cves)) + '\n')
if cves:
    print(f'::warning::{len(cves)} upstream Python CVE references to review for Pyodide')
with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf8') as output:
    output.write(summary)
