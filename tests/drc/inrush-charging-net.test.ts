import { expect, test } from "bun:test"
import { getNetChargingFields } from "lib/utils/get-net-charging-fields"

test("flat net constraints preserve zero current and leave unknown values absent", () => {
  expect(getNetChargingFields({ name: "VIN" })).toStrictEqual({})
  expect(
    getNetChargingFields({ name: "VIN", maxChargingCurrent: 0 }),
  ).toStrictEqual({
    max_charging_current: 0,
  })
  expect(
    getNetChargingFields({ name: "VIN", nominalVoltage: 9 }),
  ).toStrictEqual({
    nominal_voltage: 9,
  })
  expect(
    getNetChargingFields({
      name: "VMOTOR",
      nominalVoltage: 9,
      maxChargingCurrent: 3,
      maxSlewRate: 500,
      minPrechargeResistance: 15,
    }),
  ).toStrictEqual({
    nominal_voltage: 9,
    max_charging_current: 3,
    max_slew_rate: 500,
    min_precharge_resistance: 15,
  })
})
