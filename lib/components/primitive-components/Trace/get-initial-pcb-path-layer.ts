import type { PcbPath } from "@tscircuit/props"
import type { LayerRef } from "circuit-json"
import type { Port } from "../Port"
import type { Trace } from "./Trace"

interface GetInitialPcbPathLayerInput {
  trace: Trace
  anchorPort: Port
  path?: PcbPath
  endPort?: Port
  startsAtAnchorPort?: boolean
}

export const getInitialPcbPathLayer = ({
  trace,
  anchorPort,
  path = [],
  endPort,
  startsAtAnchorPort = true,
}: GetInitialPcbPathLayerInput): LayerRef => {
  const subcircuit = trace.getSubcircuit()
  const selectorPortsBeforeVia: Port[] = []
  let hasVia = false
  let firstViaFromLayer: LayerRef | undefined

  for (const point of path) {
    if (typeof point === "string") {
      const resolvedPort = subcircuit.selectOne(point, { type: "port" }) as
        | Port
        | undefined
      if (resolvedPort) {
        selectorPortsBeforeVia.push(resolvedPort)
      }
      continue
    }

    if (point.via) {
      hasVia = true
      firstViaFromLayer = point.fromLayer as LayerRef | undefined
      break
    }
  }

  const segmentPorts: Port[] = [
    ...(startsAtAnchorPort ? [anchorPort] : []),
    ...selectorPortsBeforeVia,
    ...(!hasVia && endPort ? [endPort] : []),
  ]
  const portLayerLists = segmentPorts
    .map((port) => port.getAvailablePcbLayers() as LayerRef[])
    .filter((layers) => layers.length > 0)

  const anchorLayers = anchorPort.getAvailablePcbLayers() as LayerRef[]
  if (portLayerLists.length === 0) {
    return firstViaFromLayer ?? anchorLayers[0] ?? "top"
  }

  const sharedLayers = portLayerLists[0]!.filter((layer) =>
    portLayerLists.every((layers) => layers.includes(layer)),
  )

  if (sharedLayers.length > 0) {
    if (firstViaFromLayer && sharedLayers.includes(firstViaFromLayer)) {
      return firstViaFromLayer
    }
    if (!startsAtAnchorPort) {
      const anchorPreferred = anchorLayers.find((layer) =>
        sharedLayers.includes(layer),
      )
      if (anchorPreferred) return anchorPreferred
    }
    return sharedLayers[0]!
  }

  if (
    firstViaFromLayer &&
    (portLayerLists[0]!.includes(firstViaFromLayer) ||
      anchorLayers.includes(firstViaFromLayer))
  ) {
    return firstViaFromLayer
  }

  return portLayerLists[0]![0] ?? anchorLayers[0] ?? "top"
}
