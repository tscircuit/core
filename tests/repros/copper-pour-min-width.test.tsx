import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("minimum copper width between two slots", async () => {
  const { circuit } = getTestFixture()
  const groundPour = {
    connectsTo: "net.GND",
    layer: "top",
    cutoutMargin: "0.05mm",
    boardEdgeMargin: "0.35mm",
    minWidth: "0.15mm",
  } as const

  circuit.add(
    <board width={6} height={4} routingDisabled>
      <hole name="NORTH" shape="rect" width={0.8} height={1.6} pcbY={0.91} />
      <hole name="SOUTH" shape="rect" width={0.8} height={1.6} pcbY={-0.91} />
      <copperpour {...groundPour} />
      <pcbnotetext text="0.12 mm gap" pcbX={-1.65} pcbY={0} fontSize={0.22} />
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_copper_pour.list()).toHaveLength(2)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, { layer: "top" })
})
