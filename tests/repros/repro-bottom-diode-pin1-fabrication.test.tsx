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
  const bottomCsvRotation = Number(csv.split("\r\n").at(-1)!.split(",").at(-1))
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
  expect(
    circuitJson.filter((element) => element.type.endsWith("_error")),
  ).toEqual([])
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
})
