import type { SimpleRouteBus } from "./SimpleRouteJson"
import type { BusFanoutDirection, BusName } from "@tscircuit/props"

/**
 * An untimed subgroup with identical physical settings needs no second fanout.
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
      bus.connectionExitTargets !== undefined ||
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
