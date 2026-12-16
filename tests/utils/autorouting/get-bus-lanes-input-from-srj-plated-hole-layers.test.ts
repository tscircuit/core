import { expect, test } from "bun:test"
import { getBusLanesInputFromSrj } from "lib/utils/autorouting/get-bus-lanes-input-from-srj"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"

test("getBusLanesInputFromSrj widens plated-hole terminals to their board copper layers without mutating the input", () => {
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
        circuitJsonMetadata: {
          pcb_smtpad_id: "pcb_smtpad_0",
          pcb_port_id: "pcb_port_smd",
        },
      },
      {
        type: "rect",
        componentId: "pcb_component_1",
        center: { x: 4, y: 0 },
        width: 1.6,
        height: 1.6,
        layers: ["top", "inner1", "inner2", "bottom"],
        connectedTo: ["pcb_plated_hole_0", "pcb_port_th"],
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

  expect(prepared.connections[0]!.pointsToConnect[0]!.layers).toBeUndefined()
  expect(prepared.connections[0]!.pointsToConnect[1]!.layer).toBe("top")
  expect(prepared.connections[0]!.pointsToConnect[1]!.layers).toEqual([
    "top",
    "inner1",
    "inner2",
    "bottom",
  ])
  expect(input).toEqual(original)
})

test("getBusLanesInputFromSrj only widens plated holes whose pad contains the terminal point", () => {
  const input: SimpleRouteJson = {
    layerCount: 2,
    minTraceWidth: 0.1,
    bounds: { minX: -10, maxX: 10, minY: -5, maxY: 5 },
    obstacles: [
      {
        type: "rect",
        componentId: "pcb_component_0",
        center: { x: 4, y: 0 },
        width: 2,
        height: 0.4,
        ccwRotationDegrees: 90,
        layers: ["top", "bottom"],
        connectedTo: ["pcb_plated_hole_slot", "pcb_port_slot"],
        circuitJsonMetadata: {
          pcb_plated_hole_id: "pcb_plated_hole_slot",
          pcb_port_id: "pcb_port_slot",
        },
      },
    ],
    connections: [
      {
        name: "DATA0",
        pointsToConnect: [
          {
            x: 4,
            y: 0.9,
            layer: "top",
            pointId: "pcb_port_slot",
            pcb_port_id: "pcb_port_slot",
          },
          {
            x: 5,
            y: 0,
            layer: "top",
            pointId: "pcb_port_slot",
            pcb_port_id: "pcb_port_slot",
          },
        ],
      },
    ],
  }
  const prepared = getBusLanesInputFromSrj(input)

  expect(prepared.connections[0]!.pointsToConnect[0]!.layers).toEqual([
    "top",
    "bottom",
  ])
  expect(prepared.connections[0]!.pointsToConnect[1]!.layers).toBeUndefined()
})
