import type { ImplicitBreakoutBus } from "@tscircuit/props"

/** A timing subgroup needs no second physical allocation of the same exits. */
export const removeContainedBreakoutBuses = (
  buses: readonly ImplicitBreakoutBus[],
): ImplicitBreakoutBus[] =>
  buses.filter(
    (bus, busIndex) =>
      !buses.some(
        (outerBus, outerBusIndex) =>
          outerBusIndex !== busIndex &&
          (outerBus.connectionIds.length > bus.connectionIds.length ||
            outerBusIndex < busIndex) &&
          bus.connectionIds.every((id) =>
            outerBus.connectionIds.includes(id),
          ) &&
          bus.targetLayers?.length === outerBus.targetLayers?.length &&
          (bus.targetLayers ?? []).every(
            (layer, index) => layer === outerBus.targetLayers?.[index],
          ),
      ),
  )
