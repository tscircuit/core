import type { SimpleRouteJson } from "./SimpleRouteJson"

/** Via land diameter, in mm, for a board that sets no via size. */
const DEFAULT_VIA_IN_PAD_DIAMETER_MM = 0.6

/** Via-to-pad clearance, in mm, for a board that sets no clearance. */
const DEFAULT_VIA_TO_PAD_CLEARANCE_MM = 0.1

/**
 * The land diameter of a via drilled into a pad and the clearance it keeps
 * from pads of other nets, from the board's rules, in mm.
 */
export function getViaInPadRules(simpleRouteJson: SimpleRouteJson): {
  viaDiameter: number
  viaToPadClearance: number
} {
  return {
    viaDiameter:
      simpleRouteJson.minViaPadDiameter ??
      simpleRouteJson.minViaDiameter ??
      DEFAULT_VIA_IN_PAD_DIAMETER_MM,
    viaToPadClearance:
      simpleRouteJson.minViaEdgeToPadEdgeClearance ??
      simpleRouteJson.minTraceToPadEdgeClearance ??
      simpleRouteJson.defaultObstacleMargin ??
      DEFAULT_VIA_TO_PAD_CLEARANCE_MM,
  }
}
