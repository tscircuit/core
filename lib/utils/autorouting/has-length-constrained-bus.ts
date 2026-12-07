import type { SimpleRouteJson } from "./SimpleRouteJson"

/** Whether a routing request has a bus of a set length: a minimum length, a
 * maximum length, or a largest skew between its members. A router lengthens
 * the members of such a bus after it routes them. */
export const hasLengthConstrainedBus = (
  simpleRouteJson: Pick<SimpleRouteJson, "buses">,
): boolean =>
  Boolean(
    simpleRouteJson.buses?.some(
      (bus) =>
        bus.minLength !== undefined ||
        bus.maxLength !== undefined ||
        bus.maxLengthSkew !== undefined,
    ),
  )
