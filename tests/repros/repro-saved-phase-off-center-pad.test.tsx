import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("saved phase replay with a trace starting off center inside a USB pad", async () => {
  const { circuit } = getTestFixture()
  const footprint = (
    <footprint>
      <smtpad
        portHints={["pin1"]}
        pcbX={-0.5}
        shape="rect"
        width={0.3}
        height={1.3}
      />
      <smtpad
        portHints={["pin2"]}
        pcbX={0}
        shape="rect"
        width={0.3}
        height={1.3}
      />
      <smtpad
        portHints={["pin3"]}
        pcbX={0.5}
        shape="rect"
        width={0.3}
        height={1.3}
      />
    </footprint>
  )
  const wire = (x: number, y: number) =>
    ({ route_type: "wire", x, y, width: 0.15, layer: "top" }) as const

  circuit.add(
    <board width={10} height={5} schematicDisabled routeRemaining={false}>
      <pcbnotetext
        text="Both traces should join the outer pads"
        pcbY={1.95}
        fontSize={0.3}
      />
      <pcbnotetext
        text="J1   Centered start"
        pcbX={-2.4}
        pcbY={1.2}
        fontSize={0.23}
      />
      <pcbnotetext
        text="J2   Start 0.024 mm below center"
        pcbX={2.4}
        pcbY={1.2}
        fontSize={0.23}
      />
      <chip name="J1" pcbX={-2.4} footprint={footprint} />
      <chip name="J2" pcbX={2.4} footprint={footprint} />
      <trace from="J1.pin3" to="J1.pin1" />
      <trace from="J2.pin3" to="J2.pin1" />
      <autoroutingphase
        phaseIndex={0}
        connection="J1.pin3"
        pcbTracePaths={[
          {
            connection: "J1.pin3",
            route: [
              wire(-1.9, 0),
              wire(-1.9, -1),
              wire(-2.9, -1),
              wire(-2.9, 0),
            ],
          },
        ]}
      />
      {/* Only the part of the trace already covered by the starting pad changes. */}
      <autoroutingphase
        phaseIndex={1}
        connection="J2.pin3"
        pcbTracePaths={[
          {
            connection: "J2.pin3",
            route: [
              wire(2.9, -0.024),
              wire(2.9, -1),
              wire(1.9, -1),
              wire(1.9, 0),
            ],
          },
        ]}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  const traces = circuit.db.pcb_trace.list()
  expect(traces).toHaveLength(2)
  expect(traces[1]?.route[0]).toMatchObject({ x: 2.9, y: -0.024 })
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
