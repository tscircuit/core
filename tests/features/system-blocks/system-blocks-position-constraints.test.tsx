import { expect, test } from "bun:test"
import { systemblock } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { assertSystemGeometry } from "./assert-system-geometry"

test("reserve fixed boxes before partially pinned and free siblings in any declaration order", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <systemblock.page name="positions" density="compact">
      <systemblock.component name="free" />
      <systemblock.component name="row" y="2cm" width={12} />
      <systemblock.component name="column" x={-18} height={14} />
      <systemblock.component
        name="fixed"
        x={-18}
        y={20}
        width={36}
        height={32}
      />
      <systemblock.connection from="fixed" to="free" />
      <systemblock.connection from="free" to="free" label="feedback" />
    </systemblock.page>,
  )
  circuit.render()
  assertSystemGeometry(circuit.getCircuitJson())
  const boxes = circuit.db.system_block_component.list()
  expect(boxes.find((b) => b.name === "fixed")).toMatchObject({
    center: { x: -18, y: 20 },
    width: 36,
    height: 32,
  })
  expect(boxes.find((b) => b.name === "row")).toMatchObject({
    center: { y: 20 },
    width: 12,
  })
  expect(boxes.find((b) => b.name === "column")).toMatchObject({
    center: { x: -18 },
    height: 14,
  })
  for (const [index, box] of boxes.entries()) {
    for (const other of boxes.slice(index + 1)) {
      expect(
        Math.abs(box.center.x - other.center.x) >=
          (box.width + other.width) / 2 ||
          Math.abs(box.center.y - other.center.y) >=
            (box.height + other.height) / 2,
      ).toBe(true)
    }
  }
})
