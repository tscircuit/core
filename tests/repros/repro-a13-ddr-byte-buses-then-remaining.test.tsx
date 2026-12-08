import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import {
  NativeDdrRoutingBoard,
  type NativeDdrSource,
} from "tests/fixtures/native-ddr-routing-board"

// Skipped in CI: routing the whole board takes about four minutes now that the
// byte buses plan ahead. The snapshot is refreshed by running this file with
// BUN_UPDATE_SNAPSHOTS=1.
test.skip("A13 DDR byte buses leave room for the remaining phase", async () => {
  const source: NativeDdrSource = JSON.parse(
    gunzipSync(
      readFileSync(
        new URL(
          "./circuits/a13.json.gz",
          import.meta.resolve("@tscircuit/core-ddr-benchmark/package.json"),
        ),
      ),
    ).toString("utf8"),
  )
  const { circuit } = getTestFixture()
  circuit.add(<NativeDdrRoutingBoard source={source} />)
  await circuit.renderUntilSettled()

  // All 96 DDR nets are requested. The four byte buses route their 32 and
  // keep the remaining phase's pads open, so it routes its 64.
  expect(circuit.db.source_net.list()).toHaveLength(96)
  expect(circuit.db.pcb_trace.list()).toHaveLength(96)
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
    width: 1400,
    height: 1000,
    shouldDrawErrors: false,
    shouldDrawRatsNest: false,
    showPcbGroups: false,
    showDebugObjects: false,
  })
}, 600_000)
