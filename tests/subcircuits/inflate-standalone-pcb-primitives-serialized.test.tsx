import { expect, test } from "bun:test"
import type { CircuitJson } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("inflating JSON-serialized circuit preserves standalone PCB primitives without duplicating component cutouts", async () => {
  const { circuit: sourceCircuit } = getTestFixture()

  sourceCircuit.add(
    <board width="30mm" height="30mm">
      <hole name="H1" pcbX={-10} pcbY={8} diameter="3mm" />
      <platedhole
        name="PH1"
        pcbX={-5}
        pcbY={8}
        shape="circle"
        holeDiameter="1mm"
        outerDiameter="2mm"
      />
      <silkscreenrect
        pcbX={0}
        pcbY={8}
        width={4}
        height={2}
        layer="top"
        strokeWidth={0.15}
      />
      <pcbnotetext pcbX={-10} pcbY={2} text="PCB NOTE" fontSize={0.8} />
      <pcbnotedimension
        from={{ x: -10, y: -4 }}
        to={{ x: -4, y: -4 }}
        offset={1}
        text="6mm"
      />
      <fabricationnotetext pcbX={0} pcbY={2} text="FAB NOTE" fontSize={0.8} />
      <fabricationnotedimension
        from={{ x: 2, y: -4 }}
        to={{ x: 8, y: -4 }}
        offset={1}
        text="6mm"
      />
      <cutout shape="rect" pcbX={8} pcbY={8} width="2mm" height="2mm" />
      <chip
        name="U1"
        pcbX={0}
        pcbY={-10}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              portHints={["pin1"]}
              pcbX={-1}
              pcbY={0}
              width="0.6mm"
              height="0.8mm"
            />
            <smtpad
              shape="rect"
              portHints={["pin2"]}
              pcbX={1}
              pcbY={0}
              width="0.6mm"
              height="0.8mm"
            />
            <cutout shape="circle" pcbX={0} pcbY={0} radius="0.3mm" />
          </footprint>
        }
      />
    </board>,
  )

  await sourceCircuit.renderUntilSettled()

  const rawCircuitJson = sourceCircuit.getCircuitJson()
  const sourceErrors = rawCircuitJson.filter((elm) =>
    elm.type.includes("error"),
  )
  expect(sourceErrors).toHaveLength(0)

  // Round-trip through JSON to strip keys with `undefined` values, matching
  // what files, APIs, and serialized subcircuit caches store.
  const serializedCircuitJson = JSON.parse(
    JSON.stringify(rawCircuitJson),
  ) as CircuitJson

  expect(
    serializedCircuitJson.filter((elm) => elm.type === "pcb_cutout"),
  ).toHaveLength(2)

  const { circuit: targetCircuit } = getTestFixture()

  targetCircuit.add(
    <board width="30mm" height="30mm">
      <subcircuit name="S1" circuitJson={serializedCircuitJson} />
    </board>,
  )

  await targetCircuit.renderUntilSettled()

  const targetJson = targetCircuit.getCircuitJson()
  const targetErrors = targetJson.filter((elm) => elm.type.includes("error"))

  expect(targetJson.filter((elm) => elm.type === "pcb_hole")).toHaveLength(1)
  expect(
    targetJson.filter((elm) => elm.type === "pcb_plated_hole"),
  ).toHaveLength(1)
  expect(
    targetJson.filter((elm) => elm.type === "pcb_silkscreen_rect"),
  ).toHaveLength(1)
  expect(targetJson.filter((elm) => elm.type === "pcb_note_text")).toHaveLength(
    1,
  )
  expect(
    targetJson.filter((elm) => elm.type === "pcb_note_dimension"),
  ).toHaveLength(1)
  expect(
    targetJson.filter((elm) => elm.type === "pcb_fabrication_note_text"),
  ).toHaveLength(1)
  expect(
    targetJson.filter((elm) => elm.type === "pcb_fabrication_note_dimension"),
  ).toHaveLength(1)

  // 1 standalone board cutout + 1 component-owned footprint cutout (NOT 3)
  expect(targetJson.filter((elm) => elm.type === "pcb_cutout")).toHaveLength(2)
  expect(targetErrors).toEqual([])
})
