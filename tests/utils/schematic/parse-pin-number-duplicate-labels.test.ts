import { expect, test } from "bun:test"
import { parsePinNumberFromLabelsOrThrow } from "../../../lib/utils/schematic/parsePinNumberFromLabelsOrThrow"

test("duplicate pin labels throw only when the selection is ambiguous", () => {
  const pinLabels = {
    pin2: "VCC",
    pin4: "GND",
    pin8: "GND",
    pin16: "GND",
  }
  expect(parsePinNumberFromLabelsOrThrow("VCC", pinLabels)).toBe(2)
  expect(parsePinNumberFromLabelsOrThrow("pin8", pinLabels)).toBe(8)
  expect(parsePinNumberFromLabelsOrThrow("16", pinLabels)).toBe(16)
  expect(() => parsePinNumberFromLabelsOrThrow("GND", pinLabels)).toThrow(
    'Ambiguous pin label "GND"; use a pin number: pin4, pin8, pin16.',
  )
  expect(() =>
    parsePinNumberFromLabelsOrThrow("GND", { A1: "GND", A2: "GND" }),
  ).toThrow('Ambiguous pin label "GND"; use a physical ball name: A1, A2.')
})
