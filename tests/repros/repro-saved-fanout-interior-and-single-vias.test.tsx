import { expect, test } from "bun:test"
import type { FanoutTracePath } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("saved fanout path with an interior via emits explicit wire contacts on both layers", async () => {
  const { circuit } = getTestFixture()
  const path: FanoutTracePath = {
    connection: "U1.1",
    route: [
      { route_type: "wire", x: 0, y: 0, layer: "top", width: 0.2 },
      {
        route_type: "via",
        x: 1.5,
        y: 0.5,
        from_layer: "top",
        to_layer: "bottom",
        via_diameter: 0.6,
        via_hole_diameter: 0.3,
      },
      { route_type: "wire", x: 3, y: 1, layer: "bottom", width: 0.35 },
    ],
  }

  circuit.add(
    <board width={20} height={16} schematicDisabled>
      <fanout name="saved" pcbTracePaths={[path]}>
        <chip
          name="U1"
          pinLabels={{ pin1: "SIGNAL" }}
          footprint={
            <footprint>
              <smtpad portHints={["1"]} width={0.8} height={0.8} shape="rect" />
            </footprint>
          }
        />
      </fanout>
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={7}
        pcbY={1}
        layer="bottom"
      />
      <trace from="U1.1" to="R1.1" />
    </board>,
  )

  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])

  const savedTrace = circuit.db.pcb_trace
    .list()
    .find((trace) => trace.pcb_trace_id.startsWith("saved_fanout_"))!

  expect(savedTrace.route).toMatchObject([
    { route_type: "wire", x: 0, y: 0, layer: "top", width: 0.2 },
    { route_type: "wire", x: 1.5, y: 0.5, layer: "top", width: 0.2 },
    {
      route_type: "via",
      x: 1.5,
      y: 0.5,
      from_layer: "top",
      to_layer: "bottom",
    },
    { route_type: "wire", x: 1.5, y: 0.5, layer: "bottom", width: 0.35 },
    { route_type: "wire", x: 3, y: 1, layer: "bottom", width: 0.35 },
  ])
  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-interior-via.test.tsx"),
  )
})

test("saved fanout path with stacked vias and already-normalized contacts stays clean without duplicates", async () => {
  const { circuit } = getTestFixture()
  const path: FanoutTracePath = {
    connection: "U1.1",
    route: [
      { route_type: "wire", x: 0, y: 0, layer: "top", width: 0.2 },
      { route_type: "wire", x: 1.5, y: 0, layer: "top", width: 0.2 },
      {
        route_type: "via",
        x: 1.5,
        y: 0,
        from_layer: "top",
        to_layer: "inner1",
        via_diameter: 0.6,
        via_hole_diameter: 0.3,
      },
      {
        route_type: "via",
        x: 1.5,
        y: 0,
        from_layer: "inner1",
        to_layer: "bottom",
        via_diameter: 0.6,
        via_hole_diameter: 0.3,
      },
      { route_type: "wire", x: 3, y: 0, layer: "bottom", width: 0.2 },
    ],
  }

  circuit.add(
    <board width={20} height={16} layers={4} schematicDisabled>
      <fanout name="saved" pcbTracePaths={[path]}>
        <chip
          name="U1"
          pinLabels={{ pin1: "SIGNAL" }}
          footprint={
            <footprint>
              <smtpad portHints={["1"]} width={0.8} height={0.8} shape="rect" />
            </footprint>
          }
        />
      </fanout>
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        pcbX={7}
        pcbY={0}
        layer="bottom"
      />
      <trace from="U1.1" to="R1.1" />
    </board>,
  )

  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])

  const savedTrace = circuit.db.pcb_trace
    .list()
    .find((trace) => trace.pcb_trace_id.startsWith("saved_fanout_"))!

  expect(savedTrace.route).toMatchObject([
    { route_type: "wire", x: 0, y: 0, layer: "top", width: 0.2 },
    { route_type: "wire", x: 1.5, y: 0, layer: "top", width: 0.2 },
    { route_type: "via", x: 1.5, y: 0, from_layer: "top", to_layer: "inner1" },
    { route_type: "wire", x: 1.5, y: 0, layer: "inner1", width: 0.2 },
    {
      route_type: "via",
      x: 1.5,
      y: 0,
      from_layer: "inner1",
      to_layer: "bottom",
    },
    { route_type: "wire", x: 1.5, y: 0, layer: "bottom", width: 0.2 },
    { route_type: "wire", x: 3, y: 0, layer: "bottom", width: 0.2 },
  ])
  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-stacked-vias.test.tsx"),
  )
})
