import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("diode and led with numeric custom JSX footprints retain schematic ports and traces", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="16mm" height="10mm" routingDisabled>
      <schematictext
        text="Numeric custom JSX footprints keep schematic ports and traces"
        schX={0}
        schY={2.5}
        fontSize={0.18}
      />
      <diode
        name="D1"
        schX={-3}
        pcbX={-3}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width="1mm"
              height="1mm"
              pcbX={-1}
              pcbY={0}
              portHints={["1"]}
            />
            <smtpad
              shape="rect"
              width="1mm"
              height="1mm"
              pcbX={1}
              pcbY={0}
              portHints={["2"]}
            />
          </footprint>
        }
        connections={{ pin1: "net.VCC", pin2: "net.GND" }}
      />
      <led
        name="LED1"
        schX={3}
        pcbX={3}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width="1mm"
              height="1mm"
              pcbX={-1}
              pcbY={0}
              portHints={["1"]}
            />
            <smtpad
              shape="rect"
              width="1mm"
              height="1mm"
              pcbX={1}
              pcbY={0}
              portHints={["2"]}
            />
          </footprint>
        }
        connections={{ pin1: "net.VCC", pin2: "net.GND" }}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const d1Source = circuit.db.source_component.getWhere({ name: "D1" })!
  const d1Sch = circuit.db.schematic_component.getWhere({
    source_component_id: d1Source.source_component_id,
  })!
  const led1Source = circuit.db.source_component.getWhere({ name: "LED1" })!
  const led1Sch = circuit.db.schematic_component.getWhere({
    source_component_id: led1Source.source_component_id,
  })!

  expect(
    circuit.db.schematic_port.list({
      schematic_component_id: d1Sch.schematic_component_id,
    }),
  ).toHaveLength(2)
  expect(
    circuit.db.schematic_port.list({
      schematic_component_id: led1Sch.schematic_component_id,
    }),
  ).toHaveLength(2)
  expect(circuit.db.schematic_trace.list()).toHaveLength(4)

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
