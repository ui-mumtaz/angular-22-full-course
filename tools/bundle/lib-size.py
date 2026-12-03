"""Sum how many bytes each library adds to the production bundle.
Usage: ng build --stats-json && python tools/bundle/lib-size.py [lib ...]"""
import collections
import json
import sys

LIBS = sys.argv[1:] or ['@ngrx/signals', '@ngrx/store', 'rxjs']
stats = json.load(open('dist/angular-22-full-course/browser-stats.json', encoding='utf-8'))
total = collections.Counter()
for output in stats['outputs'].values():
    for path, info in output.get('inputs', {}).items():
        path = path.replace(chr(92), '/')
        for lib in LIBS:
            if 'node_modules/' + lib + '/' in path:
                total[lib] += info['bytesInOutput']
for lib in LIBS:
    print(f'{lib}: {total[lib] / 1024:.1f} kB minified')
