import { expect, test } from "bun:test"
import { convertCircuitJsonToPickAndPlaceCsv } from "circuit-json-to-pnp-csv"
import { createRp2040OriginFabricationSnapshot } from "tests/fixtures/create-rp2040-origin-fabrication-snapshot"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { RK09D1130C2P } from "tests/fixtures/rp2040-potentiometer/rk09d1130c2p"

test("RP2040 fabrication CSV places the original potentiometer pins in their holes", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={144} height={80} routingDisabled schematicDisabled>
      <RK09D1130C2P name="RV1" pcbX={65.51} pcbY={28.3} pcbRotation={0} />
    </board>,
  )
  await circuit.renderUntilSettled()
  const circuitJson = circuit.getCircuitJson()
  const pcbComponent = circuit.db.pcb_component.list()[0]!
  const cadComponent = circuit.db.cad_component.list()[0]!
  const pin1Hole = circuit.db.pcb_plated_hole
    .list()
    .find((hole) => hole.port_hints?.includes("pin1"))!
  expect(pcbComponent.footprint_origin).toEqual({ x: 65.51, y: 28.3 })
  expect(cadComponent.position).toEqual({ x: 65.51, y: 28.3, z: 0.8 })
  expect({ x: pin1Hole.x, y: pin1Hole.y }).toEqual({
    x: 63.010132000000006,
    y: 25.20000615,
  })
  const csv = convertCircuitJsonToPickAndPlaceCsv(circuitJson, {
    supplier: "jlcpcb",
    onRotationWarning: () => {},
  })
  expect(csv).toMatchInlineSnapshot(`
    "Designator,Mid X,Mid Y,Layer,Rotation
    RV1,65.510,28.300,top,0"
  `)
  const snapshot = await createRp2040OriginFabricationSnapshot({
    circuitJson,
    csv,
    modelGlb: await Bun.file(
      new URL(
        "../fixtures/rp2040-potentiometer/rk09d1130c2p.glb",
        import.meta.url,
      ),
    ).arrayBuffer(),
    partSource: await Bun.file(
      new URL(
        "../fixtures/rp2040-potentiometer/rk09d1130c2p.tsx",
        import.meta.url,
      ),
    ).text(),
    testSource: await Bun.file(import.meta.path).text(),
  })
  await expect(snapshot).toMatchSvgSnapshot(import.meta.path, undefined, {
    diffThresholdPercent: 0,
  })
})
