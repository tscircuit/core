import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbnoterect stays horizontal when its parent chip rotates 90 degrees", async () => {
  const { circuit } = getTestFixture({
    platform: { schematicDisabled: true },
  })

  const cases = [
    { name: "U1", x: -11, rotation: 0, usePath: false },
    { name: "U2", x: 0, rotation: 90, usePath: false },
    { name: "U3", x: 11, rotation: 90, usePath: true },
  ]

  circuit.add(
    <board width={36} height={13} routingDisabled>
      {cases.map(({ name, x, rotation, usePath }) => (
        <chip
          key={name}
          name={name}
          pcbX={x}
          pcbY={0}
          pcbRotation={rotation}
          pinLabels={{ pin1: "A", pin2: "B" }}
          footprint={
            <footprint>
              <smtpad
                pcbX={-2.5}
                pcbY={0}
                width={1.2}
                height={1.2}
                shape="rect"
                portHints={["pin1"]}
              />
              <smtpad
                pcbX={2.5}
                pcbY={0}
                width={1.2}
                height={1.2}
                shape="rect"
                portHints={["pin2"]}
              />
              {usePath ? (
                <pcbnotepath
                  route={[
                    { x: -4, y: -1.5 },
                    { x: 4, y: -1.5 },
                    { x: 4, y: 1.5 },
                    { x: -4, y: 1.5 },
                    { x: -4, y: -1.5 },
                  ]}
                  strokeWidth={0.15}
                  color="#00ffcc"
                />
              ) : (
                <pcbnoterect
                  width={8}
                  height={3}
                  strokeWidth={0.15}
                  color="#00ffcc"
                />
              )}
            </footprint>
          }
        />
      ))}
      <pcbnotetext
        text="0 deg: rectangle"
        pcbX={-11}
        pcbY={-5}
        fontSize={0.6}
      />
      <pcbnotetext text="90 deg: rectangle" pcbX={0} pcbY={-5} fontSize={0.6} />
      <pcbnotetext
        text="90 deg: path control"
        pcbX={11}
        pcbY={-5}
        fontSize={0.6}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const noteRects = circuit.db.pcb_note_rect.list()
  expect(noteRects).toHaveLength(2)
  const [u1NoteRect, u2NoteRect] = noteRects
  expect(u1NoteRect!.width).toBeCloseTo(8, 4)
  expect(u1NoteRect!.height).toBeCloseTo(3, 4)
  // U2 rotates 90°, so its pcbnoterect swaps width and height to match U3's path control.
  expect(u2NoteRect!.width).toBeCloseTo(3, 4)
  expect(u2NoteRect!.height).toBeCloseTo(8, 4)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 1200,
    height: 460,
    showPcbNotes: true,
  })
})
