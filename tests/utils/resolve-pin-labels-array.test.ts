import { expect, test } from "bun:test"
import { parsePinNumberFromLabelsOrThrow } from "lib/utils/schematic/parsePinNumberFromLabelsOrThrow"
import {
  getNumericPinLabels,
  resolvePinLabels,
} from "lib/utils/schematic/resolvePinLabels"

test("array pin labels map to one-based pin numbers", () => {
  const pinLabels = ["VCC", "GND", "IO0"]

  expect(
    resolvePinLabels(pinLabels).map(({ pinNumber, labels }) => [
      pinNumber,
      labels,
    ]),
  ).toEqual([
    [1, ["VCC"]],
    [2, ["GND"]],
    [3, ["IO0"]],
  ])
  expect(getNumericPinLabels(pinLabels)).toEqual({
    pin1: "VCC",
    pin2: "GND",
    pin3: "IO0",
  })
  expect(parsePinNumberFromLabelsOrThrow("IO0", pinLabels)).toBe(3)
})
