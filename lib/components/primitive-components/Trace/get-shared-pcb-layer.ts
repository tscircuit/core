import type { Port } from "../Port"

export const getSharedPcbLayer = (ports: Port[]) => {
  const portLayers = ports.map((port) => port.getAvailablePcbLayers())
  return portLayers[0]?.find((layer) =>
    portLayers.every((layers) => layers.includes(layer)),
  )
}
