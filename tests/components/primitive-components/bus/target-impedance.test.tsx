import { expect, test } from "bun:test"
import type { BusProps } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("exports bus targetImpedance and bounds to source_bus in Circuit JSON", async () => {
  const cases: {
    props: Partial<BusProps>
    expected: {
      target_impedance?: number
      target_impedance_min?: number
      target_impedance_max?: number
    }
  }[] = [
    {
      props: { targetImpedance: "50ohm" },
      expected: {
        target_impedance: 50,
        target_impedance_min: undefined,
        target_impedance_max: undefined,
      },
    },
    {
      props: { targetImpedance: 75 },
      expected: {
        target_impedance: 75,
        target_impedance_min: undefined,
        target_impedance_max: undefined,
      },
    },
    {
      props: { targetImpedance: "50ohm ±5ohm" },
      expected: {
        target_impedance: 50,
        target_impedance_min: 45,
        target_impedance_max: 55,
      },
    },
    {
      props: {
        targetImpedance: "50ohm",
        targetImpedanceMin: "45ohm",
        targetImpedanceMax: "55ohm",
      },
      expected: {
        target_impedance: 50,
        target_impedance_min: 45,
        target_impedance_max: 55,
      },
    },
    {
      props: {
        targetImpedanceMin: "45ohm",
        targetImpedanceMax: "55ohm",
      },
      expected: {
        target_impedance: undefined,
        target_impedance_min: 45,
        target_impedance_max: 55,
      },
    },
    {
      props: {},
      expected: {
        target_impedance: undefined,
        target_impedance_min: undefined,
        target_impedance_max: undefined,
      },
    },
  ]

  for (const { props, expected } of cases) {
    const { circuit } = getTestFixture()
    circuit.add(
      <board
        width="30mm"
        height="20mm"
        layers={4}
        thickness="1.6mm"
        fabricatorPreset="jlcpcb_standard"
        routingDisabled
        schematicDisabled
      >
        <resistor name="R1" resistance="50" footprint="0402" pcbX={-10} />
        <resistor name="R2" resistance="50" footprint="0402" pcbX={10} />
        <trace
          name="RF"
          from="R1.pin2"
          to="R2.pin1"
          thickness="0.35mm"
          pcbStraightLine
        />
        <bus name="RF_BUS" connections={["RF"]} {...props} />
      </board>,
    )

    await circuit.renderUntilSettled()

    const [sourceBus] = circuit.db.source_bus.list()
    expect(sourceBus).toBeDefined()
    expect(sourceBus.name).toBe("RF_BUS")
    expect(sourceBus.target_impedance).toBe(expected.target_impedance)
    expect(sourceBus.target_impedance_min).toBe(expected.target_impedance_min)
    expect(sourceBus.target_impedance_max).toBe(expected.target_impedance_max)
  }
})

test("emits unverified physical_impedance DRC warning for a bounded bus impedance target", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width="30mm"
      height="20mm"
      layers={4}
      thickness="1.6mm"
      fabricatorPreset="jlcpcb_standard"
      schematicDisabled
    >
      <resistor name="R1" resistance="50" footprint="0402" pcbX={-10} />
      <resistor name="R2" resistance="50" footprint="0402" pcbX={10} />
      <trace
        name="RF"
        from="R1.pin2"
        to="R2.pin1"
        thickness="0.35mm"
        pcbStraightLine
      />
      <bus name="RF_BUS" connections={["RF"]} targetImpedance="50ohm ±5ohm" />
    </board>,
  )

  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const sourceBus = circuitJson.find(
    (element) => element.type === "source_bus" && element.name === "RF_BUS",
  )
  expect(sourceBus).toMatchObject({
    type: "source_bus",
    name: "RF_BUS",
    target_impedance: 50,
    target_impedance_min: 45,
    target_impedance_max: 55,
  })
  const warnings = circuitJson.filter(
    (element) =>
      element.type === "pcb_bus_routing_constraint_warning" &&
      element.routing_rule === "physical_impedance",
  )
  expect(warnings).toHaveLength(1)
})
