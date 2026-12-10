import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcb_courtyard_pill renders documented footprint pill on top and bottom layers", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="22mm">
      <pcbnotetext
        pcbX={0}
        pcbY={9}
        fontSize={1}
        text="CourtyardPill top/bottom/board"
      />
      <chip
        name="U1"
        pcbX={-7}
        pcbY={3}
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
      <pcbnotetext
        pcbX={-6}
        pcbY={6}
        fontSize={0.8}
        text="U1 top 8x3 @ (-6,3)"
      />

      <chip
        name="U2"
        pcbX={7}
        pcbY={3}
        layer="bottom"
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
      <pcbnotetext
        pcbX={6}
        pcbY={6}
        fontSize={0.8}
        text="U2 bottom 8x3 @ (6,3)"
      />

      <courtyardpill pcbX={0} pcbY={-5} width="6mm" height="2mm" radius="1mm" />
      <pcbnotetext
        pcbX={0}
        pcbY={-7.5}
        fontSize={0.8}
        text="Board pill 6x2 @ (0,-5)"
      />
    </board>,
  )

  circuit.render()

  const pcbComponents = circuit.db.pcb_component.list()
  const pcbCourtyardPills = circuit.db.pcb_courtyard_pill.list()

  expect(pcbCourtyardPills).toHaveLength(3)
  expect(pcbCourtyardPills[0]).toMatchObject({
    type: "pcb_courtyard_pill",
    pcb_component_id: pcbComponents[0]!.pcb_component_id,
    center: { x: -6, y: 3 },
    width: 8,
    height: 3,
    radius: 1.5,
    layer: "top",
  })
  expect(pcbCourtyardPills[1]).toMatchObject({
    type: "pcb_courtyard_pill",
    pcb_component_id: pcbComponents[1]!.pcb_component_id,
    center: { x: 6, y: 3 },
    width: 8,
    height: 3,
    radius: 1.5,
    layer: "bottom",
  })
  expect(pcbCourtyardPills[2]).toMatchObject({
    type: "pcb_courtyard_pill",
    center: { x: 0, y: -5 },
    width: 6,
    height: 2,
    radius: 1,
    layer: "top",
  })

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
