from pathlib import Path

p = Path('../bus/lib/bus-lanes-solver.ts')
s = p.read_text()
old = '  private fail(code: string, message: string) {'
assert s.count(old) == 1
s = s.replace(old, old + '\n    console.log("BUS_REJECTION:" + JSON.stringify({code, message, phase: this.phase, count: this.traces.length}))')
p.write_text(s)
p = Path('../bus/lib/finish-surface-timing.ts')
s = p.read_text()
old = '  } catch {\n    return null\n  }'
assert s.count(old) == 1
s = s.replace(old, '  } catch (error) {\n    console.log("SURFACE_FINISH_EXCEPTION:" + String(error))\n    return null\n  }')
old = '    return solver.solved ? solver.traces : null'
assert s.count(old) == 1
s = s.replace(old, '    console.log("SURFACE_REFINEMENT:" + JSON.stringify({solved: solver.solved, failed: solver.failed, error: solver.error, code: solver.failureCode, traces: solver.traces.length}))\n' + old)
p.write_text(s)
