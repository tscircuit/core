const PIN_LABELS_KEY_RE = /^(?:pin)?(\d+)$/

export const getPinNumberFromPinLabelsKey = (pinKey: string): number | null => {
  const match = pinKey.match(PIN_LABELS_KEY_RE)
  if (!match) return null
  const pinNumber = Number.parseInt(match[1], 10)
  // Pins are 1-indexed; keys like "pin0" or "0" are not valid pin numbers.
  if (pinNumber < 1) return null
  return pinNumber
}
