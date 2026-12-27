import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("PCB notes follow the footprint flip, including notes on the opposite face", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={18} height={12} routingDisabled>
      <chip
        name="U1"
        layer="bottom"
        footprint={
          <footprint>
            <pcbnotetext text="BACK" pcbY={3} />
            <pcbnoterect layer="top" width={6} height={1.6} pcbY={3} />
            <pcbnoteline x1={-3} x2={3} y1={1} y2={1} />
            <pcbnotepath
              route={[
                { x: -3, y: 0 },
                { x: 0, y: -1 },
                { x: 3, y: 0 },
              ]}
            />
            <pcbnotedimension
              from={{ x: -3, y: -2 }}
              to={{ x: 3, y: -2 }}
              arrowSize={0.45}
              fontSize={0.7}
            />
            <pcbnotetext text="FRONT" layer="bottom" pcbX={6} />
          </footprint>
        }
      />
      <chip
        name="U2"
        layer="bottom"
        pcbX={6}
        footprint={
          <footprint originalLayer="bottom">
            <pcbnotetext text="U2" layer="bottom" />
          </footprint>
        }
      />
    </board>,
  )
  circuit.render()
  const { db } = circuit
  expect(
    db.pcb_note_text.list().map(({ text, layer }) => [text, layer]),
  ).toEqual([
    ["BACK", "bottom"],
    ["FRONT", "top"],
    ["U2", "bottom"],
  ])
  expect(db.pcb_note_rect.list()[0]?.layer).toBe("bottom")
  expect(db.pcb_note_line.list()[0]?.layer).toBe("bottom")
  expect(db.pcb_note_path.list()[0]?.layer).toBe("bottom")
  expect(db.pcb_note_dimension.list()[0]?.layer).toBe("bottom")
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    layer: "bottom",
  })
})
