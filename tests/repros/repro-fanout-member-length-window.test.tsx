import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a member length window does not allocate its fanout twice", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={16} layers={4} schematicDisabled>
      <fanout name="F1" pcbX={-5} padding={1}>
        <chip name="U1" footprint="bga16_grid4x4_p1mm" />
      </fanout>
      <fanout name="F2" pcbX={5} padding={1}>
        <chip name="U2" footprint="bga16_grid4x4_p1mm" />
      </fanout>
      <trace name="D0" from="U1.pin6" to="U2.pin6" />
      <trace name="D1" from="U1.pin7" to="U2.pin7" />
      <bus name="DATA" connections={["D0", "D1"]} />
      <bus name="D0_WINDOW" connections={["D0"]} minLength={8} maxLength={14} />
      <pcbnotetext
        text="DATA fanout + D0 length window: allocate each signal once"
        pcbY={5}
        fontSize={0.4}
      />
    </board>,
  )
  await expect(circuit.renderUntilSettled()).rejects.toThrow(
    "belongs to multiple buses",
  )
  await expect(circuit.db.toArray()).toMatchPcbSnapshot(import.meta.path, {
    backgroundColor: "white",
    showPcbGroups: true,
  })
})
