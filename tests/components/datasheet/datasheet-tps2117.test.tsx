import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"
import logo from "./fixtures/tscircuit-logo.svg" with { type: "text" }

test("TPS2117 datasheet with pinout, manual selection circuit and conduction loss", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document
      part="TPS2117"
      title="TPS2117 dual-input power multiplexer"
      revision="A"
      date="2026-12-20"
      logo={{
        src: `data:image/svg+xml,${encodeURIComponent(logo)}`,
        alt: "tscircuit",
      }}
      source={{
        code: "TI SLVSGZ5A",
        edition: "August 2023",
        url: "https://www.ti.com/lit/ds/symlink/tps2117.pdf",
      }}
    >
      <ds.columns>
        <ds.section title="Features">
          <ds.list
            items={[
              "1.6 V to 5.5 V on either input",
              "Up to 4 A of continuous load current",
              "20 mΩ typical on-resistance at 3.3 V",
              "Reverse current blocking and thermal shutdown",
            ]}
          />
          <ds.p>
            The TPS2117 routes either of two supplies to a single load. It can
            switch between a battery and an adapter automatically or under GPIO
            control.
          </ds.p>
        </ds.section>
        <ds.section title="Pin configuration">
          <ds.pinout
            caption="DRL package, 8-pin SOT (top view)"
            outline="small_outline"
            showTable={false}
            pins={[
              [1, "GND", "GND", "Ground"],
              [2, "VOUT", "O", "Load supply"],
              [3, "VIN1", "I", "First supply"],
              [4, "PR1", "I", "Channel select"],
              [5, "MODE", "I", "Operating mode"],
              [6, "VIN2", "I", "Second supply"],
              [7, "VOUT", "O", "Load supply"],
              [8, "ST", "O", "Open-drain status"],
            ]}
          />
        </ds.section>
      </ds.columns>
      <ds.section title="Input selection">
        <ds.p>
          For manual control, hold <strong>MODE</strong> high and drive{" "}
          <strong>PR1</strong> from a GPIO as shown in <ds.ref to="manual" />.
          Pull MODE low to select the higher supply or disconnect the load. See{" "}
          <ds.ref to="selection" /> for all four logic states.
        </ds.p>
        <ds.columns>
          <ds.schematic
            name="manual"
            caption="Manual selection with a status pull-up"
            alt="PR1 selects between VIN2 and VIN1."
          >
            <chip
              name="U1"
              schX={0}
              schY={0}
              manufacturerPartNumber="TPS2117"
              pinLabels={{
                pin1: "GND",
                pin2: "VOUT",
                pin3: "VIN1",
                pin4: "PR1",
                pin5: "MODE",
                pin6: "VIN2",
                pin7: "VOUT",
                pin8: "ST",
              }}
              schPinArrangement={{
                leftSide: [3, 6, 5, 4],
                rightSide: [2, 7, 8, 1],
              }}
              schPinStyle={{
                VIN2: { topMargin: 0.4, bottomMargin: 0.2 },
                PR1: { topMargin: 0.3 },
                ST: { topMargin: 0.25, bottomMargin: 0.2 },
              }}
            />
            <resistor
              name="R1"
              resistance="10k"
              schX={2.1}
              schY={0.5}
              schRotation="90deg"
            />
            <trace from="R1.pin2" to="net.VCC" />
            <trace from="R1.pin1" to="U1.ST" />
            <trace from="U1.VIN1" to="net.VIN1" />
            <trace from="U1.VIN2" to="net.VIN2" />
            <trace from="U1.MODE" to="net.BIAS" />
            <trace from="U1.GND" to="net.GND" />
            <trace from="U1.pin2" to="net.OUT" />
            <trace from="U1.pin7" to="net.OUT" />
            <ds.pinstate
              pin="U1.PR1"
              lowLabel="VIN2"
              highLabel="VIN1"
              color="#b22222"
            />
          </ds.schematic>
          <ds.table
            name="selection"
            caption="Supply selection by logic state"
            testConditions="Both supplies are within the operating range."
            columns={["MODE", "PR1", "Inputs", "VOUT", "ST"]}
            widths={[1, 0.8, 1.6, 1, 0.8]}
            rows={[
              ["High", "High", "Any", "VIN1", "High"],
              ["High", "Low", "Any", "VIN2", "Low"],
              ["Low", "High", "Any", "Hi-Z", "Low"],
              ["Low", "Low", "VIN1 > VIN2", "VIN1", "High"],
              ["Low", "Low", "VIN2 > VIN1", "VIN2", "Low"],
            ]}
            notes={[
              "ST requires a pull-up. It reads high when VIN1 supplies the load.",
            ]}
          />
        </ds.columns>
      </ds.section>
      <ds.section title="Conduction loss">
        <ds.columns>
          <ds.group>
            <ds.p>
              Use the switch resistance to estimate the power dissipated by the
              selected channel.
            </ds.p>
            <ds.equation
              latex="P_{\mathrm{loss}} = I_{\mathrm{out}}^2 R_{\mathrm{on}}"
              alt="Conduction loss equals the load current squared times the on-resistance."
            />
            <ds.table
              caption="Switch resistance"
              testConditions="Load current 200 mA, ambient temperature 25 °C"
              columns={["Input (V)", "Typ (mΩ)", "Max (mΩ)"]}
              rows={[
                [1.8, 20.5, 27],
                [3.3, 20, 26],
                [5, 18.5, 25],
              ]}
            />
          </ds.group>
          <ds.plot
            caption="Calculated loss at a fixed 20 mΩ"
            xAxis={{ label: "Load current (A)", domain: [0, 4] }}
            yAxis={{ label: "Power loss (mW)", domain: [0, 320] }}
            series={[
              {
                name: "20 mΩ",
                points: [
                  [0, 0],
                  [0.5, 5],
                  [1, 20],
                  [1.5, 45],
                  [2, 80],
                  [2.5, 125],
                  [3, 180],
                  [3.5, 245],
                  [4, 320],
                ],
              },
            ]}
          />
        </ds.columns>
        <ds.p tone="note">
          At 2 A, a 20 mΩ switch dissipates 80 mW. Doubling the current to 4 A
          raises that loss to 320 mW. The curve holds resistance constant and
          excludes self-heating.
        </ds.p>
      </ds.section>
    </ds.document>,
  )
  await circuit.renderUntilSettled()
  const rows = circuit.getCircuitJson()
  const figure = circuit.db.datasheet_block_schematic.list()[0]!
  const elements = circuit.db.datasheet_block_schematic_element
    .list({ parent_datasheet_block_id: figure.datasheet_block_schematic_id })
    .map((row) => row.element)
  const outputs = elements
    .filter((r) => r.type === "schematic_port")
    .filter((port) => port.display_pin_label === "VOUT")
  expect(outputs.map((port) => port.pin_number).sort()).toEqual([2, 7])
  expect(outputs.every((port) => port.is_connected)).toBe(true)
  // The snapshot rasterizer omits text inside nested SVGs.
  const stateLabels = elements
    .filter((r) => r.type === "schematic_text")
    .filter((r) => r.color === "#b22222")
  expect(stateLabels.map((label) => label.text)).toEqual(["VIN2", "VIN1"])
  expect(
    rows.some(
      (r) => r.type === "pcb_component" || r.type === "source_component",
    ),
  ).toBe(false)
  const svg = await circuit.getSvg({ view: "datasheet" })
  expect(svg).toContain("1 / 1</title>")
  // A missing wire covers much less than 1% of a full page.
  await expect(svg).toMatchSvgSnapshot(import.meta.path, undefined, {
    diffThresholdPercent: 0,
  })
})
