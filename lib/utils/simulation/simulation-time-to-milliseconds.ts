const TIME_UNIT_TO_MS: Record<string, number> = {
  s: 1e3,
  ms: 1,
  us: 1e-3,
  µs: 1e-3,
  μs: 1e-3,
  ns: 1e-6,
  ps: 1e-9,
}

const SIMULATION_TIME_STRING_REGEX =
  /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(ui|s|ms|us|µs|μs|ns|ps)?$/i

/** Props are parsed into milliseconds or a unit interval relative to the bit rate. */
export function simulationTimeToMilliseconds(
  time: number | string,
  bitRate: number,
) {
  if (typeof time === "string") {
    const match = time.trim().match(SIMULATION_TIME_STRING_REGEX)
    if (!match) return Number.NaN
    const value = Number(match[1])
    const unit = match[2]?.toLowerCase()
    if (!unit || unit === "ui") {
      if (!Number.isFinite(bitRate) || bitRate <= 0) return Number.NaN
      return (value / bitRate) * 1000
    }
    return value * TIME_UNIT_TO_MS[unit]!
  }
  return time
}
