import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import type { AnyCircuitElement } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const createSupplier0603CircuitJson = ({
  partNumber,
  padHalfPitch,
  courtyardWidth = 2.7,
  courtyardHeight = 1.35,
}: {
  partNumber: string
  padHalfPitch: number
  courtyardWidth?: number
  courtyardHeight?: number
}): AnyCircuitElement[] => [
  {
    type: "source_component",
    source_component_id: `supplier_${partNumber}`,
    name: partNumber,
    ftype: "simple_chip",
  },
  {
    type: "pcb_smtpad",
    pcb_smtpad_id: `pad_1_${partNumber}`,
    shape: "rect",
    layer: "top",
    x: -padHalfPitch,
    y: 0,
    width: 0.8,
    height: 0.95,
    port_hints: ["1"],
  },
  {
    type: "pcb_smtpad",
    pcb_smtpad_id: `pad_2_${partNumber}`,
    shape: "rect",
    layer: "top",
    x: padHalfPitch,
    y: 0,
    width: 0.8,
    height: 0.95,
    port_hints: ["2"],
  },
  {
    type: "pcb_courtyard_rect",
    pcb_courtyard_rect_id: `courtyard_${partNumber}`,
    pcb_component_id: "",
    layer: "top",
    center: { x: 0, y: 0 },
    width: courtyardWidth,
    height: courtyardHeight,
  },
]

test("0603 passives with JLCPCB pitch differences do not warn when courtyard area covers reference", async () => {
  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async ({ supplierPartNumber }) => {
      if (supplierPartNumber === "C25804") {
        return createSupplier0603CircuitJson({
          partNumber: "C25804",
          padHalfPitch: 0.753,
        })
      }
      if (supplierPartNumber === "C14663") {
        return createSupplier0603CircuitJson({
          partNumber: "C14663",
          padHalfPitch: 0.7,
        })
      }
      return undefined
    },
  }

  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" partsEngine={partsEngine} routingDisabled>
      <resistor
        name="R1"
        resistance="10k"
        footprint="0603"
        supplierPartNumbers={{ jlcpcb: ["C25804"] }}
      />
      <capacitor
        name="C1"
        capacitance="100nF"
        footprint="0603"
        pcbX={5}
        supplierPartNumbers={{ jlcpcb: ["C14663"] }}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(0)
})

test("still warns when pin pitch differs and local courtyard has less area than reference", async () => {
  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async () =>
      createSupplier0603CircuitJson({
        partNumber: "C25804",
        padHalfPitch: 0.753,
        courtyardWidth: 3.2,
        courtyardHeight: 1.8,
      }),
  }

  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" partsEngine={partsEngine} routingDisabled>
      <resistor
        name="R1"
        resistance="10k"
        footprint="0603"
        supplierPartNumbers={{ jlcpcb: ["C25804"] }}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toContain("less area than the jlcpcb:C25804")
})
