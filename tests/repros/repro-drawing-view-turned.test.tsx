import { expect, test } from "bun:test"
import { assembly } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("repro: a top view shows the board the same way with and without a part label", async () => {
  const { circuit } = getTestFixture()

  // The same board twice, seen from above. Only the second view has a label.
  circuit.add(
    <assembly.device>
      <board name="B1" width="30mm" height="20mm" routingDisabled>
        <hole name="H1" diameter="4mm" pcbX={10} pcbY={5} />
      </board>
      <assembly.drawing.page width={200} height={90}>
        <assembly.drawing.note
          text="H1 is at pcbX=10, pcbY=5. Expected: at the top right in both views"
          paperX={-40}
          paperY={38}
        />
        <assembly.drawing.partview
          partRef=".B1"
          displayName="TOP VIEW"
          direction="z+"
          width={70}
          height={60}
          centerX={-45}
          centerY={-2}
        >
          <assembly.drawing.dimension fromRef=".B1" toRef=".H1" axis="x" />
        </assembly.drawing.partview>
        <assembly.drawing.partview
          partRef=".B1"
          displayName="TOP VIEW, WITH A PART LABEL"
          direction="z+"
          width={70}
          height={60}
          centerX={45}
          centerY={-2}
        >
          <assembly.drawing.dimension fromRef=".B1" toRef=".H1" axis="x" />
          <assembly.drawing.partlabel
            text="H1"
            boardRefs={[".B1"]}
            anchor={{ x: 10, y: 5, z: 0 }}
            xOffsetFromViewCenter={8}
            yOffsetFromViewCenter={-5}
          />
        </assembly.drawing.partview>
      </assembly.drawing.page>
    </assembly.device>,
  )

  await circuit.renderUntilSettled()

  await expect(circuit).toMatchDrawingSnapshot(import.meta.path)
})
