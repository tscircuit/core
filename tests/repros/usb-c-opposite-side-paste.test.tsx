import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bottom stencil only includes the bottom-mounted USB-C connector", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={30} height={14} routingDisabled>
      <chip name="J1" footprint="usbcmidmount" pcbX={-7} />
      <chip name="J2" footprint="usbcmidmount" pcbX={7} layer="bottom" />
      <pcbnotetext text="J1 (top)" pcbX={-7} pcbY={5} fontSize={0.6} />
      <pcbnotetext text="J2 (bottom)" pcbX={7} pcbY={5} fontSize={0.6} />
      <pcbnotetext text="Bottom stencil" pcbY={-5} fontSize={0.6} />
    </board>,
  )
  await circuit.renderUntilSettled()

  const bottomStencil = circuit
    .getCircuitJson()
    .filter(
      (element) =>
        element.type === "pcb_board" ||
        element.type === "pcb_note_text" ||
        (element.type === "pcb_solder_paste" && element.layer === "bottom"),
    )
  await expect(bottomStencil).toMatchPcbSnapshot(import.meta.path, {
    showSolderPaste: true,
  })
})
