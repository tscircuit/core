import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { convertCircuitJsonToPickAndPlaceCsv } from "circuit-json-to-pnp-csv"
import type { Board } from "lib/components/normal-components/Board/Board"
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
      <pcbnotetext
        text="Board coordinates: +X right, +Y up (mm)"
        pcbY={7}
        fontSize={0.65}
      />
      <pcbnotetext
        text="Pin 1 / cathode = VM; pin 2 / anode = GND"
        pcbY={5.7}
        fontSize={0.6}
      />
      {[
        { name: "D_TOP", layer: "top" as const, pcbX: -8 },
        { name: "D_VM_TVS", layer: "bottom" as const, pcbX: 8 },
      ].map((placement) => (
        <chip
          key={placement.name}
          {...placement}
          pcbRotation={180}
          cadModel={syntheticDiodeCadModel}
          pinLabels={{ pin1: ["cathode", "neg"], pin2: ["anode", "pos"] }}
          connections={{ pin1: "net.VM", pin2: "net.GND" }}
          supplierPartNumbers={{ jlcpcb: ["C_SYNTHETIC"] }}
          footprint={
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
              <silkscreentext
                text="1: VM"
                pcbX={-2.16916}
                pcbY={3}
                fontSize={0.6}
              />
              <silkscreentext
                text="2: GND"
                pcbX={2.16916}
                pcbY={3}
                fontSize={0.6}
              />
              <silkscreenpath
                route={[
                  { x: -0.9, y: -1.3 },
                  { x: -0.9, y: 1.3 },
                ]}
              />
            </footprint>
          }
        />
      ))}
      <pcbnotetext
        text="TOP / authored 180 deg"
        pcbX={-8}
        pcbY={3.8}
        fontSize={0.6}
      />
      <pcbnotetext
        text="BOTTOM / authored 180 deg"
        pcbX={8}
        pcbY={3.8}
        fontSize={0.6}
      />
      <pcbnotetext
        text="Expected stripe: pin 1 / VM (silkscreen line)"
        pcbY={-7}
        fontSize={0.6}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const board = circuit.firstChild as Board
  const circuitJson = circuit.getCircuitJson()
  const csv = convertCircuitJsonToPickAndPlaceCsv(circuitJson, {
    supplier: "jlcpcb",
    requireSupplierRotation: true,
  })
  expect(
    circuitJson.filter((element) => element.type.endsWith("_error")),
  ).toEqual([])
  for (const pcbComponent of circuit.db.pcb_component.list()) {
    const source = circuit.db.source_component.get(
      pcbComponent.source_component_id,
    )!
    const csvRow = csv
      .split("\r\n")
      .find((row) => row.startsWith(`${source.name},`))!
    board.add(
      <pcbnotetext
        text={`${source.name}: local ${pcbComponent.pin1_location}`}
        pcbX={pcbComponent.center.x}
        pcbY={-3.8}
        fontSize={0.46}
      />,
    )
    board.add(
      <pcbnotetext
        text={`CSV ${csvRow.split(",").at(-1)} deg; expected 180 deg`}
        pcbX={pcbComponent.center.x}
        pcbY={-5}
        fontSize={0.55}
      />,
    )
    for (const pcbPort of circuit.db.pcb_port.list({
      pcb_component_id: pcbComponent.pcb_component_id,
    })) {
      const sourcePort = circuit.db.source_port.get(pcbPort.source_port_id!)!
      board.add(
        <pcbnotetext
          text={`${sourcePort.pin_number}: ${sourcePort.name}`}
          pcbX={pcbPort.x}
          pcbY={pcbPort.y - 2}
          fontSize={0.5}
        />,
      )
    }
  }
  // At 0/180 degrees, both supplier angle directions give this same landing.
  // Supplier zero has pin 1 on the left; the bottom-side X reflection puts
  // that stripe on the right-hand pad. At 180 it reaches the left-hand pad.
  const bottomDiode = circuit.db.pcb_component.getWhere({ layer: "bottom" })!
  const bottomCsvRow = csv
    .split("\r\n")
    .find((row) => row.startsWith("D_VM_TVS,"))!
  const bottomCsvRotation = Number(bottomCsvRow.split(",").at(-1))
  const stripePinNumber = new Map([
    [0, 2],
    [180, 1],
  ]).get(bottomCsvRotation)
  const stripeSourcePort = circuit.db.source_port
    .list({
      source_component_id: bottomDiode.source_component_id,
    })
    .find((port) => port.pin_number === stripePinNumber)!
  const stripePcbPort = circuit.db.pcb_port.getWhere({
    source_port_id: stripeSourcePort.source_port_id,
  })!
  board.add(
    <pcbnoterect
      pcbX={stripePcbPort.x}
      pcbY={stripePcbPort.y}
      width={2.6}
      height={2.2}
      color="#ff6666"
      strokeWidth={0.08}
    />,
  )
  board.add(
    <pcbnotetext
      text={`CSV stripe -> pin ${stripePinNumber}`}
      pcbX={8}
      pcbY={2}
      color="#ff6666"
      fontSize={0.55}
    />,
  )
  expect(csv).toMatchInlineSnapshot(`
    "Designator,Mid X,Mid Y,Layer,Rotation
    D_TOP,-8.000,0.000,top,180
    D_VM_TVS,8.000,0.000,bottom,180"
  `)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 1400,
    height: 760,
    showPinNumbers: true,
    showCourtyards: false,
  })
  // Preview the exported assembly pose, keeping the Core CAD pose as input.
  // At 0/180 degrees supplier clockwise/counterclockwise conventions agree.
  const assemblyPreview = structuredClone(circuit.getCircuitJson())
  for (const cadComponent of assemblyPreview) {
    if (cadComponent.type !== "cad_component") continue
    const source = circuit.db.source_component.get(
      cadComponent.source_component_id!,
    )!
    const csvRow = csv
      .split("\r\n")
      .find((row) => row.startsWith(`${source.name},`))!
    cadComponent.rotation!.z = Number(csvRow.split(",").at(-1))
  }
  await expect(assemblyPreview).toMatch3dSnapshot(import.meta.path, {
    camPos: [-8, -19, -6],
    poppygl: {
      width: 1400,
      height: 800,
      lookAt: [-8, -0.8, -0.5],
      up: "z-",
      fov: 30,
      grid: false,
    },
    snapshotSuffix: "csv-assembly",
  })
})
