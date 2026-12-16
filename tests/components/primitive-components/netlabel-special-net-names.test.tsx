import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("netlabel renders a slash net name and connects to its pin", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <resistor name="R1" resistance="1k" footprint="0402" />
      <netlabel
        net="A/B"
        connectsTo={[".R1 .pin1"]}
        schX={2}
        schY={2}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const net = circuit.db.source_net.list().find((n) => n.name === "A/B")
  expect(net).toBeDefined()

  const labels = circuit.db.schematic_net_label.list()
  expect(labels).toHaveLength(1)
  expect(labels[0]).toMatchObject({
    text: "A/B",
    source_net_id: net!.source_net_id,
  })

  const traces = circuit.db.source_trace.list()
  expect(traces).toHaveLength(1)
  expect(traces[0]?.connected_source_net_ids).toContain(net!.source_net_id)
  expect(traces[0]?.connected_source_port_ids).toHaveLength(1)
})

test("netlabel accepts special characters in literal net names", async () => {
  for (const netName of ["A/B", "A B", "A[B]", "A:B", "A(1)"]) {
    const { circuit } = getTestFixture()

    circuit.add(
      <board width="20mm" height="20mm" routingDisabled>
        <netlabel net={netName} schX={2} schY={2} />
      </board>,
    )

    await circuit.renderUntilSettled()

    expect(
      circuit.db.source_net.list().some((n) => n.name === netName),
    ).toBe(true)
    const labels = circuit.db.schematic_net_label.list()
    expect(labels).toHaveLength(1)
    expect(labels[0]?.text).toBe(netName)
    expect(labels[0]?.source_net_id).toBeDefined()
  }
})

test("netlabels with special names reuse the same source net", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <resistor name="R1" resistance="1k" footprint="0402" />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={4} />
      <netlabel net="A/B" connectsTo={[".R1 .pin1"]} schX={2} schY={2} />
      <netlabel net="A/B" connectsTo={[".R2 .pin1"]} schX={2} schY={4} />
    </board>,
  )

  await circuit.renderUntilSettled()

  const nets = circuit.db.source_net.list().filter((n) => n.name === "A/B")
  expect(nets).toHaveLength(1)
  const labels = circuit.db.schematic_net_label.list()
  expect(labels).toHaveLength(2)
  expect(
    labels.every((label) => label.source_net_id === nets[0]!.source_net_id),
  ).toBe(true)
})

test("netlabel rejects empty net names with a readable validation error", async () => {
  for (const net of ["", "   "]) {
    const { circuit } = getTestFixture()

    circuit.add(
      <board width="20mm" height="20mm" routingDisabled>
        <netlabel net={net} schX={2} schY={2} />
      </board>,
    )

    await circuit.renderUntilSettled()

    const errors = circuit
      .getCircuitJson()
      .filter(
        (element) => element.type === "source_failed_to_create_component_error",
      )
    expect(errors).toHaveLength(1)
    expect(errors[0]?.message).toContain("Net name cannot be empty")
    expect(circuit.db.schematic_net_label.list()).toHaveLength(0)
  }
})
