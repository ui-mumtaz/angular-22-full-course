"""Show which packages are inside the main bundle (Lesson 70).
Usage: ng build --stats-json && python tools/bundle/main-breakdown.py"""
import collections
import json
import re

stats = json.load(open('dist/angular-22-full-course/browser-stats.json', encoding='utf-8'))
for name, output in stats['outputs'].items():
    if 'main-' not in name or not name.endswith('.js'):
        continue
    size = collections.Counter()
    for path, info in output.get('inputs', {}).items():
        m = re.search(r'node_modules/((?:@[^/]+/)?[^/]+)', path.replace(chr(92), '/'))
        size[m.group(1) if m else 'your code (src)'] += info['bytesInOutput']
    print(name)
    for pkg, b in size.most_common(12):
        print(f'  {pkg:28} {b / 1000:7.1f} kB')
