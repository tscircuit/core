import { test, expect } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("Keepout component rendering", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm">
      <keepout shape="rect" width="5mm" height="3mm" pcbX="-10mm" pcbY="0mm" />
      <keepout shape="circle" radius="2mm" pcbX="0mm" pcbY="0mm" />
    </board>,
  )

  circuit.render()

  expect(circuit.getCircuitJson()).toMatchPcbSnapshot(import.meta.path)
})

test("Keepout supports layer and layers props", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm">
      <keepout
        shape="rect"
        layer="bottom"
        width="5mm"
        height="3mm"
        pcbX="-10mm"
        pcbY="0mm"
      />
      <keepout
        shape="circle"
        layers={["top", "bottom"]}
        radius="2mm"
        pcbX="0mm"
        pcbY="0mm"
      />
    </board>,
  )

  circuit.render()

  const keepouts = circuit
    .getCircuitJson()
    .filter((elm) => elm.type === "pcb_keepout")

  expect(keepouts).toHaveLength(2)
  expect(keepouts[0]).toMatchObject({
    type: "pcb_keepout",
    shape: "rect",
    layers: ["bottom"],
  })
  expect(keepouts[1]).toMatchObject({
    type: "pcb_keepout",
    shape: "circle",
    layers: ["top", "bottom"],
  })
})

test("Keepout without layers prop defaults to all board copper layers", async () => {
  const { circuit: circuit2 } = getTestFixture()
  circuit2.add(
    <board width="20mm" height="10mm" routingDisabled>
      <keepout shape="rect" width="8mm" height="2mm" />
    </board>,
  )
  await circuit2.renderUntilSettled()
  expect(circuit2.db.pcb_keepout.list()[0]?.layers).toEqual(["top", "bottom"])

  const { circuit: circuit4 } = getTestFixture()
  circuit4.add(
    <board width="20mm" height="10mm" layers={4} routingDisabled>
      <keepout shape="circle" radius="2mm" />
    </board>,
  )
  await circuit4.renderUntilSettled()
  expect(circuit4.db.pcb_keepout.list()[0]?.layers).toEqual([
    "top",
    "inner1",
    "inner2",
    "bottom",
  ])

  const { circuit: circuit1 } = getTestFixture()
  circuit1.add(
    <board width="20mm" height="10mm" layers={1} routingDisabled>
      <keepout shape="rect" width="4mm" height="2mm" />
    </board>,
  )
  await circuit1.renderUntilSettled()
  expect(circuit1.db.pcb_keepout.list()[0]?.layers).toEqual(["top"])

  const { circuit: circuitOverride } = getTestFixture()
  circuitOverride.add(
    <board width="20mm" height="10mm" layers={4} routingDisabled>
      <keepout shape="rect" width="4mm" height="2mm" layer="top" />
      <keepout shape="circle" radius="1mm" layers={["bottom"]} />
    </board>,
  )
  await circuitOverride.renderUntilSettled()
  expect(circuitOverride.db.pcb_keepout.list().map((k) => k.layers)).toEqual([
    ["top"],
    ["bottom"],
  ])
})

test("Default keepout blocks autorouter obstacles on bottom layer as well as top", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="10mm">
      <cutout shape="rect" width="8mm" height="1.2mm" />
      <keepout shape="rect" width="8.7mm" height="1.9mm" />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX="-8mm" />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX="8mm" />
      <trace from=".R1 .pin2" to=".R2 .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const board = circuit.firstChild!
  const keepout = circuit.db.pcb_keepout.list()[0]!
  expect(keepout.layers).toEqual(["top", "bottom"])

  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuit_id: keepout.subcircuit_id,
    subcircuitComponent: board,
  })
  const keepoutObstacle = simpleRouteJson.obstacles.find(
    (obstacle) =>
      Math.abs(obstacle.center.x) < 0.01 &&
      Math.abs(obstacle.center.y) < 0.01 &&
      Math.abs(obstacle.width - 8.7) < 0.01 &&
      Math.abs(obstacle.height - 1.9) < 0.01,
  )
  expect(keepoutObstacle?.layers).toEqual(["top", "bottom"])

  for (const trace of circuit.db.pcb_trace.list()) {
    for (const seg of trace.route) {
      if (seg.route_type !== "wire") continue
      const insideKeepout =
        Math.abs(seg.x) < 8.7 / 2 - 0.05 && Math.abs(seg.y) < 1.9 / 2 - 0.05
      expect(insideKeepout).toBe(false)
    }
  }
})
