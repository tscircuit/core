import { expect, test } from "bun:test"
import type { Point } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const isPointInsideRing = (point: Point, vertices: Point[]): boolean => {
  let inside = false
  for (
    let current = 0, previous = vertices.length - 1;
    current < vertices.length;
    previous = current++
  ) {
    const a = vertices[current]!
    const b = vertices[previous]!
    const intersects =
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    if (intersects) inside = !inside
  }
  return inside
}

test("allowCopperPour blocks trace routing across a pad gap while letting copper pour fill it", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board
      width="10mm"
      height="10mm"
      layers={1}
      autorouter="auto_local"
      schematicDisabled
    >
      <resistor
        name="R1"
        resistance="10k"
        footprint="0603"
        pcbX={0}
        pcbY={0}
        connections={{ pin2: "net.GND" }}
      />
      <testpoint
        name="TP1"
        pcbX={0}
        pcbY={2}
        footprintVariant="pad"
        padShape="rect"
        width={0.4}
        height={0.4}
      />
      <testpoint
        name="TP2"
        pcbX={0}
        pcbY={-2}
        footprintVariant="pad"
        padShape="rect"
        width={0.4}
        height={0.4}
      />
      <trace from=".TP1 > .pin1" to=".TP2 > .pin1" />
      <copperpour
        connectsTo="net.GND"
        layer="top"
        clearance={0.15}
        boardEdgeMargin={0.2}
      />
      <keepout
        shape="rect"
        pcbX={0}
        pcbY={0}
        width={0.85}
        height={0.95}
        layers={["top"]}
        allowPlacements
        allowCopperPour
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(
    circuit.getCircuitJson().filter((element) => "error_type" in element),
  ).toEqual([])
  expect(circuit.db.pcb_keepout_overlap_warning.list()).toEqual([])

  const [keepout] = circuit.db.pcb_keepout.list()
  expect(keepout?.allow_placements).toBe(true)
  expect(Reflect.get(keepout ?? {}, "allow_copper_pour")).toBe(true)

  const traces = circuit.db.pcb_trace.list()
  expect(traces).toHaveLength(1)
  const routePoints = traces[0]!.route.filter(
    (point): point is Extract<typeof point, { route_type: "wire" }> =>
      point.route_type === "wire",
  )
  for (let index = 1; index < routePoints.length; index++) {
    const start = routePoints[index - 1]!
    const end = routePoints[index]!
    const midpoint = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }
    const isInsideKeepout =
      Math.abs(midpoint.x) < 0.85 / 2 && Math.abs(midpoint.y) < 0.95 / 2
    expect(isInsideKeepout).toBe(false)
  }

  const [pour] = circuit.db.pcb_copper_pour.list()
  if (pour?.shape !== "brep") {
    throw new Error("Expected BRep copper pour")
  }
  const gapOrigin = { x: 0, y: 0 }
  expect(
    isPointInsideRing(gapOrigin, pour.brep_shape.outer_ring.vertices),
  ).toBe(true)
  expect(
    pour.brep_shape.inner_rings.some((ring) =>
      isPointInsideRing(gapOrigin, ring.vertices),
    ),
  ).toBe(false)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path, { layer: "top" })
})

test("allowCopperPour preserves true, false, and omission across rect and circle keepouts", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="28mm" height="16mm" routingDisabled>
      <keepout
        shape="rect"
        width="3mm"
        height="5mm"
        pcbX={-9}
        pcbY={0}
        layers={["top"]}
        allowCopperPour
      />
      <keepout
        shape="circle"
        radius="2mm"
        pcbX={-3}
        pcbY={0}
        layers={["top"]}
        allowCopperPour
      />
      <keepout
        shape="rect"
        width="3mm"
        height="5mm"
        pcbX={3}
        pcbY={0}
        layers={["top"]}
        allowCopperPour={false}
      />
      <keepout shape="circle" radius="2mm" pcbX={9} pcbY={0} layers={["top"]} />
      <copperpour name="TOP_GND" connectsTo="net.GND" layer="top" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const keepouts = circuit.db.pcb_keepout.list()
  expect(keepouts).toHaveLength(4)
  expect(
    keepouts.map((keepout) => [
      "allow_copper_pour" in keepout,
      Reflect.get(keepout, "allow_copper_pour"),
    ]),
  ).toEqual([
    [true, true],
    [true, true],
    [true, false],
    [false, undefined],
  ])

  const [topPour] = circuit.db.pcb_copper_pour.list()
  if (topPour?.shape !== "brep") {
    throw new Error("Expected BRep copper pour")
  }
  expect(topPour.brep_shape.inner_rings).toHaveLength(2)
  expect(
    topPour.brep_shape.inner_rings.some((ring) =>
      isPointInsideRing({ x: -9, y: 0 }, ring.vertices),
    ),
  ).toBe(false)
  expect(
    topPour.brep_shape.inner_rings.some((ring) =>
      isPointInsideRing({ x: -3, y: 0 }, ring.vertices),
    ),
  ).toBe(false)
  expect(
    topPour.brep_shape.inner_rings.some((ring) =>
      isPointInsideRing({ x: 3, y: 0 }, ring.vertices),
    ),
  ).toBe(true)
  expect(
    topPour.brep_shape.inner_rings.some((ring) =>
      isPointInsideRing({ x: 9, y: 0 }, ring.vertices),
    ),
  ).toBe(true)
})
