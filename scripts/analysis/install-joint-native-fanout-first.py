from pathlib import Path

path = Path("bus/lib/route-multi-terminal-buses.ts")
source = path.read_text()
start = source.index("  const sequential = yield* routeMultiTerminalBusesAttempt({")
end = source.index("\n}", start)
source = source[:start] + """  return yield* routeMultiTerminalBusesAttempt({
    input,
    options,
    prepareTogether: true,
  })""" + source[end:]
# Ineligible existing-copper requests retain the usual unprepared main-first
# route. An empty preparation result does not mean that routing failed.
marker = "    if (!prepared.escapes.length) return null\n"
assert source.count(marker) == 1
source = source.replace(marker, "")
path.write_text(source)
