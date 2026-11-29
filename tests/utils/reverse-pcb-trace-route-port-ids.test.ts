import { expect, test } from "bun:test"
import type { PcbTrace } from "circuit-json"
import { reversePcbTraceRoute } from "lib/utils/reverse-pcb-trace-route"

test("swaps start_pcb_port_id and end_pcb_port_id when reversing wire endpoints", () => {
  const route: PcbTrace["route"] = [
    {
      route_type: "wire",
      x: 0,
      y: 0,
      width: 0.25,
      layer: "top",
      start_pcb_port_id: "pcb_port_source",
    },
    {
      route_type: "wire",
      x: 4,
      y: 0,
      width: 0.25,
      layer: "top",
    },
    {
      route_type: "wire",
      x: 4,
      y: 3,
      width: 0.25,
      layer: "top",
      end_pcb_port_id: "pcb_port_target",
    },
  ]

  const reversed = reversePcbTraceRoute(route)

  expect(reversed).toEqual([
    {
      route_type: "wire",
      x: 4,
      y: 3,
      width: 0.25,
      layer: "top",
      start_pcb_port_id: "pcb_port_target",
    },
    {
      route_type: "wire",
      x: 4,
      y: 0,
      width: 0.25,
      layer: "top",
    },
    {
      route_type: "wire",
      x: 0,
      y: 0,
      width: 0.25,
      layer: "top",
      end_pcb_port_id: "pcb_port_source",
    },
  ])
  expect(reversePcbTraceRoute(reversed)).toEqual(route)
})
