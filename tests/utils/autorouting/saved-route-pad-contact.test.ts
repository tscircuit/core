import { expect, test } from "bun:test"
import { getSavedRouteContacts } from "lib/components/primitive-components/Group/get-saved-route-contacts"

test("saved wire ends must overlap the rotated pad on its copper layer", () => {
  // After rotation the bottom pad spans x = ±1 and y = ±0.2 mm.
  const touches = (x: number, y: number, layer: "top" | "bottom") => {
    const contacts = getSavedRouteContacts(
      [
        [
          { route_type: "wire", x, y, width: 0.2, layer },
          { route_type: "wire", x: 3, y, width: 0.2, layer },
        ],
      ],
      [{ pcb_port_id: "pad", x: 0, y: 0, layers: ["bottom"] }],
      { layerCount: 2 },
      [
        {
          type: "pcb_smtpad",
          pcb_smtpad_id: "smtpad",
          pcb_port_id: "pad",
          shape: "rotated_rect",
          x: 0,
          y: 0,
          width: 0.4,
          height: 2,
          ccw_rotation: 90,
          layer: "bottom",
        },
      ],
    )
    const connected =
      contacts.routeComponents[0] === contacts.terminalComponents[0]
    expect(contacts.isEndpointConnected(0, { x, y, layers: [layer] })).toBe(
      connected,
    )
    expect(contacts.isEndpointConnected(0, { x: 3, y, layers: [layer] })).toBe(
      false,
    )
    return connected
  }

  expect(touches(0.9, 0, "bottom")).toBe(true)
  expect(touches(1.09, 0, "bottom")).toBe(true)
  expect(touches(1.11, 0, "bottom")).toBe(false)
  expect(touches(1.08, 0.28, "bottom")).toBe(false)
  expect(touches(0.9, 0, "top")).toBe(false)
})
