import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Footprint-local points in mm, +X right, +Y top, before placement/reflection.
// Body metadata comes from package drawings, independently of native courts.
// TMC2209 rev1.09 pp83-84: 5.00 nominal plus a conservative 0.10 per edge.
// https://www.analog.com/media/en/technical-documentation/data-sheets/TMC2209_Datasheet_rev1.09.pdf
const driverBody = [
  { x: -2.6, y: -2.6 },
  { x: 2.6, y: -2.6 },
  { x: 2.6, y: 2.6 },
  { x: -2.6, y: 2.6 },
]
// WCH CH32X035 v2.2 section 4.5 and MagnTek MT6701 rev1.8 p35: 3.10 max.
// https://datasheet.lcsc.com/datasheet/pdf/2de8c5fa0d5ee2f0b9ab06a046df6bd7.pdf
// https://www.magntek.com.cn/upload/pdf/202407/MT6701_Rev.1.8.pdf
const qfnBody = [
  { x: -1.55, y: -1.55 },
  { x: 1.55, y: -1.55 },
  { x: 1.55, y: 1.55 },
  { x: -1.55, y: 1.55 },
]
// TI TMP102 DRL0006A 4223266/F: dimensioned molded body 1.30 x 1.70 max,
// excluding the drawing's separate mold-flash allowance.
// https://www.ti.com/lit/ds/symlink/tmp102.pdf
const temperatureBody = [
  { x: -0.65, y: -0.85 },
  { x: 0.65, y: -0.85 },
  { x: 0.65, y: 0.85 },
  { x: -0.65, y: 0.85 },
]
// ST USBLC6-2 DS4260 rev7 p12, Emax x Dmax (body, not lead span).
// https://www.st.com/resource/en/datasheet/usblc6-2.pdf
const esdBody = [
  { x: -0.875, y: -1.525 },
  { x: 0.875, y: -1.525 },
  { x: 0.875, y: 1.525 },
  { x: -0.875, y: 1.525 },
]
// HEERMICR HT75xx-1 v1.0 p11 SOT23-3, E1max x Dmax; not Holtek SOT89.
// https://jlc-prod-smt.oss-eu-central-1.aliyuncs.com/smtDataManualFile/8756404359351406592-C49374775.pdf
const regulatorBody = [
  { x: -0.75, y: -1.55 },
  { x: 0.75, y: -1.55 },
  { x: 0.75, y: 1.55 },
  { x: -0.75, y: 1.55 },
]

test("real chip body envelopes fit native package courtyards on both layers and at oblique angles", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={30} height={20} routingDisabled>
      <chip
        name="U_DRV"
        pcbX={-9}
        pcbY={3}
        pcbBodyOutline={driverBody}
        footprint="qfn28_w5mm_h5mm_p0.5mm_thermalpad"
      >
        <fabricationnotepath route={[...driverBody, driverBody[0]]} />
      </chip>
      <chip
        name="U_MCU"
        pcbY={3}
        pcbRotation={90}
        pcbBodyOutline={qfnBody}
        footprint="qfn20_thermalpad1.7mmx1.7mm_p0.4mm_h4mm_pw0.2mm_pl0.8mm"
      >
        <fabricationnotepath route={[...qfnBody, qfnBody[0]]} />
      </chip>
      <chip
        name="U_TEMP"
        pcbX={9}
        pcbY={3}
        pcbRotation={270}
        pcbBodyOutline={temperatureBody}
        footprint="sot563_pw0.3mm_pl0.6mm_pin1location(rightside,bottom)_nosilkscreen"
      >
        <fabricationnotepath route={[...temperatureBody, temperatureBody[0]]} />
      </chip>
      <chip
        name="U_ENC"
        pcbX={-9}
        pcbY={-3}
        layer="bottom"
        pcbRotation={33}
        pcbBodyOutline={qfnBody}
        footprint="qfn16_w3mm_h3mm_p0.5mm_thermalpad"
      >
        <fabricationnotepath route={[...qfnBody, qfnBody[0]]} />
      </chip>
      <chip
        name="U_USB_ESD"
        pcbY={-3}
        layer="bottom"
        pcbRotation={90}
        pcbBodyOutline={esdBody}
        footprint="sot23_6"
      >
        <fabricationnotepath route={[...esdBody, esdBody[0]]} />
      </chip>
      <chip
        name="U_3V3"
        pcbX={9}
        pcbY={-3}
        layer="bottom"
        pcbRotation={45}
        pcbBodyOutline={regulatorBody}
        footprint="sot23"
      >
        <fabricationnotepath route={[...regulatorBody, regulatorBody[0]]} />
      </chip>
      <pcbnotetext pcbY={8.5} text="Package bodies fit native courtyards" />
      <pcbnotetext pcbX={-9} pcbY={7} text="TMC2209 / QFN28" fontSize={0.5} />
      <pcbnotetext pcbY={7} text="CH32X035 / QFN20" fontSize={0.5} />
      <pcbnotetext pcbX={9} pcbY={7} text="TMP102 / SOT563" fontSize={0.5} />
      <pcbnotetext
        pcbX={-9}
        pcbY={-7}
        layer="bottom"
        text="MT6701 / QFN16 / 33 deg"
        fontSize={0.5}
      />
      <pcbnotetext
        pcbY={-7}
        layer="bottom"
        text="USBLC6 / SOT23-6"
        fontSize={0.5}
      />
      <pcbnotetext
        pcbX={9}
        pcbY={-7}
        layer="bottom"
        text="HT7533 / SOT23 / 45 deg"
        fontSize={0.5}
      />
      <pcbnotetext
        pcbY={-8.5}
        text="Gray body; magenta top / cyan bottom courtyard."
        fontSize={0.55}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const chips = circuit.db.pcb_component
    .list()
    .filter((chip) => chip.body_outline)
  expect(chips).toHaveLength(6)
  for (const chip of chips) {
    // Derive the expected placement from the emitted fabrication primitive,
    // rather than repeating the body implementation's transform formula.
    const bodyDrawing = circuit.db.pcb_fabrication_note_path.list({
      pcb_component_id: chip.pcb_component_id,
    })[0]
    expect(bodyDrawing.layer).toBe(chip.layer)
    for (const [corner, point] of chip.body_outline!.entries()) {
      expect(point.x).toBeCloseTo(bodyDrawing.route[corner].x, 8)
      expect(point.y).toBeCloseTo(bodyDrawing.route[corner].y, 8)
    }
  }
  expect(circuit.db.pcb_component_courtyard_size_warning.list()).toHaveLength(0)
  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace("-real-chips", "-real-chips-top"),
    { layer: "top", showCourtyards: true },
  )
  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace("-real-chips", "-real-chips-bottom"),
    { layer: "bottom", showCourtyards: true },
  )
})
