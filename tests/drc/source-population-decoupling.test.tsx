import { expect, test } from "bun:test"
import { checkSourceDecouplingCapacitors } from "@tscircuit/checks"
import type { Capacitor } from "lib/components/normal-components/Capacitor"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("source-only decoupling checks respect initial and updated population intent", async () => {
  const { circuit } = getTestFixture({ platform: { pcbDisabled: true } })
  circuit.add(
    <board>
      <chip
        name="U1"
        pinLabels={{ pin1: "VDD", pin2: "VSS" }}
        pinAttributes={{
          VDD: { shouldHaveDecouplingCapacitor: true },
          VSS: { requiresGround: true },
        }}
        schWidth={3}
        schHeight={2}
      />
      <capacitor
        name="C_DNP"
        capacitance="1uF"
        footprint="0402"
        doNotPlace
        schX={-3}
        schY={-2}
        connections={{ pin1: "U1.VDD", pin2: "U1.VSS" }}
      />
      <net name="GND" />
      <trace from="U1.VSS" to="net.GND" />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(
    circuit.db.source_component
      .list()
      .find((component) => component.name === "C_DNP"),
  ).toMatchObject({ do_not_place: true })
  expect(
    checkSourceDecouplingCapacitors(circuit.getCircuitJson()),
  ).toHaveLength(1)
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
  const capacitor = circuit.selectOne("capacitor") as Capacitor
  capacitor.setProps({ name: "C_DNP", capacitance: "1uF" })
  capacitor.updateSourceParentAttachment()
  expect(
    checkSourceDecouplingCapacitors(circuit.getCircuitJson()),
  ).toHaveLength(1)
  capacitor.setProps({ ...capacitor.props, doNotPlace: false })
  capacitor.updateSourceParentAttachment()
  expect(checkSourceDecouplingCapacitors(circuit.getCircuitJson())).toEqual([])
})
