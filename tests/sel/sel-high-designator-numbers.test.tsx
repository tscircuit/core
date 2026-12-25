import { expect, test } from "bun:test"
import type { ChipProps } from "@tscircuit/props"
import { sel } from "lib/sel"

const pinLabels = {
  pin1: "VIN",
  pin2: "VOUT",
  pin3: "GND",
} as const

const TPSChip = (props: ChipProps<typeof pinLabels>) => (
  <chip {...props} pinLabels={pinLabels} />
)

test("sel supports designator numbers above 40 for chip-typed and conventional references", () => {
  expect(sel.U501(TPSChip).VIN).toBe(".U501 > .VIN")
  expect(sel.U501(TPSChip).VOUT).toBe(".U501 > .VOUT")
  // @ts-expect-error - invalid pin on typed chip above 40
  expect(sel.U501(TPSChip).DOES_NOT_EXIST).toBe(".U501 > .DOES_NOT_EXIST")

  expect(sel.U501.VIN).toBe(".U501 > .VIN")
  expect(sel.U501<"CUSTOM_PIN">().CUSTOM_PIN.toString()).toBe(
    ".U501 > .CUSTOM_PIN",
  )
  // @ts-expect-error - invalid generic pin on U501
  sel.U501<"CUSTOM_PIN">().WRONG_PIN

  expect(sel.R535.pin1).toBe(".R535 > .pin1")
  expect(sel.F100.pin2).toBe(".F100 > .pin2")
  expect(sel.C403.pos).toBe(".C403 > .pos")
  expect(sel.L100.neg).toBe(".L100 > .neg")
  expect(sel.LED50.anode).toBe(".LED50 > .anode")
  expect(sel.D99.cathode).toBe(".D99 > .cathode")
  expect(sel.Y50.pin1).toBe(".Y50 > .pin1")
  expect(sel.B100.pos).toBe(".B100 > .pos")
  expect(sel.Q120.gate).toBe(".Q120 > .gate")
  expect(sel.SW100.pin3).toBe(".SW100 > .pin3")
  expect(sel.J50(TPSChip).VIN).toBe(".J50 > .VIN")
  expect(sel.JP100.pin1).toBe(".JP100 > .pin1")
  expect(sel.CN50.pin1).toBe(".CN50 > .pin1")
  expect(sel.TP200.pin1).toBe(".TP200 > .pin1")
  expect(sel.subcircuit.S100.U501.VIN).toBe("subcircuit.S100 > .U501 > .VIN")
  expect(sel.net.GPIO100).toBe("net.GPIO100")

  // @ts-expect-error - resistor above 40 still rejects invalid pins
  const invalidR = sel.R535.pin3
  // @ts-expect-error - connector above 40 still rejects invalid pin numbers
  const invalidCN = sel.CN50.pin101
  // @ts-expect-error - unknown prefix above 40 still fails
  const invalidPrefix = sel.ASDF501.pin1
  expect([invalidR, invalidCN, invalidPrefix]).toBeDefined()
})
