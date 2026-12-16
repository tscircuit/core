import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { convertCircuitJsonToPickAndPlaceCsv } from "circuit-json-to-pnp-csv"
import { createBottomDiodeFabricationSnapshot } from "tests/fixtures/create-bottom-diode-fabrication-snapshot"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Synthetic supplier zero: pin 1/cathode on the left in the top-facing frame.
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

// Original model in footprint-local, right-handed mm, +Z above copper.
// Pin 1/cathode is on -X; the embedded URL avoids external CAD requests.
const syntheticDiodeObj = await Bun.file(
  new URL("./assets/synthetic-striped-diode.obj", import.meta.url),
).text()
const syntheticDiodeCadModel = {
  objUrl: `data:text/plain,${encodeURIComponent(syntheticDiodeObj)}`,
  modelBoardNormalDirection: "z+" as const,
  modelOriginPosition: { x: 0, y: 0, z: 0 },
}

const diodeProps = {
  pcbRotation: 180,
  // Model stripe is at local X = -1.3 mm, on the pin 1/cathode side.
  cadModel: syntheticDiodeCadModel,
  pinLabels: { pin1: ["cathode", "neg"], pin2: ["anode", "pos"] },
  connections: { pin1: "net.VM", pin2: "net.GND" },
  supplierPartNumbers: { jlcpcb: ["C_SYNTHETIC"] },
  footprint: (
    <footprint>
      <smtpad
        portHints={["pin1"]}
        pcbX={-2.16916}
        width={2.0463764}
        height={1.620012}
        shape="rect"
      />
      <smtpad
        portHints={["pin2"]}
        pcbX={2.16916}
        width={2.0463764}
        height={1.620012}
        shape="rect"
      />
      <silkscreentext text="1: VM" pcbX={-2.16916} pcbY={3} fontSize={0.8} />
      <silkscreentext text="2: GND" pcbX={2.16916} pcbY={3} fontSize={0.8} />
    </footprint>
  ),
}

test("diode fabrication CSV records the cathode landing on named pads", async () => {
  const { circuit } = getTestFixture({
    platform: {
      partsEngine: {
        findPart: () => ({ jlcpcb: ["C_SYNTHETIC"] }),
        fetchPartCircuitJson: () => supplierPads,
      },
    },
  })
  circuit.add(
    <board width={34} height={18} routingDisabled schematicDisabled>
      <chip name="D_TOP" layer="top" pcbX={-8} {...diodeProps} />
      <chip name="D_VM_TVS" layer="bottom" pcbX={8} {...diodeProps} />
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
    D_TOP,-8.000,0.000,top,180
    D_VM_TVS,8.000,0.000,bottom,180"
  `)
  const snapshot = await createBottomDiodeFabricationSnapshot({
    circuitJson,
    csv,
    testSource: await Bun.file(import.meta.path).text(),
  })
  await expect(snapshot).toMatchSvgSnapshot(import.meta.path, undefined, {
    diffThresholdPercent: 0,
  })
})
