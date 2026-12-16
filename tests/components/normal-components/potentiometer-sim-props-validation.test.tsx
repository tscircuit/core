import { expect, test } from "bun:test"
import { Potentiometer } from "lib"
import { extendedPotentiometerProps } from "lib/components/normal-components/potentiometer-props"

test("<potentiometer /> rejects out-of-range simWiperPosition and unsupported taper props", () => {
  for (const invalidWiperPosition of [
    -0.1,
    1.1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ]) {
    expect(
      () =>
        new Potentiometer({
          name: "RV1",
          maxResistance: "10k",
          simWiperPosition: invalidWiperPosition,
        }),
    ).toThrow()
  }

  expect(
    extendedPotentiometerProps.safeParse({
      name: "RV2",
      maxResistance: "10k",
      taper: "exponential",
    }).success,
  ).toBe(false)
})
