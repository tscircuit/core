import { expect, test } from "bun:test"
import {
  pointToSegmentDistance,
  segmentToBoundsMinDistance,
  segmentToSegmentMinDistance,
} from "@tscircuit/math-utils"
import { getNetLabelTextBounds } from "lib/components/primitive-components/Group/Group_doInitialSchematicTraceRender/getNetLabelTextBounds"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("schematic trace to an interior port inside a custom symbol starts at the port center", async () => {
  for (const direction of ["right", "left", "up", "down"] as const) {
    const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
    const portPos =
      direction === "right"
        ? { x: -0.5, y: 0 }
        : direction === "left"
          ? { x: 0.5, y: 0 }
          : direction === "up"
            ? { x: 0, y: -0.4 }
            : { x: 0, y: 0.4 }
    const resistorPos =
      direction === "right"
        ? { x: 4, y: -1.5 }
        : direction === "left"
          ? { x: -4, y: -1.5 }
          : direction === "up"
            ? { x: 1.5, y: 4 }
            : { x: 1.5, y: -4 }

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
                schX={portPos.x}
                schY={portPos.y}
                direction={direction}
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
        <resistor
          name="R1"
          resistance="1k"
          footprint="0402"
          schX={resistorPos.x}
          schY={resistorPos.y}
        />
        <trace from=".U1 > .IN" to=".R1 > .pin1" />
      </board>,
    )

    await circuit.renderUntilSettled()

    const inPort = circuit.db.schematic_port
      .list()
      .find((port) => port.display_pin_label === "IN")!
    expect(inPort).toBeDefined()
    expect(inPort.center.x).toBeCloseTo(portPos.x, 6)
    expect(inPort.center.y).toBeCloseTo(portPos.y, 6)

    const traces = circuit.db.schematic_trace.list()
    expect(traces).toHaveLength(1)
    const reachesInPort = traces[0]!.edges.some(
      (edge) =>
        Math.hypot(
          edge.from.x - inPort.center.x,
          edge.from.y - inPort.center.y,
        ) < 1e-6 ||
        Math.hypot(edge.to.x - inPort.center.x, edge.to.y - inPort.center.y) <
          1e-6,
    )
    expect(reachesInPort).toBe(true)
  }
})

test("pin-grid custom symbol with multiple interior ports connects every trace to its interior port center", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
  circuit.add(
    <board width="24mm" height="24mm" routingDisabled>
      <chip
        name="U1"
        symbol={
          <symbol>
            <schematicrect
              schX={0}
              schY={0}
              width={4}
              height={3}
              isFilled={false}
              strokeWidth={0.03}
            />
            <port
              name="A1"
              schX={-0.8}
              schY={0.6}
              direction="left"
              schStemLength={0.15}
            />
            <port
              name="A2"
              schX={0.8}
              schY={0.6}
              direction="right"
              schStemLength={0.15}
            />
            <port
              name="B1"
              schX={-0.8}
              schY={-0.6}
              direction="left"
              schStemLength={0.15}
            />
            <port
              name="B2"
              schX={0.8}
              schY={-0.6}
              direction="right"
              schStemLength={0.15}
            />
          </symbol>
        }
      />
      <resistor name="R1" resistance="1k" schX={-5} schY={1.2} />
      <resistor name="R2" resistance="1k" schX={5} schY={1.2} />
      <resistor name="R3" resistance="1k" schX={-5} schY={-1.2} />
      <resistor name="R4" resistance="1k" schX={5} schY={-1.2} />
      <trace from=".U1 > .A1" to=".R1 > .pin2" />
      <trace from=".U1 > .A2" to=".R2 > .pin1" />
      <trace from=".U1 > .B1" to=".R3 > .pin2" />
      <trace from=".U1 > .B2" to=".R4 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const traces = circuit.db.schematic_trace.list()
  expect(traces).toHaveLength(4)

  for (const label of ["A1", "A2", "B1", "B2"]) {
    const port = circuit.db.schematic_port
      .list()
      .find((candidate) => candidate.display_pin_label === label)!
    expect(port).toBeDefined()
    const connected = traces.some((trace) =>
      trace.edges.some(
        (edge) =>
          Math.hypot(edge.from.x - port.center.x, edge.from.y - port.center.y) <
            1e-6 ||
          Math.hypot(edge.to.x - port.center.x, edge.to.y - port.center.y) <
            1e-6,
      ),
    )
    expect(connected).toBe(true)
  }
})

test("skips interior trace extension when it would cross a sibling port or its net label on the same custom symbol", async () => {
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
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        schX={4}
        schY={-1.5}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        schX={4}
        schY={1.5}
      />
      <trace from=".U1 > .A" to=".R1 > .pin1" />
      <trace from=".U1 > .B" to=".R2 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const portB = circuit.db.schematic_port
    .list()
    .find((port) => port.display_pin_label === "B")!
  expect(portB).toBeDefined()
  expect(portB.center).toEqual({ x: 0.5, y: 0 })

  const portBNetLabel = circuit.db.schematic_net_label
    .list()
    .find(
      (label) =>
        label.anchor_position &&
        Math.hypot(
          label.anchor_position.x - portB.center.x,
          label.anchor_position.y - portB.center.y,
        ) < 1e-6,
    )!
  expect(portBNetLabel).toBeDefined()
  const labelBounds = getNetLabelTextBounds({
    center: portBNetLabel.center,
    text: portBNetLabel.text,
  })

  const traces = circuit.db.schematic_trace.list()
  expect(traces).toHaveLength(1)
  for (const edge of traces[0]!.edges) {
    expect(
      pointToSegmentDistance(portB.center, edge.from, edge.to),
    ).toBeGreaterThan(0.05)
    expect(
      segmentToBoundsMinDistance(edge.from, edge.to, labelBounds),
    ).toBeGreaterThan(1e-6)
  }
})

test("skips interior trace extension when a sibling port's net label or stem lies across the extension path", async () => {
  // 1) Sibling port B sits to the left of A, but B's right-facing net label extends across A's center
  const { circuit: labelCircuit } = getTestFixture({
    platform: { pcbDisabled: true },
  })
  labelCircuit.add(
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
              name="B"
              schX={-0.5}
              schY={0}
              direction="right"
              schStemLength={0.2}
            />
            <port
              name="A"
              schX={0.2}
              schY={0}
              direction="right"
              schStemLength={0.2}
            />
          </symbol>
        }
      />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        schX={4}
        schY={-1.5}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        schX={4}
        schY={1.5}
      />
      <trace from=".U1 > .A" to=".R1 > .pin1" />
      <trace from=".U1 > .B" to=".R2 > .pin1" />
    </board>,
  )
  await labelCircuit.renderUntilSettled()

  const labelTraces = labelCircuit.db.schematic_trace.list()
  expect(labelTraces).toHaveLength(1)
  for (const netLabel of labelCircuit.db.schematic_net_label.list()) {
    const bounds = getNetLabelTextBounds({
      center: netLabel.center,
      text: netLabel.text,
    })
    for (const edge of labelTraces[0]!.edges) {
      expect(
        segmentToBoundsMinDistance(edge.from, edge.to, bounds),
      ).toBeGreaterThan(1e-6)
    }
  }

  // 2) Unconnected sibling port B's stem crosses A's extension line perpendicularly
  const { circuit: stemCircuit } = getTestFixture({
    platform: { pcbDisabled: true },
  })
  stemCircuit.add(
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
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        schX={4}
        schY={-1.5}
      />
      <trace from=".U1 > .A" to=".R1 > .pin1" />
    </board>,
  )
  await stemCircuit.renderUntilSettled()

  const portBStem = stemCircuit.db.schematic_line
    .list()
    .find(
      (line) =>
        Math.abs(line.x1 - 0.5) < 1e-6 && Math.abs(line.x2 - 0.5) < 1e-6,
    )!
  expect(portBStem).toBeDefined()
  const stemTraces = stemCircuit.db.schematic_trace.list()
  expect(stemTraces).toHaveLength(1)
  for (const edge of stemTraces[0]!.edges) {
    expect(
      segmentToSegmentMinDistance(
        edge.from,
        edge.to,
        { x: portBStem.x1, y: portBStem.y1 },
        { x: portBStem.x2, y: portBStem.y2 },
      ),
    ).toBeGreaterThan(0.02)
  }
})
