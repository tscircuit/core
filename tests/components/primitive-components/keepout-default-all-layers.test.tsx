import { expect, test } from "bun:test"
import { checkPcbCopperOverKeepout } from "@tscircuit/checks"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("keepout without layer or layers defaults to all board copper layers", async () => {
  // 2-layer board: reproduces tscircuit/core#2613 where omitting `layers`
  // defaulted to ["top"] and let the autorouter route right through on bottom.
  const twoLayer = getTestFixture()
  twoLayer.circuit.add(
    <board width="20mm" height="10mm" autorouter="default" schematicDisabled>
      <keepout shape="rect" width="8mm" height="3mm" pcbX={0} pcbY={0} />
      <keepout shape="circle" radius="1mm" pcbX={0} pcbY={3.5} />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX="-7mm" />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX="7mm" />
      <trace from=".R1 > .pin2" to=".R2 > .pin1" />
    </board>,
  )
  await twoLayer.circuit.renderUntilSettled()

  const twoLayerKeepouts = twoLayer.circuit.db.pcb_keepout.list()
  expect(twoLayerKeepouts).toHaveLength(2)
  expect(twoLayerKeepouts[0]!.layers).toEqual(["top", "bottom"])
  expect(twoLayerKeepouts[1]!.layers).toEqual(["top", "bottom"])

  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: twoLayer.circuit.db,
    subcircuit_id: twoLayer.circuit.db.pcb_board.list()[0]!.subcircuit_id,
  })
  const rectObstacle = simpleRouteJson.obstacles.find(
    (obstacle) =>
      obstacle.center.x === 0 &&
      obstacle.center.y === 0 &&
      obstacle.width === 8 &&
      obstacle.height === 3,
  )
  expect(rectObstacle?.layers).toEqual(["top", "bottom"])
  expect(twoLayer.circuit.db.pcb_trace.list().length).toBeGreaterThan(0)
  expect(checkPcbCopperOverKeepout(twoLayer.circuit.getCircuitJson())).toEqual(
    [],
  )

  // 4-layer board: guards all 4 copper layers including inner planes, and clips
  // bottom copper pours as well as top copper pours.
  const fourLayer = getTestFixture()
  fourLayer.circuit.add(
    <board
      width="20mm"
      height="10mm"
      layers={4}
      routingDisabled
      schematicDisabled
    >
      <keepout shape="rect" width="4mm" height="2mm" pcbX={0} pcbY={0} />
      <keepout
        shape="rect"
        width="2mm"
        height="2mm"
        pcbX={6}
        pcbY={0}
        layer="top"
      />
      <keepout
        shape="circle"
        radius="1mm"
        pcbX={-6}
        pcbY={0}
        layers={["inner1", "bottom"]}
      />
      <copperpour connectsTo="net.GND" layer="bottom" />
    </board>,
  )
  await fourLayer.circuit.renderUntilSettled()

  const fourLayerKeepouts = fourLayer.circuit.db.pcb_keepout.list()
  expect(fourLayerKeepouts).toHaveLength(3)
  expect(fourLayerKeepouts[0]!.layers).toEqual([
    "top",
    "inner1",
    "inner2",
    "bottom",
  ])
  expect(fourLayerKeepouts[1]!.layers).toEqual(["top"])
  expect(fourLayerKeepouts[2]!.layers).toEqual(["inner1", "bottom"])

  const [bottomPour] = fourLayer.circuit.db.pcb_copper_pour.list()
  expect(bottomPour?.shape).toBe("brep")
  if (bottomPour?.shape === "brep") {
    // Bottom pour is clipped by the default all-layer keepout AND the
    // explicit ["inner1", "bottom"] keepout, but NOT the top-only keepout.
    expect(bottomPour.brep_shape.inner_rings).toHaveLength(2)
  }

  // 1-layer board: guards only the single top copper layer.
  const oneLayer = getTestFixture()
  oneLayer.circuit.add(
    <board
      width="12mm"
      height="8mm"
      layers={1}
      routingDisabled
      schematicDisabled
    >
      <keepout shape="rect" width="4mm" height="2mm" pcbX={0} pcbY={0} />
    </board>,
  )
  await oneLayer.circuit.renderUntilSettled()

  const oneLayerKeepouts = oneLayer.circuit.db.pcb_keepout.list()
  expect(oneLayerKeepouts).toHaveLength(1)
  expect(oneLayerKeepouts[0]!.layers).toEqual(["top"])
})
