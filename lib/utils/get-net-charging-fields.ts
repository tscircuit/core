// The props parser converts unit strings to SI. Older peers omit these fields.
export function getNetChargingFields({
  nominalVoltage,
  maxChargingCurrent,
  maxSlewRate,
  minPrechargeResistance,
}: {
  name: string
  nominalVoltage?: number
  maxChargingCurrent?: number
  maxSlewRate?: number
  minPrechargeResistance?: number
}) {
  return {
    ...(nominalVoltage !== undefined && { nominal_voltage: nominalVoltage }),
    ...(maxChargingCurrent !== undefined && {
      max_charging_current: maxChargingCurrent,
    }),
    ...(maxSlewRate !== undefined && { max_slew_rate: maxSlewRate }),
    ...(minPrechargeResistance !== undefined && {
      min_precharge_resistance: minPrechargeResistance,
    }),
  }
}
