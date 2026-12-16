import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { convertCircuitJsonToPickAndPlaceCsv } from "circuit-json-to-pnp-csv"
import { createBottomDiodeFabricationSnapshot } from "tests/fixtures/create-bottom-diode-fabrication-snapshot"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import type { Board } from "lib/components/normal-components/Board/Board"
import { addTvsBoardFrameAnnotations } from "tests/fixtures/nema8-tvs/add-board-frame-annotations"
import { SMAJ16A } from "tests/fixtures/nema8-tvs/smaj16a"

// Canonical pads from the published C20419815/SMAJ16A import.
// Their frame matches supplier_pin1_location_map in the public release JSON.
const supplierPads: AnyCircuitElement[] = [
  {
    type: "pcb_smtpad",
    pcb_smtpad_id: "supplier_pad_1",
    shape: "rect",
    x: -2.16916,
    y: 0,
    width: 2.0463764,
    height: 1.620012,
    layer: "top",
    port_hints: ["pin1"],
  },
  {
    type: "pcb_smtpad",
    pcb_smtpad_id: "supplier_pad_2",
    shape: "rect",
    x: 2.16916,
    y: 0,
    width: 2.0463764,
    height: 1.620012,
    layer: "top",
    port_hints: ["pin2"],
  },
]

// This is the unchanged public model referenced by the published SMAJ16A.
// Cache its bytes locally so the snapshot never depends on modelcdn availability.
const modelObj = await Bun.file(
  new URL("./assets/C20419815.obj", import.meta.url),
).text()
const partSource = await Bun.file(
  new URL("../fixtures/nema8-tvs/smaj16a.tsx", import.meta.url),
).text()

test("diode fabrication CSV records the cathode landing on named pads", async () => {
  const { circuit } = getTestFixture({
    platform: {
      partsEngine: {
        findPart: () => ({ jlcpcb: ["C20419815"] }),
        fetchPartCircuitJson: () => supplierPads,
      },
    },
  })
  circuit.add(
    <board width={18} height={18} routingDisabled schematicDisabled>
      <SMAJ16A
        name="D_TOP"
        layer="top"
        pcbX={-0.3}
        pcbY={-3.65}
        pcbRotation={180}
        connections={{ cathode: "net.VM", anode: "net.GND" }}
      />
      <SMAJ16A
        name="D_VM_TVS"
        layer="bottom"
        pcbX={-0.3}
        pcbY={3.65}
        pcbRotation={180}
        connections={{ anode: "net.GND" }}
      />
      <trace from=".D_VM_TVS > .cathode" to="net.VM" />
    </board>,
  )
  await circuit.renderUntilSettled()
  const circuitJson = circuit.getCircuitJson()
  const csv = convertCircuitJsonToPickAndPlaceCsv(circuitJson, {
    supplier: "jlcpcb",
    requireSupplierRotation: true,
  })
  expect(
    circuitJson.filter((element) => element.type.endsWith("_error")),
  ).toEqual([])
  expect(csv).toMatchInlineSnapshot(`
    "Designator,Mid X,Mid Y,Layer,Rotation
    D_TOP,-0.300,-3.650,top,180
    D_VM_TVS,-0.300,3.650,bottom,180"
  `)
  addTvsBoardFrameAnnotations(circuit.firstChild as Board)
  await circuit.renderUntilSettled()
  const snapshot = await createBottomDiodeFabricationSnapshot({
    circuitJson: circuit.getCircuitJson(),
    csv,
    modelObj,
    partSource,
    testSource: await Bun.file(import.meta.path).text(),
  })
  await expect(snapshot).toMatchSvgSnapshot(import.meta.path, undefined, {
    diffThresholdPercent: 0,
  })
})
