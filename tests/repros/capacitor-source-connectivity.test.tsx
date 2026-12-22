import { expect, test } from "bun:test"
import { Fragment } from "react"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("SourceRender port selector reads as the capacitor count doubles", async () => {
  const { circuit } = getTestFixture()
  let inSourceRender = false
  circuit.on("board:renderPhaseStarted", ({ phase }) => {
    inSourceRender = phase === "SourceRender"
  })

  // Each bank has its own trace set. Count reads through the trace port ref API.
  const banks = [2, 4, 8].map((count, i) => ({
    names: Array.from({ length: count }, (_, j) => `C${j + 1}`),
    pcbY: 4 - i * 5,
    reads: 0,
  }))
  const pin = (bank: (typeof banks)[number], selector: string) => ({
    getPortSelector() {
      if (inSourceRender) bank.reads++
      return selector
    },
  })

  circuit.add(
    <board width={24} height={19} routingDisabled schematicDisabled>
      <pcbnotetext text="SourceRender (VCC to GND)" pcbY={8} fontSize={0.75} />
      {banks.map((bank) => (
        <subcircuit
          key={bank.pcbY}
          name={`Bank${bank.names.length}`}
          pcbY={bank.pcbY}
        >
          {bank.names.map((name, i) => (
            <Fragment key={name}>
              <capacitor
                name={name}
                capacitance="100nF"
                footprint="0402"
                pcbX={(i - (bank.names.length - 1) / 2) * 2.5}
              />
              <trace from={pin(bank, `${name}.pin1`)} to="net.VCC" />
              <trace from={pin(bank, `${name}.pin2`)} to="net.GND" />
            </Fragment>
          ))}
        </subcircuit>
      ))}
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.source_trace.list()).toHaveLength(28)
  for (const bank of banks) {
    circuit.db.pcb_note_text.insert({
      text: `${bank.names.length} capacitors | ${bank.reads} selector reads`,
      anchor_position: { x: 0, y: bank.pcbY + 2.1 },
      anchor_alignment: "center",
      layer: "top",
      font: "tscircuit2024",
      font_size: 0.6,
    })
  }
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showPcbNotes: true,
    shouldDrawRatsNest: false,
  })
})
