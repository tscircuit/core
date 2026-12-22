import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// TPS54331DDA (HSOP-8 PowerPAD): the exposed pad is soldered over six thermal
// vias that carry heat to the bottom ground plane.
const Tps54331 = () => (
  <chip
    name="U1"
    manufacturerPartNumber="TPS54331DDA"
    pinLabels={{
      pin1: "BOOT",
      pin2: "VIN",
      pin3: "EN",
      pin4: "SS",
      pin5: "VSENSE",
      pin6: "COMP",
      pin7: "GND",
      pin8: "PH",
      pin9: "EP",
    }}
    connections={{ GND: "net.GND", EP: "net.GND", VIN: "net.VIN" }}
    footprint={
      <footprint>
        {[1, 2, 3, 4].map((pin) => (
          <smtpad
            portHints={[`pin${pin}`]}
            shape="rect"
            width="1.55mm"
            height="0.6mm"
            pcbX={-2.7}
            pcbY={1.905 - (pin - 1) * 1.27}
          />
        ))}
        {[5, 6, 7, 8].map((pin) => (
          <smtpad
            portHints={[`pin${pin}`]}
            shape="rect"
            width="1.55mm"
            height="0.6mm"
            pcbX={2.7}
            pcbY={-1.905 + (pin - 5) * 1.27}
          />
        ))}
        <smtpad
          portHints={["pin9"]}
          shape="rect"
          width="2.4mm"
          height="3.1mm"
          pcbX={0}
          pcbY={0}
        />
        {[-0.65, 0.65].flatMap((x) =>
          [-1, 0, 1].map((y) => (
            <via
              fromLayer="top"
              toLayer="bottom"
              holeDiameter="0.3mm"
              outerDiameter="0.6mm"
              pcbX={x}
              pcbY={y}
            />
          )),
        )}
      </footprint>
    }
  />
)

test.failing("buck converter thermal vias follow their chip through pcbFlex", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board
      width="36mm"
      height="14mm"
      isViaInPadAllowed
      routingDisabled
      schematicDisabled
    >
      <group name="BUCK" pcbFlex pcbGap="2mm">
        <Tps54331 />
        <capacitor
          name="C1"
          capacitance="10uF"
          footprint="1206"
          connections={{ pin1: "net.VIN", pin2: "net.GND" }}
        />
        <diode name="D1" footprint="smb" />
        <inductor name="L1" inductance="6.8uH" footprint="1210" />
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  const { db } = circuit
  const exposedPad = db.pcb_smtpad
    .list()
    .find((pad) => pad.port_hints?.includes("pin9"))!
  if (exposedPad.shape !== "rect") throw new Error("Expected a rect pad")

  const thermalVias = db.pcb_via.list()
  expect(thermalVias).toHaveLength(6)
  for (const via of thermalVias) {
    expect(Math.abs(via.x - exposedPad.x)).toBeCloseTo(0.65)
    expect(Math.abs(via.y - exposedPad.y)).toBeLessThan(1.001)
  }

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
