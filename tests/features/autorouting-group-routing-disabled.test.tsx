import { expect, test } from "bun:test"
import { Fragment } from "react"
import { createBasicAutorouter } from "tests/fixtures/createBasicAutorouter"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("group routingDisabled excludes its connections from phased and capacity autorouting while routing remaining board nets", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true

  circuit.add(
    <board width="40mm" height="30mm">
      <group routingDisabled>
        <chip
          name="U1"
          footprint="soic8"
          pcbX={-10}
          pcbY={0}
          connections={{
            pin1: ".R1 > .pin1",
            pin2: ".U1 > .pin3",
            pin4: "net.VCC",
          }}
        />
      </group>

      <resistor name="R1" resistance="1k" footprint="0402" pcbX={2} pcbY={6} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={10} pcbY={6} />
      <resistor name="R3" resistance="1k" footprint="0402" pcbX={2} pcbY={-6} />
      <resistor
        name="R4"
        resistance="1k"
        footprint="0402"
        pcbX={10}
        pcbY={-6}
      />

      <trace from=".U1 > .pin5" to=".R3 > .pin2" />
      <trace from=".R1 > .pin2" to="net.VCC" />
      <trace from=".R2 > .pin2" to="net.VCC" />
      <trace from=".R3 > .pin1" to=".R4 > .pin1" />

      <autoroutingphase phaseIndex={0} connections={[".R3 > .pin1"]} />
      <autoroutingphase phaseIndex={1} connections={[".R1 > .pin2"]} />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toHaveLength(0)

  const pcbTraces = circuit.db.pcb_trace.list()
  expect(pcbTraces).toHaveLength(2)

  const u1SourceComp = circuit.db.source_component.getWhere({ name: "U1" })
  expect(u1SourceComp).toBeDefined()
  const u1PcbComp = circuit.db.pcb_component.getWhere({
    source_component_id: u1SourceComp!.source_component_id,
  })
  expect(u1PcbComp).toBeDefined()
  const u1PcbPortIds = new Set(
    circuit.db.pcb_port
      .list()
      .filter((port) => port.pcb_component_id === u1PcbComp!.pcb_component_id)
      .map((port) => port.pcb_port_id),
  )
  expect(u1PcbPortIds.size).toBe(8)

  for (const pcbTrace of pcbTraces) {
    for (const point of pcbTrace.route) {
      if (point.route_type !== "wire") continue
      if (point.start_pcb_port_id) {
        expect(u1PcbPortIds.has(point.start_pcb_port_id)).toBe(false)
      }
      if (point.end_pcb_port_id) {
        expect(u1PcbPortIds.has(point.end_pcb_port_id)).toBe(false)
      }
    }
  }
})

test("autoroutingphase targeting connections on a routingDisabled group skips them without throwing", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true

  circuit.add(
    <board width="30mm" height="20mm" routeRemaining={false}>
      <group routingDisabled>
        <chip name="U1" footprint="soic8" pcbX={-6} pcbY={0} />
      </group>
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={4} pcbY={3} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={4} pcbY={-3} />

      <trace from=".U1 > .pin1" to=".R1 > .pin1" />
      <trace from=".R1 > .pin2" to=".R2 > .pin2" />

      <autoroutingphase
        phaseIndex={0}
        connections={[".U1 > .pin1", ".R1 > .pin2"]}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toHaveLength(0)
  expect(circuit.db.pcb_trace.list()).toHaveLength(1)
})

test("subcircuit child group with routingDisabled does not block parent board autorouting", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true

  circuit.add(
    <board width="30mm" height="20mm">
      <group name="disabledSub" subcircuit routingDisabled>
        <resistor
          name="R_IN1"
          resistance="1k"
          footprint="0402"
          pcbX={-8}
          pcbY={3}
        />
        <resistor
          name="R_IN2"
          resistance="1k"
          footprint="0402"
          pcbX={-8}
          pcbY={-3}
        />
        <trace from=".R_IN1 > .pin1" to=".R_IN2 > .pin1" />
      </group>

      <resistor name="R1" resistance="1k" footprint="0402" pcbX={6} pcbY={3} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={6} pcbY={-3} />
      <trace from=".R1 > .pin1" to=".R2 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toHaveLength(0)
  expect(circuit.db.pcb_trace.list()).toHaveLength(1)
})

test("routingDisabled group connections do not count toward the 50-connection preflight limit", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true

  const routedPhaseSizes: number[] = []
  const algorithmFn = createBasicAutorouter(async (input) => {
    routedPhaseSizes.push(input.connections.length)
    return input.connections.map((connection) => ({
      type: "pcb_trace" as const,
      pcb_trace_id: `${connection.name}_routed`,
      connection_name: connection.source_trace_id ?? connection.name,
      route: connection.pointsToConnect.map((point) => ({
        route_type: "wire" as const,
        x: point.x,
        y: point.y,
        width: 0.15,
        layer: point.layer,
      })),
    }))
  })

  const activePairs = Array.from({ length: 45 }, (_, i) => ({
    id: `active-${i}`,
    idx: i,
  }))
  const disabledPairs = Array.from({ length: 10 }, (_, i) => ({
    id: `disabled-${i}`,
    idx: i,
  }))

  circuit.add(
    <board
      width={75}
      height={40}
      autorouter={{ local: true, groupMode: "subcircuit", algorithmFn }}
    >
      {activePairs.map(({ id, idx }) => (
        <Fragment key={id}>
          <resistor
            name={`RA${idx}`}
            resistance="1k"
            footprint="0402"
            pcbX={(idx % 5) * 12 - 30}
            pcbY={Math.floor(idx / 5) * 3 - 14}
          />
          <resistor
            name={`RB${idx}`}
            resistance="1k"
            footprint="0402"
            pcbX={(idx % 5) * 12 - 25}
            pcbY={Math.floor(idx / 5) * 3 - 14}
          />
          <trace from={`.RA${idx} > .pin2`} to={`.RB${idx} > .pin1`} />
        </Fragment>
      ))}

      <group routingDisabled>
        {disabledPairs.map(({ id, idx }) => (
          <Fragment key={id}>
            <resistor
              name={`DA${idx}`}
              resistance="1k"
              footprint="0402"
              pcbX={28}
              pcbY={idx * 2 - 10}
            />
            <resistor
              name={`DB${idx}`}
              resistance="1k"
              footprint="0402"
              pcbX={33}
              pcbY={idx * 2 - 10}
            />
            <trace from={`.DA${idx} > .pin2`} to={`.DB${idx} > .pin1`} />
          </Fragment>
        ))}
      </group>
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toHaveLength(0)
  expect(routedPhaseSizes).toEqual([45])
  expect(circuit.db.pcb_trace.list()).toHaveLength(45)
})

test("sequential-trace mode also excludes non-subcircuit routingDisabled groups", async () => {
  const { circuit } = getTestFixture({
    platform: {
      allowLegacyAutorouters: true,
    },
  })
  circuit.schematicDisabled = true

  circuit.add(
    <board
      width="30mm"
      height="20mm"
      autorouter={{ local: true, groupMode: "sequential-trace" }}
    >
      <group routingDisabled>
        <chip name="U1" footprint="soic8" pcbX={-6} pcbY={0} />
      </group>
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={4} pcbY={3} />
      <resistor name="R2" resistance="1k" footprint="0402" pcbX={4} pcbY={-3} />

      <trace from=".U1 > .pin1" to=".R1 > .pin1" />
      <trace from=".R1 > .pin2" to=".R2 > .pin2" />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_trace.list()).toHaveLength(1)
})

test("traces from enabled pads to vias remain active when an unrelated group has routingDisabled", async () => {
  const { circuit } = getTestFixture()
  circuit.schematicDisabled = true

  circuit.add(
    <board width="30mm" height="20mm">
      <group routingDisabled>
        <resistor
          name="R_DISABLED"
          resistance="1k"
          footprint="0402"
          pcbX={-8}
          pcbY={4}
        />
        <trace from=".R_DISABLED > .pin1" to="net.VCC" />
      </group>

      <capacitor
        name="C1"
        capacitance="100nF"
        footprint="0402"
        pcbX={4}
        pcbY={0}
      />
      <via
        name="V1"
        pcbX={1}
        pcbY={0}
        fromLayer="top"
        toLayer="bottom"
        holeDiameter="0.3mm"
        outerDiameter="0.6mm"
        connectsTo="net.VCC"
      />
      <trace
        from=".C1 > .pin1"
        to=".V1 > .top"
        pcbPathRelativeTo=".C1 > .pin1"
        pcbPath={[".V1 > .top"]}
      />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={4} pcbY={-5} />
      <trace from=".C1 > .pin2" to=".R1 > .pin1" />
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_autorouting_error.list()).toHaveLength(0)
  expect(circuit.db.pcb_trace.list()).toHaveLength(2)
})
