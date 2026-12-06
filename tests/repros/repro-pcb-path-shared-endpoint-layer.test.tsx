import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("manual pcbPath selects shared endpoint layer regardless of endpoint order", async () => {
  for (const reverse of [false, true]) {
    const { circuit } = getTestFixture()

    circuit.add(
      <board width={10} height={10} layers={2} schematicDisabled>
        <net name="SIGNAL" />
        <chip
          name="J1"
          pcbX={-2}
          pinLabels={{ pin1: ["SIGNAL"] }}
          footprint={
            <footprint>
              <platedhole
                portHints={["1"]}
                shape="circle"
                outerDiameter={1.4}
                holeDiameter={0.8}
              />
            </footprint>
          }
        />
        <via
          name="V1"
          pcbX={2}
          holeDiameter={0.3}
          outerDiameter={0.6}
          fromLayer="top"
          toLayer="bottom"
          connectsTo="net.SIGNAL"
        />
        <trace from="J1.pin1" to="net.SIGNAL" />
        <trace
          name="PATH"
          from={reverse ? ".V1 > .bottom" : "J1.pin1"}
          to={reverse ? "J1.pin1" : ".V1 > .bottom"}
          pcbPath={[{ x: reverse ? -2 : 2, y: 1 }]}
          thickness={0.25}
        />
      </board>,
    )

    await circuit.renderUntilSettled()

    const sourceTrace = circuit.db.source_trace
      .list()
      .find((t) => t.name === "PATH")
    expect(sourceTrace).toBeDefined()

    const pcbTrace = circuit.db.pcb_trace
      .list()
      .find((t) => t.source_trace_id === sourceTrace!.source_trace_id)
    expect(pcbTrace).toBeDefined()

    const wireLayers = [
      ...new Set(
        pcbTrace!.route
          .filter((pt) => pt.route_type === "wire")
          .map((pt) => pt.layer),
      ),
    ]
    expect(wireLayers).toEqual(["bottom"])

    if (!reverse) {
      await expect(circuit).toMatchPcbSnapshot(import.meta.path)
    }
  }
})

test("manual pcbPath selects inner copper layer from explicit inner-layer endpoint in both orders", async () => {
  for (const reverse of [false, true]) {
    const { circuit } = getTestFixture()

    circuit.add(
      <board width={10} height={10} layers={4} schematicDisabled>
        <net name="SIGNAL" />
        <chip
          name="J1"
          pcbX={-2}
          pinLabels={{ pin1: ["SIGNAL"] }}
          footprint={
            <footprint>
              <platedhole
                portHints={["1"]}
                shape="circle"
                outerDiameter={1.4}
                holeDiameter={0.8}
              />
            </footprint>
          }
        />
        <chip
          name="U2"
          pcbX={2}
          pinLabels={{ pin1: ["SIGNAL"] }}
          footprint={
            <footprint>
              <smtpad
                portHints={["1"]}
                shape="rect"
                width={0.6}
                height={0.6}
                layer="inner2"
              />
            </footprint>
          }
        />
        <trace
          name="INNER_PATH"
          from={reverse ? "U2.pin1" : "J1.pin1"}
          to={reverse ? "J1.pin1" : "U2.pin1"}
          pcbPath={[{ x: reverse ? -2 : 2, y: 1 }]}
          thickness={0.2}
        />
      </board>,
    )

    await circuit.renderUntilSettled()

    const sourceTrace = circuit.db.source_trace
      .list()
      .find((t) => t.name === "INNER_PATH")
    const pcbTrace = circuit.db.pcb_trace
      .list()
      .find((t) => t.source_trace_id === sourceTrace!.source_trace_id)
    const wireLayers = [
      ...new Set(
        pcbTrace!.route
          .filter((pt) => pt.route_type === "wire")
          .map((pt) => pt.layer),
      ),
    ]
    expect(wireLayers).toEqual(["inner2"])
  }
})

test("manual pcbPaths selects shared endpoint layer for selector endpoints and free junctions", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={12} height={10} layers={2} schematicDisabled>
      <net name="SIGNAL" />
      <chip
        name="J1"
        pcbX={-3}
        pinLabels={{ pin1: ["SIGNAL"] }}
        footprint={
          <footprint>
            <platedhole
              portHints={["1"]}
              shape="circle"
              outerDiameter={1.4}
              holeDiameter={0.8}
            />
          </footprint>
        }
      />
      <via
        name="V1"
        pcbX={3}
        holeDiameter={0.3}
        outerDiameter={0.6}
        fromLayer="top"
        toLayer="bottom"
        connectsTo="net.SIGNAL"
      />
      <trace
        path={[".J1 > .pin1", ".V1 > .bottom"]}
        pcbPathRelativeTo=".J1 > .pin1"
        pcbPaths={[
          [".J1 > .pin1", { x: 2, y: 1 }, ".V1 > .bottom"],
          [{ x: 0, y: 1 }, ".V1 > .bottom"],
        ]}
        thickness={0.25}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const pcbTraces = circuit.db.pcb_trace.list()
  expect(pcbTraces).toHaveLength(2)
  for (const pcbTrace of pcbTraces) {
    const wireLayers = [
      ...new Set(
        pcbTrace.route
          .filter((pt) => pt.route_type === "wire")
          .map((pt) => pt.layer),
      ),
    ]
    expect(wireLayers).toEqual(["bottom"])
  }
})

test("manual pcbPath preserves pre-via copper layer when an explicit via transitions to bottom", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width={14} height={10} layers={2} schematicDisabled>
      <chip
        name="J1"
        pcbX={-2}
        footprint={
          <footprint>
            <platedhole
              portHints={["1"]}
              shape="circle"
              outerDiameter={1.4}
              holeDiameter={0.8}
            />
          </footprint>
        }
      />
      <resistor
        name="R1"
        resistance="10k"
        footprint="0402"
        pcbX={4}
        layer="bottom"
      />
      <trace
        from=".J1 > .pin1"
        to=".R1 > .pin2"
        pcbPathRelativeTo=".J1 > .pin1"
        pcbPath={[{ x: 2, y: 0, via: true, toLayer: "bottom" }]}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_trace_error.list()).toHaveLength(0)
  const pcbTrace = circuit.db.pcb_trace.list()[0]
  expect(pcbTrace).toBeDefined()
  const wireLayers = pcbTrace!.route
    .filter((pt) => pt.route_type === "wire")
    .map((pt) => pt.layer)
  expect(wireLayers).toEqual(["top", "bottom"])
})
