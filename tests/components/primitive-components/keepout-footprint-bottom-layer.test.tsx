import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const AntennaFootprint = () => (
  <footprint>
    <smtpad portHints={["1"]} shape="rect" width={1} height={1} pcbX={-3} />
    <keepout shape="rect" width={4} height={3} pcbX={1} />
    <keepout shape="circle" radius={1} pcbX={5} layers={["top", "inner1"]} />
  </footprint>
)

test("footprint keepouts move to the other side with a bottom-layer component", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm" layers={4} routingDisabled>
      <chip name="U1" pcbY={4} footprint={<AntennaFootprint />} />
      <chip
        name="U2"
        layer="bottom"
        pcbY={-4}
        footprint={<AntennaFootprint />}
      />
      <pcbnotetext text="U1 (top): keepouts on top" pcbY={8} fontSize={0.8} />
      <pcbnotetext
        text="U2 (bottom): keepouts on bottom, mirrored"
        pcbY={-8}
        fontSize={0.8}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_keepout.list().map((k) => k.layers)).toEqual([
    ["top"],
    ["top", "inner1"],
    ["bottom"],
    ["bottom", "inner1"],
  ])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
