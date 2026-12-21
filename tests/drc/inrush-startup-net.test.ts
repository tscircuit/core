import { expect, test } from "bun:test"
import { getNetStartupFields } from "lib/components/primitive-components/Net"

test("startup fields preserve zero headroom, SI units and omitted properties", () => {
  expect(getNetStartupFields({ name: "VIN" })).toEqual({})
  expect(
    getNetStartupFields({
      name: "VIN",
      startup: { voltage: 9, availableCurrent: 0 },
    }),
  ).toStrictEqual({ startup: { voltage: 9, available_current: 0 } })
  expect(
    getNetStartupFields({
      name: "OUT",
      startup: {
        voltage: 9,
        availableCurrent: 3,
        maxSlewRate: 500,
        minPrechargeResistance: 15,
      },
    }),
  ).toEqual({
    startup: {
      voltage: 9,
      available_current: 3,
      max_slew_rate: 500,
      min_precharge_resistance: 15,
    },
  })
})
