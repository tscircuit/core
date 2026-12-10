import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPack moves courtyardpill with packed chips and respects pill height gap", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="28mm" height="20mm" pcbPack pcbGap="0.5mm" routingDisabled>
      <pcbnotetext
        pcbX={0}
        pcbY={8}
        fontSize={0.85}
        text="pcbPack transforms CourtyardPill"
      />
      <chip
        name="U1"
        pinLabels={{ pin1: "A", pin2: "B" }}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={-1}
              pcbY={0}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={3}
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
      <chip
        name="U2"
        pinLabels={{ pin1: "A", pin2: "B" }}
        connections={{ pin1: ".U1 > .pin2" }}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={-1}
              pcbY={0}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={0.8}
              height={0.8}
              pcbX={3}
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
    </board>,
  )

  circuit.render()

  const components = circuit.db.pcb_component.list()
  const pills = circuit.db.pcb_courtyard_pill.list()

  expect(components).toHaveLength(2)
  expect(pills).toHaveLength(2)

  expect(pills[0]!.center.x).toBeCloseTo(components[0]!.center.x, 6)
  expect(pills[0]!.center.y).toBeCloseTo(components[0]!.center.y, 6)
  expect(pills[0]).toMatchObject({
    center: { x: 0, y: 0 },
    width: 8,
    height: 3,
    radius: 1.5,
  })

  expect(pills[1]!.center.x).toBeCloseTo(components[1]!.center.x, 6)
  expect(pills[1]!.center.y).toBeCloseTo(components[1]!.center.y, 6)
  expect(pills[1]).toMatchObject({
    center: { x: 4, y: -3.5 },
    width: 8,
    height: 3,
    radius: 1.5,
  })

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
