import type { PcbPort, PcbTraceHint } from "circuit-json"

// Both formats use the same circuit-world coordinates in millimeters.
export const getSrjConnectionPointsFromPcbTraceHints = (
  connectedPcbPorts: readonly PcbPort[],
  pcbTraceHints: readonly PcbTraceHint[],
) => {
  const connectedPcbPortById = new Map(
    connectedPcbPorts.map((pcbPort) => [pcbPort.pcb_port_id, pcbPort]),
  )

  return pcbTraceHints.flatMap((pcbTraceHint) => {
    const pcbPort = connectedPcbPortById.get(pcbTraceHint.pcb_port_id)
    if (!pcbPort) return []

    const layer = pcbPort.layers?.[0] ?? "top"
    return pcbTraceHint.route.map((routePoint) => ({
      x: routePoint.x,
      y: routePoint.y,
      layer,
    }))
  })
}
