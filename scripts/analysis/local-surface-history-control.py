from pathlib import Path
import sys

path = Path(sys.argv[1]) / 'lib/negotiate-surface-routes.ts'
source = path.read_text()
before = '''              hit[0].radius + hit[1].radius + clearance,
              true,
              2,'''
assert source.count(before) == 1
path.write_text(source.replace(before, before.replace('true,', 'false,')))
