// The props parser normalizes electrical units. Older props peers omit startup.
export function getNetStartupFields({
  startup,
}: {
  name: string
  startup?: {
    voltage: number
    availableCurrent: number
    maxSlewRate?: number
    minPrechargeResistance?: number
  }
}) {
  if (!startup) return {}
  const { voltage, availableCurrent, maxSlewRate, minPrechargeResistance } =
    startup
  return {
    startup: {
      voltage,
      available_current: availableCurrent,
      ...(maxSlewRate !== undefined && { max_slew_rate: maxSlewRate }),
      ...(minPrechargeResistance !== undefined && {
        min_precharge_resistance: minPrechargeResistance,
      }),
    },
  }
}
