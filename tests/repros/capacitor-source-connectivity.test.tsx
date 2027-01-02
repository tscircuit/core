import { expect, test } from "bun:test"
import { Fragment } from "react"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("SourceRender selector reads per capacitor as the bank grows", async () => {
  const { circuit } = getTestFixture()
  let inSourceRender = false
  circuit.on("board:renderPhaseStarted", ({ phase }) => {
    inSourceRender = phase === "SourceRender"
  })

  // Each bank has its own trace set. Count reads through the trace port ref API.
  const banks = [2, 4, 8].map((count, i) => ({
    names: Array.from({ length: count }, (_, j) => `C${j + 1}`),
    pcbY: 2.6 - i * 4,
    reads: 0,
  }))
  const pin = (bank: (typeof banks)[number], selector: string) => ({
    getPortSelector() {
      if (inSourceRender) bank.reads++
      return selector
    },
  })

  circuit.add(
    <board width={42} height={23} routingDisabled schematicDisabled>
      <pcbnoteline x1={-19.5} x2={19.5} y1={4.9} y2={4.9} color="#516476" />
      <pcbnoteline x1={-19.5} x2={19.5} y1={-7.4} y2={-7.4} color="#516476" />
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
                pcbX={-15.3 + i * 2.1}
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
  const note = (
    text: string,
    x: number,
    y: number,
    size: number,
    color = "#f0f6fc",
  ) =>
    circuit.db.pcb_note_text.insert({
      text,
      anchor_position: { x, y },
      anchor_alignment: "center",
      layer: "top",
      font: "tscircuit2024",
      font_size: size,
      color,
    })

  note(
    "SourceRender   |   Does each capacitor rescan every trace?",
    0,
    9.7,
    1.1,
  )
  note(
    "Each capacitor adds two traces. Selector reads per capacitor should stay constant.",
    0,
    7.9,
    0.78,
  )
  note("Count", -18.1, 5.9, 0.75)
  note("Capacitors from VCC to GND", -8, 5.9, 0.75)
  note("Total selector reads", 4.6, 5.9, 0.75)
  note("Reads per capacitor", 14.7, 5.9, 0.75, "#62d9ff")
  for (const { names, reads, pcbY } of banks) {
    note(String(names.length), -18.1, pcbY, 1)
    note(String(reads), 4.6, pcbY, 1)
    note(String(reads / names.length), 14.7, pcbY, 1.2, "#62d9ff")
  }

  const [small, , large] = banks
  const capacitorGrowth = large.names.length / small.names.length
  const readGrowth = large.reads / small.reads
  note(
    `${capacitorGrowth}× as many capacitors   |   Expected ${capacitorGrowth}× the reads   |   Measured ${Number(readGrowth.toFixed(1))}×`,
    0,
    -9.4,
    0.9,
    "#ffc86c",
  )
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 1100,
    height: 620,
    showPcbNotes: true,
    shouldDrawRatsNest: false,
  })
})
