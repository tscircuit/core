import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

/**
 * U1.pin1 is already on net.DP through its `connections`. A netlabel that
 * names the same pin and the same net adds a second source trace for that
 * connection, so the bus cannot tell which trace "U1.pin1" means.
 */
test("repro: a netlabel on a bus pin that is already on the net stops the build", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="10mm" routingDisabled>
      <schematictext
        text="U1.pin1 is on net DP. The DP label names the same pin and net."
        schX={0}
        schY={1.6}
        fontSize={0.12}
      />
      <chip
        name="U1"
        footprint="soic8"
        pcbX={-5}
        schX={-2}
        connections={{ pin1: "net.DP", pin2: "net.DM" }}
      />
      <chip
        name="U2"
        footprint="soic8"
        pcbX={5}
        schX={2}
        connections={{ pin1: "net.DP", pin2: "net.DM" }}
      />
      <netlabel
        net="DP"
        connectsTo="U1.pin1"
        schX={-3.4}
        schY={0.8}
        anchorSide="right"
      />
      <bus name="PAIR" connections={["U1.pin1", "U1.pin2"]} />
    </board>,
  )

  // BUG: the build stops. Without the netlabel the same board builds.
  await expect(circuit.renderUntilSettled()).rejects.toThrow(
    'Trace name or port selector "U1.pin1" matches multiple source traces in bus "PAIR"',
  )

  // BUG: U1.pin1 is connected to net.DP twice. Expected one trace per pin.
  expect(
    circuit.db.source_trace
      .list()
      .map((sourceTrace) => sourceTrace.display_name),
  ).toMatchInlineSnapshot(`
    [
      ".U1 > .pin1 to net.DP",
      ".U1 > .pin2 to net.DM",
      ".U2 > .pin1 to net.DP",
      ".U2 > .pin2 to net.DM",
      "U1.pin1 to net.DP",
    ]
  `)
})
