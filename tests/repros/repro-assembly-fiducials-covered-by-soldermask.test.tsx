import { expect, test } from "bun:test"
import {
  convertCircuitJsonToGerberCommands,
  stringifyGerberCommandLayers,
} from "circuit-json-to-gerber"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const getFlashCenters = (gerber: string) =>
  [...gerber.matchAll(/X(-?\d+)Y(-?\d+)D03\*/g)].map(
    ([, x, y]) => `${Number(x) / 1e6},${Number(y) / 1e6}`,
  )

// The pick-and-place camera aligns to the three fiducials, so they need to be
// bare copper. The PCB and 3D previews draw them exposed, but F_Mask has no
// opening for them, so the fabricated board has solder mask over all three.
test("assembly fiducials are fabricated under solder mask", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="26mm" height="20mm">
      <fiducial
        name="FID1"
        padDiameter="1mm"
        soldermaskPullback="0.5mm"
        pcbX={-11}
        pcbY={8}
      />
      <fiducial
        name="FID2"
        padDiameter="1mm"
        soldermaskPullback="0.5mm"
        pcbX={11}
        pcbY={8}
      />
      <fiducial
        name="FID3"
        padDiameter="1mm"
        soldermaskPullback="0.5mm"
        pcbX={-11}
        pcbY={-8}
      />
      <chip
        name="U1"
        footprint="qfn16_w3_h3_p0.5_thermalpad"
        pinLabels={{ pin1: "SDA", pin2: "SCL", pin5: "VDD", pin13: "GND" }}
        connections={{
          SDA: "net.SDA",
          SCL: "net.SCL",
          VDD: "net.VDD",
          GND: "net.GND",
        }}
      />
      <resistor
        name="R1"
        resistance="4.7k"
        footprint="0402"
        pcbX={-5}
        pcbY={3}
        connections={{ pin1: "net.VDD", pin2: "net.SDA" }}
      />
      <resistor
        name="R2"
        resistance="4.7k"
        footprint="0402"
        pcbX={-5}
        pcbY={-1}
        connections={{ pin1: "net.VDD", pin2: "net.SCL" }}
      />
      <capacitor
        name="C1"
        capacitance="100nF"
        footprint="0402"
        pcbX={3}
        pcbY={-4}
        connections={{ pin1: "net.VDD", pin2: "net.GND" }}
      />
      <pinheader
        name="J1"
        pinCount={4}
        footprint="pinrow4"
        pcbX={9}
        pcbY={-1}
        pcbRotation={90}
        pinLabels={["VDD", "GND", "SDA", "SCL"]}
        connections={{
          VDD: "net.VDD",
          GND: "net.GND",
          SDA: "net.SDA",
          SCL: "net.SCL",
        }}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const gerbers = stringifyGerberCommandLayers(
    convertCircuitJsonToGerberCommands(circuit.getCircuitJson()),
  )
  const copperFlashes = getFlashCenters(gerbers.F_Cu)
  const maskFlashes = getFlashCenters(gerbers.F_Mask)
  const fiducialCenters = ["-11,8", "11,8", "-11,-8"]

  expect(copperFlashes).toEqual(expect.arrayContaining(fiducialCenters))
  // R1 pads are opened in F_Mask, the fiducials are not
  const r1 = circuit.db.source_component.getWhere({ name: "R1" })!
  const r1Pads = circuit.db.pcb_smtpad
    .list()
    .filter(
      (pad) =>
        circuit.db.pcb_component.get(pad.pcb_component_id!)
          ?.source_component_id === r1.source_component_id,
    )
    .map((pad) => ("x" in pad ? `${pad.x},${pad.y}` : ""))
  expect(r1Pads).toHaveLength(2)
  expect(maskFlashes).toEqual(expect.arrayContaining(r1Pads))
  expect(maskFlashes.filter((c) => fiducialCenters.includes(c))).toEqual([])

  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showSolderMask: true,
  })
  await expect(circuit).toMatch3dSnapshot(import.meta.path, {
    cameraPreset: "top_down_orthographic",
  })
}, 60_000)
