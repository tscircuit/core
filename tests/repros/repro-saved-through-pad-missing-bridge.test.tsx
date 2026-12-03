import { expect, test } from "bun:test"
import type { ReactNode } from "react"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

async function replay(bridge?: ReactNode, layers: 2 | 4 = 2) {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={12}
      height={8}
      layers={layers}
      allowBlindAndBuriedVias={layers === 4}
      routeRemaining={false}
      schematicDisabled
    >
      <testpoint name="A" footprintVariant="pad" pcbX={-4} />
      <testpoint name="B" footprintVariant="pad" pcbX={4} layer="bottom" />
      <pcbnotetext text="A on top, B on bottom" pcbY={2.8} fontSize={0.48} />
      {bridge ?? (
        <pcbnotetext text="No via or plated hole" pcbY={-2.8} fontSize={0.48} />
      )}
      <trace from="A.1" to="B.1" routingPhaseIndex={0} />
      <autoroutingphase
        phaseIndex={0}
        pcbTracePaths={[
          {
            connection: "A.1",
            route: [
              { route_type: "wire", x: -4, y: 0, width: 0.25, layer: "top" },
              {
                route_type: "through_pad",
                start: { x: -0.5, y: 0 },
                end: { x: 0.5, y: 0 },
                start_layer: "top",
                end_layer: "bottom",
                width: 0.25,
              },
              { route_type: "wire", x: 4, y: 0, width: 0.25, layer: "bottom" },
            ],
          },
        ]}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  return circuit
}

test("a saved through_pad needs one bridge touching both ends on the requested layers", async () => {
  const plated = await replay(
    <>
      <pinheader name="J" pinCount={1} />
      <trace from="A.1" to="J.1" routingPhaseIndex={0} />
    </>,
  )
  const through = await replay(<via outerDiameter={1.2} netIsAssignable />)
  for (const circuit of [plated, through]) {
    expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
    expect(circuit.db.pcb_trace.list()).toHaveLength(1)
  }

  const missing = await replay()
  expect(missing.db.pcb_plated_hole.list()).toHaveLength(0)
  expect(missing.db.pcb_via.list()).toHaveLength(0)
  const shifted = await replay(
    <via pcbX={0.5} outerDiameter={1.2} netIsAssignable />,
  )
  const blind = await replay(
    <via
      fromLayer="top"
      toLayer="inner1"
      outerDiameter={1.2}
      netIsAssignable
    />,
    4,
  )
  for (const circuit of [missing, shifted, blind]) {
    expect(circuit.db.pcb_autorouting_error.list()).toMatchObject([
      { message: expect.stringContaining("requires a plated hole or via") },
    ])
    expect(circuit.db.pcb_trace.list()).toHaveLength(0)
  }
  await expect(missing).toMatchPcbSnapshot(import.meta.path)
})
