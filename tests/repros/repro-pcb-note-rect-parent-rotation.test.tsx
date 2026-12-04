import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbnoterect rotates with its parent chip at 90 degrees", async () => {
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

  const pcbNoteRects = circuit.db.pcb_note_rect.list()
  const pcbNotePaths = circuit.db.pcb_note_path.list()
  expect(pcbNoteRects).toHaveLength(2)
  expect(pcbNotePaths).toHaveLength(1)

  const u1Rect = pcbNoteRects.find((r) => Math.abs(r.center.x - -11) < 0.01)!
  const u2Rect = pcbNoteRects.find((r) => Math.abs(r.center.x - 0) < 0.01)!
  const u3Path = pcbNotePaths[0]!
  const u3Xs = u3Path.route.map((p) => p.x)
  const u3Ys = u3Path.route.map((p) => p.y)

  expect({ width: u1Rect.width, height: u1Rect.height }).toEqual({
    width: 8,
    height: 3,
  })
  expect(u2Rect.width).toBeCloseTo(Math.max(...u3Xs) - Math.min(...u3Xs), 6)
  expect(u2Rect.height).toBeCloseTo(Math.max(...u3Ys) - Math.min(...u3Ys), 6)

  // U2's note rectangle now rotates 90 degrees to match U3's path control.
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 1200,
    height: 460,
    showPcbNotes: true,
  })
})
