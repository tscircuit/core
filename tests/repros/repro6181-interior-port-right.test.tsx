import { beforeAll, expect, test } from "bun:test"
import { pointToSegmentDistance } from "@tscircuit/math-utils"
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
            name="IN"
            schX={-0.5}
            schY={0}
            direction="right"
            schStemLength={0.2}
          />
          <port
            name="EDGE"
            schX={1.5}
            schY={0.5}
            direction="right"
            schStemLength={0.2}
          />
        </symbol>
      }
    />
    <resistor name="R1" resistance="1k" footprint="0402" schX={4} schY={-1.5} />
    <trace from=".U1 > .IN" to=".R1 > .pin1" />
  </board>,
)

beforeAll(async () => {
  await circuit.renderUntilSettled()
  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})

test.failing(
  "trace reaches the right-facing port inside the custom symbol",
  () => {
    const sourcePort = circuit.db.source_port.getWhere({ name: "IN" })!
    const port = circuit.db.schematic_port.getWhere({
      source_port_id: sourcePort.source_port_id,
    })!
    expect(
      circuit.db.schematic_trace
        .list()
        .flatMap((trace) => trace.edges)
        .some(
          (edge) =>
            pointToSegmentDistance(port.center, edge.from, edge.to) < 1e-6,
        ),
    ).toBe(true)
  },
)
