import type { DatasheetProps } from "@tscircuit/props"
type AxisInput = DatasheetProps["plot"]["xAxis"]

/** Pick a human-readable linear tick interval from the 1, 2, 5 decade series. */
export function resolveAxis(axis: AxisInput, values: number[]) {
  let lo = axis.domain?.[0] ?? values.reduce((a, b) => Math.min(a, b), Infinity)
  let hi =
    axis.domain?.[1] ?? values.reduce((a, b) => Math.max(a, b), -Infinity)
  if (lo === hi) {
    const pad = Math.abs(lo) * 0.05 || 1
    lo = Math.max(-Number.MAX_VALUE, lo - pad)
    hi = Math.min(Number.MAX_VALUE, hi + pad)
  }
  const span = hi - lo
  if (!Number.isFinite(span))
    throw new Error(`Range on "${axis.label}" is too wide for a linear axis`)
  const rough = span / 4
  const decade = 10 ** Math.floor(Math.log10(rough))
  const step = ([1, 2, 5, 10].find((n) => n * decade >= rough) ?? 10) * decade
  let domain: [number, number] = [lo, hi]
  let ticks = axis.ticks
  if (
    step > 0 &&
    Number.isSafeInteger(Math.floor(lo / step)) &&
    Number.isSafeInteger(Math.ceil(hi / step))
  ) {
    // Clean decimal noise only when rounding preserves precision at this interval.
    const clean = (value: number) => {
      const rounded = Number(value.toPrecision(15))
      return Math.abs(rounded - value) < step * 1e-8 ? rounded : value
    }
    const first = axis.domain
      ? Math.ceil(lo / step - 1e-12)
      : Math.floor(lo / step)
    const last = axis.domain
      ? Math.floor(hi / step + 1e-12)
      : Math.ceil(hi / step)
    const regular = Array.from(
      { length: Math.max(0, last - first + 1) },
      (_, i) => clean((first + i) * step),
    ).filter(Number.isFinite)
    if (regular.length >= 2) {
      if (!axis.domain)
        domain = [
          Math.min(lo, regular[0]),
          Math.max(hi, regular[regular.length - 1]),
        ]
      ticks ??= regular.filter((t) => t >= domain[0] && t <= domain[1])
    }
  }
  if (!ticks || ticks.length < 2) ticks = [...domain]
  if (
    ticks.some(
      (n, i) => n < domain[0] || n > domain[1] || (i > 0 && n <= ticks[i - 1]),
    )
  ) {
    throw new Error(
      `Ticks on "${axis.label}" must increase within the axis limits`,
    )
  }
  return { label: axis.label, domain, ticks }
}
