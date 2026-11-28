import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("keepout without layers prop defaults to all copper layers of the board", async () => {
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

test("default keepout blocks autorouter obstacles on bottom layer as well as top", async () => {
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

  // Verify no routed trace segment cuts through the keepout rectangle on any layer
  for (const trace of circuit.db.pcb_trace.list()) {
    for (const seg of trace.route) {
      if (seg.route_type !== "wire") continue
      const insideKeepout =
        Math.abs(seg.x) < 8.7 / 2 - 0.05 && Math.abs(seg.y) < 1.9 / 2 - 0.05
      expect(insideKeepout).toBe(false)
    }
  }
})
