import { expect, it } from "bun:test"
import { Transistor } from "lib/components/normal-components/Transistor"
import { InvalidProps } from "lib/errors/InvalidProps"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const unsupportedTypes = ["bjt", "jfet", "mosfet", "igbt"] as const

it("rejects unsupported transistor types with a clear message", () => {
  for (const type of unsupportedTypes) {
    let error: unknown
    try {
      new Transistor({ name: "Q_BAD", type })
    } catch (caughtError) {
      error = caughtError
    }

    expect(error).toBeInstanceOf(InvalidProps)
    const message = (error as InvalidProps).message
    expect(message).toContain(`Unsupported transistor type "${type}"`)
    expect(message).toContain('<transistor> only supports "npn" and "pnp"')
    expect(message).toContain("<mosfet>")
  }
})

it("does not render unsupported transistor types as a PNP BJT", () => {
  for (const type of unsupportedTypes) {
    const { circuit } = getTestFixture()
    circuit.add(
      <board width="10mm" height="10mm">
        <transistor
          name="Q1"
          type={type}
          connections={{
            gate: "net.G",
            source: "net.S",
            drain: "net.D",
          }}
        />
      </board>,
    )
    circuit.render()

    const failedComponents =
      circuit.db.source_failed_to_create_component_error.list()
    expect(failedComponents).toHaveLength(1)
    expect(failedComponents[0].message).toContain(
      `Unsupported transistor type "${type}"`,
    )
    expect(failedComponents[0].message).toContain("<mosfet>")

    expect(circuit.db.schematic_component.list()).toHaveLength(0)
    expect(
      circuit.db.source_component
        .list()
        .filter((c) => c.ftype === "simple_transistor"),
    ).toHaveLength(0)
    expect(circuit.db.source_trace_not_connected_error.list()).toHaveLength(0)
  }
})

it("continues to render supported npn and pnp transistor types", () => {
  for (const type of ["npn", "pnp"] as const) {
    const { circuit } = getTestFixture()
    circuit.add(
      <board width="10mm" height="10mm">
        <transistor name="Q1" type={type} />
      </board>,
    )
    circuit.render()

    expect(
      circuit.db.source_failed_to_create_component_error.list(),
    ).toHaveLength(0)
    expect(
      circuit.db.source_component
        .list()
        .filter((c) => c.ftype === "simple_transistor"),
    ).toHaveLength(1)
    expect(circuit.db.schematic_component.list()[0]?.symbol_name).toContain(
      `${type}_bipolar_transistor`,
    )
  }
})
