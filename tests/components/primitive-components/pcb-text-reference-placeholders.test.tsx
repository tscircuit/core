import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("PCB text and bounds follow each instance of a shared footprint", async () => {
  const { circuit } = getTestFixture()
  const footprint = (
    <footprint>
      <smtpad shape="rect" pcbX={-2} width={0.8} height={1} portHints={["1"]} />
      <smtpad shape="rect" pcbX={2} width={0.8} height={1} portHints={["2"]} />
      <fabricationnotetext text="{REF}" pcbY={1.5} fontSize={0.8} />
      <coppertext text="{REFERENCE}" fontSize={0.6} />
      <pcbnotetext text="{NAME}" pcbY={-1.5} fontSize={0.8} />
      <fabricationnotetext
        text={"${REFERENCE} / {REF}"}
        pcbY={2.5}
        fontSize={0.3}
      />
    </footprint>
  )

  circuit.add(
    <board width="16mm" height="10mm">
      <chip name="U1" pcbX={-4} footprint={footprint} />
      <chip name="U123" pcbX={4} footprint={footprint} />
      <fabricationnotetext text="REV A" pcbY={3.5} fontSize={0.8} />
    </board>,
  )
  circuit.render()

  expect(
    circuit.db.pcb_fabrication_note_text.list().map((note) => note.text),
  ).toEqual(["U1", "${REFERENCE} / U1", "U123", "${REFERENCE} / U123", "REV A"])
  expect(circuit.db.pcb_copper_text.list().map((label) => label.text)).toEqual([
    "U1",
    "U123",
  ])
  expect(circuit.db.pcb_note_text.list().map((note) => note.text)).toEqual([
    "U1",
    "U123",
  ])

  for (const selector of ["fabricationnotetext", "coppertext", "pcbnotetext"]) {
    const short = circuit.selectOne(`.U1 ${selector}`)!
    const long = circuit.selectOne(`.U123 ${selector}`)!
    expect(long.getPcbSize().width).toBeGreaterThan(short.getPcbSize().width)
  }
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
