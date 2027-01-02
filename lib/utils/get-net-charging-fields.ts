// The props parser converts unit strings to SI. Older peers omit these fields.
export function getNetChargingFields({
  nominalVoltage,
  maxChargingCurrent,
}: {
  name: string
  nominalVoltage?: number
  maxChargingCurrent?: number
}) {
  return {
    ...(nominalVoltage !== undefined && { nominal_voltage: nominalVoltage }),
    ...(maxChargingCurrent !== undefined && {
      max_charging_current: maxChargingCurrent,
    }),
  }
}
