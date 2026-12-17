import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("exports the declared order of both differential pair paths", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={19} height={11} routingDisabled schematicDisabled>
      <pinheader name="A" pinCount={2} pcbX={-6} pcbRotation={90} />
      <pinheader name="B" pinCount={2} pcbX={6} pcbRotation={90} />
      <pinheader name="C" pinCount={2} pcbRotation={90} />

      <trace name="D_P" path={["C.pin1", "A.pin1", "B.pin1"]} />
      <trace name="D_N" path={["C.pin2", "A.pin2", "B.pin2"]} />
      <differentialpair positiveConnection="D_P" negativeConnection="D_N" />
      <pcbnotetext
        pcbY={-3.5}
        fontSize={0.45}
        text="Both signals follow C to A to B."
      />
    </board>,
  )
  circuit.render()

  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  })

  expect({
    connections: simpleRouteJson.connections.map(({ name, path }) => ({
      name,
      path,
    })),
    differentialPairs: simpleRouteJson.differentialPairs,
  }).toMatchInlineSnapshot(`
    {
      "connections": [
        {
          "name": "source_trace_0",
          "path": [
            "pcb_port_4",
            "pcb_port_0",
            "pcb_port_2",
          ],
        },
        {
          "name": "source_trace_1",
          "path": [
            "pcb_port_5",
            "pcb_port_1",
            "pcb_port_3",
          ],
        },
      ],
      "differentialPairs": [
        {
          "connectionNames": [
            "source_trace_0",
            "source_trace_1",
          ],
          "lengthTolerance": 0.1,
        },
      ],
    }
  `)
  expect(circuit.db.source_bus.list()[0]?.max_length_skew).toBe(0.1)
  const restored = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuit.getCircuitJson(),
  }).simpleRouteJson
  expect(restored.differentialPairs).toEqual(simpleRouteJson.differentialPairs)
  expect(restored.connections.map((connection) => connection.path)).toEqual(
    simpleRouteJson.connections.map((connection) => connection.path),
  )
  expect(circuit.db.source_property_ignored_warning.list()).toHaveLength(0)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
