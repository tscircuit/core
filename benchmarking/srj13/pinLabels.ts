export function pinLabels(count: number): Record<string, string> {
  return Object.fromEntries(
    Array.from({ length: count }, (_, i) => [`pin${i + 1}`, `P${i + 1}`]),
  )
}
