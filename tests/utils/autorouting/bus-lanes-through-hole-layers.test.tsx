import { expect, test } from "bun:test"
import { getBusLanesInputFromSrj } from "lib/utils/autorouting/get-bus-lanes-input-from-srj"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bus_lanes routes bottom SMD pads to through-hole header without unnecessary vias", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="16mm" height="10mm">
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        layer="bottom"
        pcbX={-4}
        pcbY={-1.27}
      />
      <resistor
        name="R2"
        resistance="1k"
        footprint="0402"
        layer="bottom"
        pcbX={-4}
        pcbY={1.27}
      />
      <pinheader
        name="J1"
        pinCount={2}
        pitch="2.54mm"
        pcbX={4}
        pcbY={0}
        pcbRotation={90}
      />
      <trace name="DATA0" from=".R1 > .pin2" to=".J1 > .pin1" />
      <trace name="DATA1" from=".R2 > .pin2" to=".J1 > .pin2" />
      <autoroutingphase
        name="LANES"
        phaseIndex={0}
        autorouter="bus_lanes"
        connections={["R1.pin2", "R2.pin2"]}
      />
      <bus
        name="DATA"
        connections={["DATA0", "DATA1"]}
        maxLengthSkew="0.1mm"
        pcbTraceWidth="0.15mm"
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const pcbTraces = circuit.db.pcb_trace.list()
  const pcbVias = circuit.db.pcb_via.list()

  expect(pcbTraces).toHaveLength(2)
  expect(pcbVias).toHaveLength(0)

  for (const trace of pcbTraces) {
    const viaSegments = trace.route.filter((seg) => seg.route_type === "via")
    const wireLayers = new Set(
      trace.route
        .filter((seg) => seg.route_type === "wire")
        .map((seg) => seg.layer),
    )
    expect(viaSegments).toHaveLength(0)
    expect([...wireLayers]).toEqual(["bottom"])
  }
})

test("getBusLanesInputFromSrj exposes all board layers for plated-hole terminals while leaving single-layer pads unchanged", () => {
  const input: SimpleRouteJson = {
    layerCount: 4,
    minTraceWidth: 0.1,
    bounds: { minX: -10, maxX: 10, minY: -5, maxY: 5 },
    obstacles: [
      {
        type: "rect",
        componentId: "pcb_component_0",
        center: { x: -4, y: 0 },
        width: 0.6,
        height: 0.6,
        layers: ["bottom"],
        connectedTo: ["pcb_port_smd"],
        circuitJsonMetadata: { pcb_port_id: "pcb_port_smd" },
      },
      {
        type: "rect",
        componentId: "pcb_component_1",
        center: { x: 4, y: 0 },
        width: 1.6,
        height: 1.6,
        layers: ["top", "inner1", "inner2", "bottom"],
        connectedTo: ["pcb_port_th"],
        circuitJsonMetadata: {
          pcb_plated_hole_id: "pcb_plated_hole_0",
          pcb_port_id: "pcb_port_th",
        },
      },
    ],
    connections: [
      {
        name: "DATA0",
        pointsToConnect: [
          {
            x: -4,
            y: 0,
            layer: "bottom",
            pointId: "pcb_port_smd",
            pcb_port_id: "pcb_port_smd",
          },
          {
            x: 4,
            y: 0,
            layer: "top",
            pointId: "pcb_port_th",
            pcb_port_id: "pcb_port_th",
          },
        ],
      },
    ],
  }

  const original = structuredClone(input)
  const prepared = getBusLanesInputFromSrj(input)

  expect(prepared.connections[0].pointsToConnect[0].layers).toBeUndefined()
  expect(prepared.connections[0].pointsToConnect[1].layers).toEqual([
    "top",
    "inner1",
    "inner2",
    "bottom",
  ])
  expect(input).toEqual(original)
})
