import { beforeAll, expect, test } from "bun:test"
import { jlc04161h3313Stackup } from "@tscircuit/jlcpcb-manufacturing-specs"
import { convertCircuitJsonToPcbStackupSvg } from "circuit-to-svg"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture()
circuit.add(<board width={20} height={20} layers={4} thickness={1.6} />)

beforeAll(async () => {
  await circuit.renderUntilSettled()

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="96" viewBox="0 0 480 96">
  <rect width="480" height="96" fill="#e8e8ea" />
  <text x="20" y="34" font-family="sans-serif" font-size="18">4-layer FR-4, 1.6 mm, no fabricator preset</text>
  <text x="20" y="66" font-family="sans-serif" font-size="16">No pcb_stackup emitted</text>
</svg>`
  if (circuit.db.pcb_stackup.list().length > 0) {
    svg = convertCircuitJsonToPcbStackupSvg(circuit.getCircuitJson(), {
      includeVersion: false,
    })
  }
  await expect(svg).toMatchSvgSnapshot(import.meta.path)
})

test("a supported FR-4 board emits a stackup by default", () => {
  const [board] = circuit.db.pcb_board.list()
  expect(circuit.db.pcb_stackup.list()).toMatchObject([
    {
      pcb_board_id: board!.pcb_board_id,
      layers: jlc04161h3313Stackup.layers,
      plated_hole_copper_thickness:
        jlc04161h3313Stackup.plated_hole_copper_thickness,
    },
  ])
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: structuredClone(circuit.getCircuitJson()),
    implicitPcbStackupIds: circuit.implicitPcbStackupIds,
  })
  expect(simpleRouteJson.layerDepths).toBeUndefined()
})
