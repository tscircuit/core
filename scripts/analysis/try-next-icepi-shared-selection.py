import os
import subprocess
from pathlib import Path

if os.environ['SOURCE_MODE'] == 'context_shared_selection_and_pair_domains':
    subprocess.run(['python3', 'scripts/analysis/try-next-icepi-pair-domains.py'], check=True)
elif os.environ['SOURCE_MODE'] != 'context_shared_selection':
    raise ValueError('Unknown selection control')
p = Path('../bus/lib/select-route-candidates.ts')
s = p.read_text()
s = 'import { solveSignalCandidatePool } from "./solve-signal-candidate-pool"\n' + s
a = s.index('    const selected: Array<Candidate | undefined> = domains.map(() => undefined)')
b = s.index('\n  private pruneConflicts()', a)
s = s[:a] + '''    return solveSignalCandidatePool(
      domains.map((domain) => [...domain].sort((a, b) => a.length - b.length)),
      (first, second) => !this.collides(first, second),
      searchBudget,
    )
  }
''' + s[b:]
p.write_text(s)
