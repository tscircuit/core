import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("oval and rect holes rotate 90 degrees like pill holes", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={30} height={18} routingDisabled>
      <pcbnotetext
        text="90 DEG - ALL HOLES SHOULD BE VERTICAL"
        pcbY={6}
        fontSize={0.65}
      />
      <hole shape="oval" width={6} height={2} pcbX={-9} pcbRotation={90} />
      <hole shape="rect" width={6} height={2} pcbRotation={90} />
      <hole shape="pill" width={6} height={2} pcbX={9} pcbRotation={90} />
      <pcbnotetext text="OVAL" pcbX={-9} pcbY={-6} />
      <pcbnotetext text="RECT" pcbY={-6} />
      <pcbnotetext text="PILL" pcbX={9} pcbY={-6} />
    </board>,
  )

  await circuit.renderUntilSettled()
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
