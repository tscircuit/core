import { beforeAll, expect, test } from "bun:test"
import {
  pointToSegmentDistance,
  segmentToBoundsMinDistance,
} from "@tscircuit/math-utils"
import { getNetLabelTextBounds } from "lib/components/primitive-components/Group/Group_doInitialSchematicTraceRender/getNetLabelTextBounds"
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
            schY={0}
            direction="right"
            schStemLength={0.2}
          />
        </symbol>
      }
    />
    <resistor name="R1" resistance="1k" footprint="0402" schX={4} schY={-1.5} />
    <resistor name="R2" resistance="1k" footprint="0402" schX={4} schY={1.5} />
    <trace from=".U1 > .A" to=".R1 > .pin1" />
    <trace from=".U1 > .B" to=".R2 > .pin1" />
  </board>,
)

beforeAll(async () => {
  await circuit.renderUntilSettled()
  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})

test.failing("A reaches its wire without touching B or B's net label", () => {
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
      (edge) => pointToSegmentDistance(portA.center, edge.from, edge.to) < 1e-6,
    ),
  ).toBe(true)
  const labelB = circuit.db.schematic_net_label
    .list()
    .find(
      (label) =>
        pointToSegmentDistance(
          portB.center,
          label.anchor_position!,
          label.anchor_position!,
        ) < 1e-6,
    )!
  expect(labelB).toBeDefined()
  const boundsB = getNetLabelTextBounds({
    center: labelB.center,
    text: labelB.text,
  })
  for (const edge of edgesA) {
    expect(
      pointToSegmentDistance(portB.center, edge.from, edge.to),
    ).toBeGreaterThan(0.05)
    expect(
      segmentToBoundsMinDistance(edge.from, edge.to, boundsB),
    ).toBeGreaterThan(0.01)
  }
})
