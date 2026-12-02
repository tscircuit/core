import { expect, test } from "bun:test"
import { checkCopperToBoardEdgeClearance } from "@tscircuit/checks"
import OrangeCrab from "@tscircuit/core-ddr-benchmark/full-boards/orangecrab/board"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("routes the spaced OrangeCrab r0.2.1 with its inner ground plane", async () => {
  const { circuit } = getTestFixture()
  let firstRoutingPhase:
    | { solver?: string; preloadedTraces: number; vias: number }
    | undefined
  circuit.on("autorouting:start", ({ autorouterName, simpleRouteJson }) => {
    firstRoutingPhase ??= {
      solver: autorouterName,
      preloadedTraces: simpleRouteJson.traces?.length ?? 0,
      vias: circuit.db.pcb_via.list().length,
    }
  })

  let groundEscapes = 0
  circuit.on("autorouting:end", ({ phaseName, simpleRouteJson }) => {
    if (phaseName === "ground")
      groundEscapes = simpleRouteJson.traces?.length ?? 0
  })

  circuit.add(<OrangeCrab />)
  await circuit.renderUntilSettled()

  expect(firstRoutingPhase).toEqual({
    solver: "fanout",
    preloadedTraces: 0,
    vias: 0,
  })
  expect(circuit.db.pcb_component.list()).toHaveLength(163)
  expect(circuit.db.source_net.list()).toHaveLength(170)
  expect(checkCopperToBoardEdgeClearance(circuit.getCircuitJson())).toEqual([])
  expect(groundEscapes).toBe(252)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 1200,
    height: 1000,
    shouldDrawRatsNest: false,
    shouldDrawErrors: false,
    showErrorsInTextOverlay: false,
    showPcbGroups: false,
    showDebugObjects: false,
  })
}, 900_000)
