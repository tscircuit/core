import { expect, test } from "bun:test"
import { parseSimulationGraphValue } from "lib/utils/simulation/parseSimulationGraphValue"

test("parseSimulationGraphValue parses scientific notation with optional SI prefixes", () => {
  expect(parseSimulationGraphValue("1e-3A")).toBeCloseTo(0.001, 12)
  expect(parseSimulationGraphValue("1e3V")).toBeCloseTo(1000, 12)
  expect(parseSimulationGraphValue("2.5e-2")).toBeCloseTo(0.025, 12)
  expect(parseSimulationGraphValue("1.5E+2mA")).toBeCloseTo(0.15, 12)
  expect(parseSimulationGraphValue("-3.2e-1V")).toBeCloseTo(-0.32, 12)
  expect(parseSimulationGraphValue("10mV")).toBeCloseTo(0.01, 12)
  expect(parseSimulationGraphValue("1kV")).toBeCloseTo(1000, 12)
  expect(parseSimulationGraphValue("0.5")).toBeCloseTo(0.5, 12)
  expect(parseSimulationGraphValue(undefined)).toBeUndefined()
  expect(parseSimulationGraphValue("")).toBeUndefined()
})
