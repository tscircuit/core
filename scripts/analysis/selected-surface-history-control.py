from pathlib import Path
import sys

path = Path(sys.argv[1]) / 'lib/negotiate-surface-routes.ts'
source = path.read_text()
start = source.index('      if (history && historyProjector) {', source.index('    for (const [first, second] of active)'))
end = source.index('      counts[first]++', start)
record = source[start:end]
source = source[:start] + source[end:]
source = source.replace('    if (history) historyEpoch++\n', '')
marker = '    lastAttempt[index] = round\n'
assert source.count(marker) == 1
record = '    for (const [first, second] of active) {\n      if (first !== index && second !== index) continue\n' + record + '    }\n    if (history) historyEpoch++\n'
source = source.replace(marker, marker + record)
path.write_text(source)
