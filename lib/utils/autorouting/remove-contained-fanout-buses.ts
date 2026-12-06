import type { BusFanoutDirection, BusName } from "@tscircuit/props"
import type { SimpleRouteBus } from "./SimpleRouteJson"

/** Compare board-world exit points in mm: +X right, +Y up, +Z above (right-handed). */
const hasCompatibleFanoutExitTargets = (
  bus: SimpleRouteBus,
  outerBus: SimpleRouteBus,
): boolean =>
  bus.connectionNames.every((name) => {
    const exitTarget = bus.connectionExitTargets?.[name]
    if (!exitTarget) return true
    const outerExitTarget = outerBus.connectionExitTargets?.[name]
    return (
      outerExitTarget !== undefined &&
      exitTarget.x === outerExitTarget.x &&
      exitTarget.y === outerExitTarget.y &&
      exitTarget.layer === outerExitTarget.layer
    )
  })

/**
 * A subgroup without a fanout skew target needs no second allocation when
 * its physical settings match the containing bus.
 * This is a solver-options view: the original SRJ buses and complete-path
 * length windows remain unchanged for downstream routing and assessment.
 */
export const removeContainedFanoutBuses = ({
  buses,
  busFanoutDirections,
}: {
  buses: SimpleRouteBus[] | undefined
  busFanoutDirections?: Readonly<Record<BusName, BusFanoutDirection>>
}): SimpleRouteBus[] | undefined =>
  buses?.filter((bus, busIndex) => {
    if (
      bus.maxLengthSkew !== undefined ||
      bus.termination !== undefined ||
      busFanoutDirections?.[bus.busId] !== undefined
    ) {
      return true
    }
    return !buses.some(
      (outerBus, outerBusIndex) =>
        outerBusIndex !== busIndex &&
        (outerBus.connectionNames.length > bus.connectionNames.length ||
          outerBusIndex < busIndex) &&
        outerBus.termination === undefined &&
        hasCompatibleFanoutExitTargets(bus, outerBus) &&
        bus.traceWidth === outerBus.traceWidth &&
        bus.allowedLayers?.length === outerBus.allowedLayers?.length &&
        (bus.allowedLayers ?? []).every(
          (layer, index) => layer === outerBus.allowedLayers?.[index],
        ) &&
        bus.connectionNames.every((name) =>
          outerBus.connectionNames.includes(name),
        ),
    )
  })
