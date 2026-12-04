import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const body = [
  { x: 1, y: 0.2 },
  { x: 2, y: 0.2 },
  { x: 2, y: 1.2 },
  { x: 1, y: 1.2 },
]
const footprint = (
  <footprint>
    <smtpad portHints={["1"]} pcbX={1} pcbY={0.2} radius={0.1} shape="circle" />
    <smtpad portHints={["2"]} pcbX={2} pcbY={1.2} radius={0.1} shape="circle" />
    <courtyardoutline outline={body} />
    <silkscreenpath route={[...body, body[0]]} />
  </footprint>
)

test("body outlines follow emitted pads and outlines on both sides at every quarter turn", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={16} routingDisabled>
      <chip
        name="T0"
        pcbX={-8}
        pcbY={4}
        pcbBodyOutline={body}
        footprint={footprint}
      />
      <chip
        name="T90"
        pcbX={-3}
        pcbY={4}
        pcbRotation={90}
        pcbBodyOutline={body}
        footprint={footprint}
      />
      <chip
        name="T180"
        pcbX={3}
        pcbY={4}
        pcbRotation={180}
        pcbBodyOutline={body}
        footprint={footprint}
      />
      <chip
        name="T270"
        pcbX={8}
        pcbY={4}
        pcbRotation={270}
        pcbBodyOutline={body}
        footprint={footprint}
      />
      <chip
        name="B0"
        pcbX={-8}
        pcbY={-4}
        layer="bottom"
        pcbBodyOutline={body}
        footprint={footprint}
      />
      <chip
        name="B90"
        pcbX={-3}
        pcbY={-4}
        layer="bottom"
        pcbRotation={90}
        pcbBodyOutline={body}
        footprint={footprint}
      />
      <chip
        name="B180"
        pcbX={3}
        pcbY={-4}
        layer="bottom"
        pcbRotation={180}
        pcbBodyOutline={body}
        footprint={footprint}
      />
      <chip
        name="B270"
        pcbX={8}
        pcbY={-4}
        layer="bottom"
        pcbRotation={270}
        pcbBodyOutline={body}
        footprint={footprint}
      />
      <chip
        name="FB_TOP"
        pcbX={-4}
        layer="top"
        pcbRotation={90}
        pcbBodyOutline={body}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              layer="bottom"
              portHints={["1"]}
              pcbX={1}
              pcbY={0.2}
              radius={0.1}
              shape="circle"
            />
            <smtpad
              layer="bottom"
              portHints={["2"]}
              pcbX={2}
              pcbY={1.2}
              radius={0.1}
              shape="circle"
            />
            <courtyardoutline layer="bottom" outline={body} />
            <silkscreenpath layer="bottom" route={[...body, body[0]]} />
          </footprint>
        }
      />
      <chip
        name="FB_BOTTOM"
        pcbX={4}
        layer="bottom"
        pcbRotation={270}
        pcbBodyOutline={body}
        footprint={
          <footprint originalLayer="bottom">
            <smtpad
              layer="bottom"
              portHints={["1"]}
              pcbX={1}
              pcbY={0.2}
              radius={0.1}
              shape="circle"
            />
            <smtpad
              layer="bottom"
              portHints={["2"]}
              pcbX={2}
              pcbY={1.2}
              radius={0.1}
              shape="circle"
            />
            <courtyardoutline layer="bottom" outline={body} />
            <silkscreenpath layer="bottom" route={[...body, body[0]]} />
          </footprint>
        }
      />
      <pcbnotetext pcbX={-8} pcbY={6.5} text="0 deg" fontSize={0.5} />
      <pcbnotetext pcbX={-3} pcbY={6.5} text="90 deg" fontSize={0.5} />
      <pcbnotetext pcbX={3} pcbY={6.5} text="180 deg" fontSize={0.5} />
      <pcbnotetext pcbX={8} pcbY={6.5} text="270 deg" fontSize={0.5} />
      <pcbnotetext pcbX={-10} pcbY={3} text="top" fontSize={0.5} />
      <pcbnotetext pcbX={-10} pcbY={-6} text="bottom" fontSize={0.5} />
      <pcbnotetext
        pcbY={7}
        text="Body corner tracks pin 1; middle footprints start on bottom"
        fontSize={0.5}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const bodyComponents = circuit.db.pcb_component
    .list()
    .filter((component) => component.body_outline)
  expect(bodyComponents).toHaveLength(10)
  for (const component of bodyComponents) {
    const pad = circuit.db.pcb_smtpad
      .list({ pcb_component_id: component.pcb_component_id })
      .find((pad) => pad.port_hints?.includes("1"))
    const courtyard = circuit.db.pcb_courtyard_outline.list({
      pcb_component_id: component.pcb_component_id,
    })[0]
    if (!component.body_outline || pad?.shape !== "circle") {
      throw new Error("Expected a body outline and its pin-1 marker pad")
    }
    expect(component.body_outline[0].x).toBeCloseTo(pad.x)
    expect(component.body_outline[0].y).toBeCloseTo(pad.y)
    expect(component.body_outline).toEqual(courtyard.outline)
  }
  expect(circuit.db.pcb_component_courtyard_size_warning.list()).toHaveLength(0)
  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
