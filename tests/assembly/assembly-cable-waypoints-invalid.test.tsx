import { expect, test } from "bun:test"
import { assembly } from "lib"
import { AssemblyCable } from "lib/components/primitive-components/AssemblyCable"
import { resolveAssemblyCable } from "lib/components/primitive-components/resolve-assembly-cable"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("authored waypoints reject coincident points and reversing bends", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <assembly.device>
      <board width={50} height={30} thickness={1.6} routingDisabled>
        <connector
          name="J1"
          standard="jst_ph"
          pinCount={3}
          footprint="jst3_ph"
          pcbX={-20}
        />
        <connector
          name="J2"
          standard="jst_ph"
          pinCount={3}
          footprint="jst3_ph"
          pcbX={20}
        />
      </board>
      <assembly.cable
        name="HARNESS"
        from=".J1"
        to=".J2"
        waypointAnchor="start"
        waypointAxisOrientation="board_at_start"
        waypoints={[{ x: 20, y: 20, z: 30 }]}
      />
    </assembly.device>,
  )
  await circuit.renderUntilSettled()
  const rendered = circuit.db.cad_cable.list()[0]!
  const tangentHeight =
    rendered.path![1]!.z - rendered.from_connector_pin1_position!.z
  const harness = circuit.selectOne(".HARNESS")
  if (!(harness instanceof AssemblyCable)) throw new Error("Missing cable")
  harness.setProps({
    ...harness.props,
    waypoints: [
      { x: 0, y: 20, z: 30 },
      { x: 0, y: 20, z: 30 },
    ],
  })
  expect(() => resolveAssemblyCable(harness)).toThrow(
    'assembly.cable "HARNESS" waypoints must leave distinct consecutive path points',
  )
  harness.setProps({
    ...harness.props,
    waypoints: [
      { x: 0.1, y: 0.2, z: 20.3 },
      { x: 0.4, y: 0.8, z: 21.2 },
      { x: 0.2, y: 0.4, z: 20.6 },
    ],
  })
  expect(() => resolveAssemblyCable(harness)).toThrow(
    'assembly.cable "HARNESS" waypoints must not reverse direction',
  )
  harness.setProps({
    ...harness.props,
    waypoints: [
      { x: 0.5209445330007908, y: 0, z: 3.9955767409633762 },
      { x: 9.137991233038413, y: 0, z: -1.0785247725432971 },
    ],
  })
  expect(() => resolveAssemblyCable(harness)).toThrow(
    'assembly.cable "HARNESS" smooth curve must not reverse direction',
  )
  harness.setProps({
    ...harness.props,
    waypoints: [
      // Input knots clear the 1e-6 separation guard, but the near-reversing
      // cubic still collapses two samples below the path schema's 1e-8 limit.
      { x: 1.1e-11, y: 0, z: tangentHeight - 1.1e-6 },
      { x: 1.1e-11, y: 0, z: tangentHeight - 1 },
    ],
  })
  expect(() => resolveAssemblyCable(harness)).toThrow(
    'assembly.cable "HARNESS" waypoints produce invalid curve points',
  )
})
