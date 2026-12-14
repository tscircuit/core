import { beforeAll, expect, test } from "bun:test"
import {
  pointToSegmentDistance,
  segmentToSegmentMinDistance,
} from "@tscircuit/math-utils"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
circuit.add(
  <board width="20mm" height="20mm" routingDisabled>
    <chip
      name="U1"
      symbol={
        <symbol>
          <schematicrect
            schX={0}
            schY={0}
            width={3}
            height={2}
            isFilled={false}
            strokeWidth={0.03}
          />
          <port
            name="A"
            schX={-0.5}
            schY={0}
            direction="right"
            schStemLength={0.2}
          />
          <port
            name="B"
            schX={0.5}
            schY={0.1}
            direction="up"
            schStemLength={0.2}
          />
        </symbol>
      }
    />
    <resistor name="R1" resistance="1k" footprint="0402" schX={4} schY={-1.5} />
    <trace from=".U1 > .A" to=".R1 > .pin1" />
  </board>,
)

beforeAll(async () => {
  await circuit.renderUntilSettled()
  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})

test.failing(
  "A reaches its wire without crossing an unconnected sibling pin stem",
  () => {
    const sourceA = circuit.db.source_port.getWhere({ name: "A" })!
    const sourceB = circuit.db.source_port.getWhere({ name: "B" })!
    const portA = circuit.db.schematic_port.getWhere({
      source_port_id: sourceA.source_port_id,
    })!
    const portB = circuit.db.schematic_port.getWhere({
      source_port_id: sourceB.source_port_id,
    })!
    const edgesA = circuit.db.schematic_trace
      .list()
      .filter(
        (trace) =>
          trace.subcircuit_connectivity_map_key ===
          sourceA.subcircuit_connectivity_map_key,
      )
      .flatMap((trace) => trace.edges)
    expect(
      edgesA.some(
        (edge) =>
          pointToSegmentDistance(portA.center, edge.from, edge.to) < 1e-6,
      ),
    ).toBe(true)
    const stemB = circuit.db.schematic_line
      .list()
      .find(
        (line) =>
          Math.abs(line.x1 - portB.center.x) < 1e-6 &&
          Math.abs(line.x2 - portB.center.x) < 1e-6,
      )!
    expect(stemB).toBeDefined()
    for (const edge of edgesA) {
      expect(
        segmentToSegmentMinDistance(
          edge.from,
          edge.to,
          { x: stemB.x1, y: stemB.y1 },
          { x: stemB.x2, y: stemB.y2 },
        ),
      ).toBeGreaterThan(0.02)
    }
  },
)
