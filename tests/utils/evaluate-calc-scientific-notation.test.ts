import { expect, test } from "bun:test"
import { evaluateCalcString } from "lib/utils/evaluateCalcString"

test("evaluateCalcString parses scientific notation with optional units", () => {
  expect(evaluateCalcString("1e-3", { knownVariables: {} })).toBeCloseTo(
    0.001,
    12,
  )
  expect(evaluateCalcString("1e3mm", { knownVariables: {} })).toBeCloseTo(
    1000,
    12,
  )
  expect(evaluateCalcString("2.5E-1 + 1", { knownVariables: {} })).toBeCloseTo(
    1.25,
    12,
  )
  expect(
    evaluateCalcString("calc(1e-2 + 2)", { knownVariables: {} }),
  ).toBeCloseTo(2.01, 12)
  expect(evaluateCalcString("1.5e+2", { knownVariables: {} })).toBeCloseTo(
    150,
    12,
  )
  expect(() => evaluateCalcString("1em", { knownVariables: {} })).toThrow(
    'Unknown unit: "em"',
  )
})
