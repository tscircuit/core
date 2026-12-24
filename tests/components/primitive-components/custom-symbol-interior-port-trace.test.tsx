import { expect, test } from "bun:test"
import {
  pointToSegmentDistance,
  segmentToBoundsMinDistance,
  segmentToSegmentMinDistance,
} from "@tscircuit/math-utils"
import { getAnchoredNetLabelObstacleBounds } from "lib/components/primitive-components/Group/Group_doInitialSchematicTraceRender/find-interior-pin-orthogonal-detour"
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

test("routes an orthogonal detour to reach a collinear interior port without crossing a sibling port or touching its net label", async () => {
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

  const portA = circuit.db.schematic_port
    .list()
    .find((port) => port.display_pin_label === "A")!
  const portB = circuit.db.schematic_port
    .list()
    .find((port) => port.display_pin_label === "B")!
  const r1Pin1 = circuit.db.schematic_port
    .list()
    .find(
      (port) =>
        Math.abs(port.center.x - 3.7) < 1e-3 &&
        Math.abs(port.center.y - -1.5) < 1e-3,
    )!
  expect(portA.center).toEqual({ x: -0.5, y: 0 })
  expect(portB.center).toEqual({ x: 0.5, y: 0 })
  expect(r1Pin1).toBeDefined()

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
  const labelBounds = getAnchoredNetLabelObstacleBounds({
    anchorPosition: portBNetLabel.anchor_position,
    anchorSide: portBNetLabel.anchor_side,
    center: portBNetLabel.center,
    text: portBNetLabel.text,
  })

  const traces = circuit.db.schematic_trace.list()
  expect(traces).toHaveLength(1)
  const edges = traces[0]!.edges

  // 1) Every segment is strictly axis-aligned (no diagonals)
  for (const edge of edges) {
    const isHorizontal = Math.abs(edge.from.y - edge.to.y) < 1e-6
    const isVertical = Math.abs(edge.from.x - edge.to.x) < 1e-6
    expect(isHorizontal || isVertical).toBe(true)
  }

  // 2) Trace reaches BOTH port A (-0.5, 0) and R1.pin1 (3.7, -1.5)
  const reachesPortA = edges.some(
    (edge) =>
      Math.hypot(edge.from.x - portA.center.x, edge.from.y - portA.center.y) <
        1e-6 ||
      Math.hypot(edge.to.x - portA.center.x, edge.to.y - portA.center.y) < 1e-6,
  )
  const reachesR1Pin1 = edges.some(
    (edge) =>
      Math.hypot(edge.from.x - r1Pin1.center.x, edge.from.y - r1Pin1.center.y) <
        1e-6 ||
      Math.hypot(edge.to.x - r1Pin1.center.x, edge.to.y - r1Pin1.center.y) <
        1e-6,
  )
  expect(reachesPortA).toBe(true)
  expect(reachesR1Pin1).toBe(true)

  // 3) Trace exits the symbol's right edge (x = 1.5) at a shifted y well away
  //    from B (0.5, 0) and B's R2_pin1 net label
  const boxEdgeCrossings = edges.filter(
    (edge) =>
      Math.abs(edge.from.y - edge.to.y) < 1e-6 &&
      Math.min(edge.from.x, edge.to.x) < 1.5 &&
      Math.max(edge.from.x, edge.to.x) > 1.5,
  )
  expect(boxEdgeCrossings).toHaveLength(1)
  expect(Math.abs(boxEdgeCrossings[0]!.from.y)).toBeGreaterThanOrEqual(0.25)

  for (const edge of edges) {
    expect(
      pointToSegmentDistance(portB.center, edge.from, edge.to),
    ).toBeGreaterThan(0.1)
    expect(
      segmentToBoundsMinDistance(edge.from, edge.to, labelBounds),
    ).toBeGreaterThan(0.08)
  }
})

test("collinear interior ports in all four directions route orthogonally around sibling ports and their net labels", async () => {
  const cases = [
    {
      direction: "left" as const,
      portA: { x: 0.5, y: 0 },
      portB: { x: -0.5, y: 0 },
      r1: { x: -4, y: -1.5, rot: 180 },
      r2: { x: -4, y: 1.5, rot: 180 },
    },
    {
      direction: "up" as const,
      portA: { x: 0, y: -0.4 },
      portB: { x: 0, y: 0.4 },
      r1: { x: 1.5, y: 4, rot: 270 },
      r2: { x: -1.5, y: 4, rot: 270 },
    },
    {
      direction: "down" as const,
      portA: { x: 0, y: 0.4 },
      portB: { x: 0, y: -0.4 },
      r1: { x: 1.5, y: -4, rot: 90 },
      r2: { x: -1.5, y: -4, rot: 90 },
    },
  ]

  for (const c of cases) {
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
                height={2.4}
                isFilled={false}
                strokeWidth={0.03}
              />
              <port
                name="A"
                schX={c.portA.x}
                schY={c.portA.y}
                direction={c.direction}
                schStemLength={0.2}
              />
              <port
                name="B"
                schX={c.portB.x}
                schY={c.portB.y}
                direction={c.direction}
                schStemLength={0.2}
              />
            </symbol>
          }
        />
        <resistor
          name="R1"
          resistance="1k"
          schX={c.r1.x}
          schY={c.r1.y}
          schRotation={c.r1.rot}
        />
        <resistor
          name="R2"
          resistance="1k"
          schX={c.r2.x}
          schY={c.r2.y}
          schRotation={c.r2.rot}
        />
        <trace from=".U1 > .A" to=".R1 > .pin1" />
        <trace from=".U1 > .B" to=".R2 > .pin1" />
      </board>,
    )

    await circuit.renderUntilSettled()

    const portA = circuit.db.schematic_port
      .list()
      .find((port) => port.display_pin_label === "A")!
    const portB = circuit.db.schematic_port
      .list()
      .find((port) => port.display_pin_label === "B")!
    const traces = circuit.db.schematic_trace.list()
    expect(traces).toHaveLength(1)

    const edges = traces[0]!.edges
    for (const edge of edges) {
      const isAxisAligned =
        Math.abs(edge.from.x - edge.to.x) < 1e-6 ||
        Math.abs(edge.from.y - edge.to.y) < 1e-6
      expect(isAxisAligned).toBe(true)
      expect(
        pointToSegmentDistance(portB.center, edge.from, edge.to),
      ).toBeGreaterThan(0.1)
    }

    const routedInteriorPort = [portA, portB].find((p) => p.is_connected)!
    expect(routedInteriorPort).toBeDefined()
    const reachesRoutedInteriorPort = edges.some(
      (edge) =>
        Math.hypot(
          edge.from.x - routedInteriorPort.center.x,
          edge.from.y - routedInteriorPort.center.y,
        ) < 1e-6 ||
        Math.hypot(
          edge.to.x - routedInteriorPort.center.x,
          edge.to.y - routedInteriorPort.center.y,
        ) < 1e-6,
    )
    expect(reachesRoutedInteriorPort).toBe(true)

    for (const nl of circuit.db.schematic_net_label.list()) {
      const nlBounds = getAnchoredNetLabelObstacleBounds({
        anchorPosition: nl.anchor_position,
        anchorSide: nl.anchor_side,
        center: nl.center,
        text: nl.text,
      })
      for (const edge of edges) {
        expect(
          segmentToBoundsMinDistance(edge.from, edge.to, nlBounds),
        ).toBeGreaterThan(0.08)
      }
    }
  }
})

test("routes around a perpendicular sibling stem and falls back to net labels when no collision-free wire detour exists", async () => {
  // 1) Sibling port B's net label directly covers A's port center (0.2, 0),
  //    leaving no collision-free wire path from A: fallback converts A->R1 to
  //    matching net labels instead of leaving a dangling box-edge wire.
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

  expect(labelCircuit.db.schematic_trace.list()).toHaveLength(0)
  const fallbackLabels = labelCircuit.db.schematic_net_label.list()
  const portALabel = fallbackLabels.find(
    (nl) =>
      nl.anchor_position &&
      Math.hypot(nl.anchor_position.x - 0.2, nl.anchor_position.y - 0) < 1e-6,
  )
  const r1Label = fallbackLabels.find(
    (nl) =>
      nl.anchor_position &&
      Math.hypot(nl.anchor_position.x - 3.7, nl.anchor_position.y - -1.5) <
        1e-3,
  )
  expect(portALabel).toBeDefined()
  expect(r1Label).toBeDefined()
  expect(portALabel!.text).toBe(r1Label!.text)

  // 2) Narrow custom symbol strip (height = 0.35) where collinear A (-1.1, 0)
  //    and B (0.5, 0) have no vertical room for an internal detour: both nets
  //    render cleanly as non-overlapping net labels with zero dangling traces.
  const { circuit: narrowStripCircuit } = getTestFixture({
    platform: { pcbDisabled: true },
  })
  narrowStripCircuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <chip
        name="U1"
        symbol={
          <symbol>
            <schematicrect
              schX={0}
              schY={0}
              width={3.5}
              height={0.35}
              isFilled={false}
              strokeWidth={0.03}
            />
            <port
              name="A"
              schX={-1.1}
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
  await narrowStripCircuit.renderUntilSettled()

  expect(narrowStripCircuit.db.schematic_trace.list()).toHaveLength(0)
  const stripLabels = narrowStripCircuit.db.schematic_net_label.list()
  expect(stripLabels).toHaveLength(4)
  const stripALabel = stripLabels.find(
    (nl) =>
      nl.anchor_position &&
      Math.hypot(nl.anchor_position.x - -1.1, nl.anchor_position.y - 0) < 1e-6,
  )!
  const stripBLabel = stripLabels.find(
    (nl) =>
      nl.anchor_position &&
      Math.hypot(nl.anchor_position.x - 0.5, nl.anchor_position.y - 0) < 1e-6,
  )!
  expect(stripALabel).toBeDefined()
  expect(stripBLabel).toBeDefined()
  const stripABounds = getNetLabelTextBounds({
    center: stripALabel.center,
    text: stripALabel.text,
  })
  const stripBBounds = getNetLabelTextBounds({
    center: stripBLabel.center,
    text: stripBLabel.text,
  })
  expect(stripABounds.maxX).toBeLessThan(stripBBounds.minX)

  // 3) Unconnected sibling port B's stem crosses A's straight extension line
  //    perpendicularly: A is still reached via an orthogonal detour below B's stem.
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

  const stemPortA = stemCircuit.db.schematic_port
    .list()
    .find((port) => port.display_pin_label === "A")!
  const portBStem = stemCircuit.db.schematic_line
    .list()
    .find(
      (line) =>
        Math.abs(line.x1 - 0.5) < 1e-6 && Math.abs(line.x2 - 0.5) < 1e-6,
    )!
  expect(portBStem).toBeDefined()
  const stemTraces = stemCircuit.db.schematic_trace.list()
  expect(stemTraces).toHaveLength(1)
  const stemReachesA = stemTraces[0]!.edges.some(
    (edge) =>
      Math.hypot(
        edge.from.x - stemPortA.center.x,
        edge.from.y - stemPortA.center.y,
      ) < 1e-6 ||
      Math.hypot(
        edge.to.x - stemPortA.center.x,
        edge.to.y - stemPortA.center.y,
      ) < 1e-6,
  )
  expect(stemReachesA).toBe(true)
  for (const edge of stemTraces[0]!.edges) {
    expect(
      segmentToSegmentMinDistance(
        edge.from,
        edge.to,
        { x: portBStem.x1, y: portBStem.y1 },
        { x: portBStem.x2, y: portBStem.y2 },
      ),
    ).toBeGreaterThan(0.05)
  }
})
