import { expect, test } from "bun:test"
import { getPinNumberFromPinLabelsKey } from "lib/utils/schematic/getPinNumberFromPinLabelsKey"

test("pin label keys must refer to 1-indexed pin numbers", () => {
  expect(getPinNumberFromPinLabelsKey("pin1")).toBe(1)
  expect(getPinNumberFromPinLabelsKey("pin10")).toBe(10)
  expect(getPinNumberFromPinLabelsKey("1")).toBe(1)
  expect(getPinNumberFromPinLabelsKey("pin0")).toBeNull()
  expect(getPinNumberFromPinLabelsKey("0")).toBeNull()
  expect(getPinNumberFromPinLabelsKey("pin00")).toBeNull()
  expect(getPinNumberFromPinLabelsKey("pinA")).toBeNull()
})
