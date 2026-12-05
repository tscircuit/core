import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import {
  NativeDdrRoutingBoard,
  type NativeDdrSource,
} from "tests/fixtures/native-ddr-routing-board"

test("A64 DDR byte buses followed by a failed remaining phase", async () => {
  const source: NativeDdrSource = JSON.parse(
    gunzipSync(
      readFileSync(
        new URL(
          "./circuits/a64.json.gz",
          import.meta.resolve("@tscircuit/core-ddr-benchmark/package.json"),
        ),
      ),
    ).toString("utf8"),
  )
  const { circuit } = getTestFixture()
  circuit.add(<NativeDdrRoutingBoard source={source} />)
  await circuit.renderUntilSettled()

  // All 77 DDR nets are requested. The four byte buses route their 32; the
  // remaining phase fails on its 45.
  expect(circuit.db.source_net.list()).toHaveLength(77)
  expect(circuit.db.pcb_trace.list()).toHaveLength(32)
  expect(circuit.db.pcb_autorouting_error.list()).toHaveLength(1)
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
