import { expect, test } from "bun:test"
import OrangeCrab from "@tscircuit/core-ddr-benchmark/full-boards/orangecrab/board"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("renders the spaced OrangeCrab r0.2.1 through DDR and board routing", async () => {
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

  const completedPhases = new Set<string | undefined>()
  circuit.on("autorouting:end", ({ phaseName }) =>
    completedPhases.add(phaseName),
  )

  circuit.add(<OrangeCrab />)
  await circuit.renderUntilSettled()

  expect(firstRoutingPhase).toEqual({
    solver: "bus_lanes",
    preloadedTraces: 0,
    vias: 0,
  })
  expect(completedPhases).toContain("remaining")
  expect(circuit.db.pcb_component.list()).toHaveLength(163)
  expect(circuit.db.source_net.list()).toHaveLength(170)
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
