import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbGrid moves courtyardpill records alongside components and nested groups", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="32mm" height="18mm" routingDisabled>
      <pcbnotetext
        pcbX={0}
        pcbY={7}
        fontSize={0.85}
        text="pcbGrid transforms CourtyardPill"
      />
      <group pcbGrid pcbGridCols={2} pcbGridGap="6mm">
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
        <group name="G2">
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
    </board>,
  )

  circuit.render()

  const components = circuit.db.pcb_component.list()
  const pills = circuit.db.pcb_courtyard_pill.list()

  expect(components).toHaveLength(2)
  expect(pills).toHaveLength(2)

  expect(pills[0]!.center.x).toBeCloseTo(components[0]!.center.x + 1, 6)
  expect(pills[0]!.center.y).toBeCloseTo(components[0]!.center.y, 6)
  expect(pills[1]!.center.x).toBeCloseTo(components[1]!.center.x + 1, 6)
  expect(pills[1]!.center.y).toBeCloseTo(components[1]!.center.y, 6)

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
