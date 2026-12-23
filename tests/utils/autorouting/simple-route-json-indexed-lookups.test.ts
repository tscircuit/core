import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"

test("getSimpleRouteJsonFromCircuitJson preserves port ordering, trace hints, and internal connections with indexed lookups", () => {
  const circuitJson: any[] = [
    {
      type: "source_group",
      source_group_id: "sg_0",
      subcircuit_id: "sub_0",
      name: "board",
    },
    {
      type: "source_board",
      source_board_id: "sb_0",
      source_group_id: "sg_0",
    },
    {
      type: "pcb_board",
      pcb_board_id: "board_0",
      source_board_id: "sb_0",
      subcircuit_id: "sub_0",
      center: { x: 0, y: 0 },
      width: 40,
      height: 40,
      thickness: 1.6,
      num_layers: 2,
    },
    {
      type: "source_net",
      source_net_id: "net_vcc",
      subcircuit_id: "sub_0",
      name: "VCC",
      trace_width: 0.25,
    },
    {
      type: "source_component",
      source_component_id: "sc_u1",
      source_group_id: "sg_0",
      subcircuit_id: "sub_0",
      name: "U1",
      ftype: "simple_chip",
    },
    {
      type: "pcb_component",
      pcb_component_id: "pc_u1",
      source_component_id: "sc_u1",
      subcircuit_id: "sub_0",
      center: { x: -5, y: 0 },
      width: 4,
      height: 4,
      layer: "top",
      rotation: 0,
    },
    {
      type: "source_port",
      source_port_id: "sp_a",
      source_component_id: "sc_u1",
      subcircuit_id: "sub_0",
      name: "pin1",
      pin_number: 1,
    },
    {
      type: "source_port",
      source_port_id: "sp_b",
      source_component_id: "sc_u1",
      subcircuit_id: "sub_0",
      name: "pin2",
      pin_number: 2,
    },
    {
      type: "source_component_internal_connection",
      source_component_internal_connection_id: "ic_1",
      source_component_id: "sc_u1",
      subcircuit_id: "sub_0",
      source_port_ids: ["sp_a", "sp_b"],
    },
    // Intentionally place sp_b's pcb_port before sp_a's pcb_port to verify
    // net connection port ordering matches pcb_port order in circuitJson.
    {
      type: "pcb_port",
      pcb_port_id: "pp_b",
      pcb_component_id: "pc_u1",
      source_port_id: "sp_b",
      subcircuit_id: "sub_0",
      x: -4,
      y: 0,
      layers: ["top"],
    },
    {
      type: "pcb_port",
      pcb_port_id: "pp_a",
      pcb_component_id: "pc_u1",
      source_port_id: "sp_a",
      subcircuit_id: "sub_0",
      x: -6,
      y: 0,
      layers: ["top"],
    },
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "pad_a",
      pcb_component_id: "pc_u1",
      pcb_port_id: "pp_a",
      subcircuit_id: "sub_0",
      shape: "rect",
      x: -6,
      y: 0,
      width: 0.6,
      height: 0.6,
      layer: "top",
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "ph_b",
      pcb_component_id: "pc_u1",
      pcb_port_id: "pp_b",
      subcircuit_id: "sub_0",
      shape: "circle",
      x: -4,
      y: 0,
      hole_diameter: 0.4,
      outer_diameter: 0.8,
      layers: ["top", "bottom"],
    },
    {
      type: "pcb_trace_hint",
      pcb_trace_hint_id: "hint_1",
      pcb_port_id: "pp_a",
      pcb_component_id: "pc_u1",
      subcircuit_id: "sub_0",
      route: [{ x: -6, y: 1.5, via: false }],
    },
    {
      type: "source_trace",
      source_trace_id: "st_net",
      subcircuit_id: "sub_0",
      connected_source_port_ids: ["sp_a", "sp_b"],
      connected_source_net_ids: ["net_vcc"],
    },
  ]

  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson,
    subcircuit_id: "sub_0",
  })

  const vccConn = simpleRouteJson.connections.find((c) => c.name === "net_vcc")
  expect(vccConn).toBeDefined()
  expect(vccConn!.width).toBe(0.25)
  expect(vccConn!.pointsToConnect.map((p) => p.pointId ?? "hint")).toEqual([
    "pp_b",
    "pp_a",
    "hint",
  ])
  expect(vccConn!.pointsToConnect[0]!.port_selector).toBe("U1.pin2")
  expect(vccConn!.pointsToConnect[1]!.port_selector).toBe("U1.pin1")
  expect(vccConn!.pointsToConnect[2]).toMatchObject({
    x: -6,
    y: 1.5,
    layer: "top",
  })

  const padObstacle = simpleRouteJson.obstacles.find((o) =>
    o.connectedTo.includes("pad_a"),
  )
  const phObstacle = simpleRouteJson.obstacles.find((o) =>
    o.connectedTo.includes("ph_b"),
  )
  expect(padObstacle?.offBoardConnectsTo).toEqual(["ic_1"])
  expect(padObstacle?.netIsAssignable).toBe(true)
  expect(phObstacle?.offBoardConnectsTo).toEqual(["ic_1"])
  expect(phObstacle?.netIsAssignable).toBe(true)
})
