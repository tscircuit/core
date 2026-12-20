import type { PcbStyle } from "@tscircuit/props"

const DEFAULT_VIA_HOLE_DIAMETER = 0.2
const DEFAULT_VIA_PAD_DIAMETER = 0.3

const UNIT_TO_MM: Record<string, number> = {
  "": 1,
  mm: 1,
  cm: 10,
  m: 1000,
  um: 0.001,
  µm: 0.001,
  in: 25.4,
  inch: 25.4,
  mil: 0.0254,
}

const parseDistance = (
  value: string | number | undefined,
  fallback: number,
) => {
  if (value === undefined) return fallback
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? value : fallback
  }
  const trimmed = value.trim()
  const match = trimmed.match(
    /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-zµ]*)$/i,
  )
  if (!match) return fallback
  const numericValue = Number(match[1])
  const unit = match[2].toLowerCase()
  const multiplier = Object.hasOwn(UNIT_TO_MM, unit)
    ? UNIT_TO_MM[unit]
    : undefined
  if (multiplier === undefined) return fallback
  const mmValue = numericValue * multiplier
  return Number.isFinite(mmValue) && mmValue > 0 ? mmValue : fallback
}

export const getViaDiameterDefaults = (pcbStyle?: PcbStyle) => {
  return {
    holeDiameter: parseDistance(
      pcbStyle?.viaHoleDiameter,
      DEFAULT_VIA_HOLE_DIAMETER,
    ),
    padDiameter: parseDistance(
      pcbStyle?.viaPadDiameter,
      DEFAULT_VIA_PAD_DIAMETER,
    ),
  }
}

export const getViaDiameterDefaultsWithOverrides = (
  overrides: { holeDiameter?: number; padDiameter?: number },
  pcbStyle?: PcbStyle,
) => {
  const defaults = getViaDiameterDefaults(pcbStyle)
  return {
    holeDiameter: overrides.holeDiameter ?? defaults.holeDiameter,
    padDiameter: overrides.padDiameter ?? defaults.padDiameter,
  }
}
