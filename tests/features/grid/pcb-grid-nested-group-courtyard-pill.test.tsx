import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbGrid moves courtyardpill inside two-level nested groups", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="34mm" height="18mm" routingDisabled>
      <pcbnotetext
        pcbX={0}
        pcbY={7}
        fontSize={0.85}
        text="pcbGrid nested G2 > G2a > U2 CourtyardPill"
      />
      <group pcbGrid pcbGridCols={2} pcbGridGap="6mm">
        <group name="G1">
          <chip
            name="U1"
            footprint={
              <footprint>
                <smtpad
                  shape="rect"
                  width={1}
                  height={1}
                  pcbX={-2}
                  pcbY={0}
                  portHints={["pin1"]}
                />
                <smtpad
                  shape="rect"
                  width={1}
                  height={1}
                  pcbX={2}
                  pcbY={0}
                  portHints={["pin2"]}
                />
                <courtyardpill
                  pcbX={1}
                  pcbY={0}
                  width={8}
                  height={3}
                  radius={1.5}
                />
              </footprint>
            }
          />
        </group>

        <group name="G2">
          <group name="G2a">
            <chip
              name="U2"
              footprint={
                <footprint>
                  <smtpad
                    shape="rect"
                    width={1}
                    height={1}
                    pcbX={-2}
                    pcbY={0}
                    portHints={["pin1"]}
                  />
                  <smtpad
                    shape="rect"
                    width={1}
                    height={1}
                    pcbX={2}
                    pcbY={0}
                    portHints={["pin2"]}
                  />
                  <courtyardpill
                    pcbX={1}
                    pcbY={0}
                    width={8}
                    height={3}
                    radius={1.5}
                  />
                </footprint>
              }
            />
          </group>
        </group>
      </group>
    </board>,
  )

  circuit.render()

  const components = circuit.db.pcb_component.list()
  const pills = circuit.db.pcb_courtyard_pill.list()

  expect(components).toHaveLength(2)
  expect(pills).toHaveLength(2)

  // Grid places G1 and G2 symmetrically at x = -5.5 and x = +5.5 (width 5 + gap 6 -> pitch 11);
  // each pill has local pcbX = 1, so centers land at (-4.5, 0) and (+6.5, 0).
  expect(components[0]!.center).toEqual({ x: -5.5, y: 0 })
  expect(components[1]!.center).toEqual({ x: 5.5, y: 0 })
  expect(pills[0]).toMatchObject({
    center: { x: -4.5, y: 0 },
    width: 8,
    height: 3,
    radius: 1.5,
  })
  expect(pills[1]).toMatchObject({
    center: { x: 6.5, y: 0 },
    width: 8,
    height: 3,
    radius: 1.5,
  })

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
