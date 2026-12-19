import { expect, test } from "bun:test"
import { cju } from "@tscircuit/circuit-json-util"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("autorouted trace keeps the board edge clearance from a slot cutout", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={24} height={14} minBoardEdgeClearance="0.2mm">
      <resistor
        name="R1"
        resistance={100}
        footprint="0402"
        pcbX={-8}
        pcbY={0}
        pcbRotation={90}
      />
      <resistor
        name="R2"
        resistance={100}
        footprint="0402"
        pcbX={8}
        pcbY={0}
        pcbRotation={90}
      />
      <trace from=".R1 > .pin1" to=".R2 > .pin1" />
      <cutout shape="rect" width="10mm" height="1mm" pcbX={0} pcbY={0} />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    shouldDrawErrors: true,
  })

  const cutoutErrors = cju(circuit.getCircuitJson())
    .pcb_placement_error.list()
    .filter((error) => error.message.includes("cutout"))

  expect(cutoutErrors).toHaveLength(1)
})
