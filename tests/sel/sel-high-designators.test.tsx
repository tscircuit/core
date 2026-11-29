import type { ChipProps } from "@tscircuit/props"
import { expect, test } from "bun:test"
import { sel } from "lib/sel"

const pinLabels = {
  pin1: "VIN",
  pin2: "VOUT",
  pin3: "EN",
  pin4: "GND",
} as const

const PowerChip = (props: ChipProps<typeof pinLabels>) => (
  <chip {...props} pinLabels={pinLabels} />
)

test("sel supports chip-typed and conventional references above 40", () => {
  expect(sel.U501(PowerChip).VIN).toBe(".U501 > .VIN")
  expect(sel.U501(PowerChip).VOUT).toBe(".U501 > .VOUT")
  expect(sel.U501.VIN).toBe(".U501 > .VIN")
  expect(sel.U501<"CUSTOM_PIN">().CUSTOM_PIN.toString()).toBe(
    ".U501 > .CUSTOM_PIN",
  )

  // @ts-expect-error - non-existent pin on chip-typed reference above 40
  sel.U501(PowerChip).DOES_NOT_EXIST

  // @ts-expect-error - non-existent pin on conventional reference above 40
  sel.U501.DOES_NOT_EXIST
})

test("sel supports passive, semiconductor, connector, switch, testpoint, and subcircuit designators above 40", () => {
  expect(sel.R535.pin1).toBe(".R535 > .pin1")
  expect(sel.F101.pos).toBe(".F101 > .pos")
  expect(sel.C403.anode).toBe(".C403 > .anode")
  expect(sel.L205.pin2).toBe(".L205 > .pin2")
  expect(sel.D301.cathode).toBe(".D301 > .cathode")
  expect(sel.LED100.anode).toBe(".LED100 > .anode")
  expect(sel.Y200.pin1).toBe(".Y200 > .pin1")
  expect(sel.B42.pos).toBe(".B42 > .pos")
  expect(sel.SW100.side1).toBe(".SW100 > .side1")
  expect(sel.Q201.gate).toBe(".Q201 > .gate")
  expect(sel.J100(PowerChip).VIN).toBe(".J100 > .VIN")
  expect(sel.JP200.pin1).toBe(".JP200 > .pin1")
  expect(sel.CN300.pin10).toBe(".CN300 > .pin10")
  expect(sel.TP105.pin1).toBe(".TP105 > .pin1")
  expect(sel.subcircuit.S100.U501.VIN).toBe("subcircuit.S100 > .U501 > .VIN")

  // @ts-expect-error - invalid pin on resistor above 40
  sel.R535.pin3

  // @ts-expect-error - invalid designator prefix still rejected
  sel.ASDF501.pin1
})
