import { expect, test } from "bun:test"
import modeling from "@jscad/modeling"
import { executeJscadOperations } from "jscad-planner"
import { assembly, jscad } from "lib"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { expectAssemblySnapshot } from "./fixtures/expect-assembly-snapshot"

test("assembly placement rotates each colored printed-part root independently", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <assembly.device>
      <board
        name="CONTROL"
        width={18}
        height={12}
        pcbRotation={90}
        mountedTo="PART.mount"
        routingDisabled
      />
      <assembly.printedpart
        name="PART"
        jscad={
          <>
            <jscad.colorize color="red">
              <jscad.cuboid size={[4, 4, 4]} center={[-3, 0, -2]} />
            </jscad.colorize>
            <jscad.colorize color="blue">
              <jscad.cuboid size={[4, 4, 4]} center={[3, 0, -2]} />
            </jscad.colorize>
            <jscad.rectangle size={[18, 12]} reference name="mount" />
          </>
        }
      />
    </assembly.device>,
  )
  await circuit.renderUntilSettled()
  const part = circuit.db.cad_component.list().find((cad) => cad.model_jscad)!
  expect(part.model_jscad).toHaveLength(2)
  expect(JSON.stringify(part.model_jscad)).not.toContain('"reference"')
  const solids = part.model_jscad.map((root: any) =>
    executeJscadOperations(modeling as any, root),
  )
  expect(solids.map((solid: any) => solid.color)).toEqual([
    [1, 0, 0, 1],
    [0, 0, 1, 1],
  ])
  for (const solid of solids)
    expect(modeling.measurements.measureVolume(solid)).toBeCloseTo(64)
  const redBounds = modeling.measurements.measureBoundingBox(solids[0])
  const blueBounds = modeling.measurements.measureBoundingBox(solids[1])
  // A 90-degree board yaw puts the two part centers along Y, no longer X.
  expect(redBounds[0][0]).toBeCloseTo(blueBounds[0][0], 5)
  expect(Math.abs(redBounds[0][1] - blueBounds[0][1])).toBeCloseTo(6, 5)
  await expectAssemblySnapshot(import.meta.path, {
    title: "Independent colors survive printed-part assembly placement",
    panels: [
      {
        title: "Red and blue roots, board rotated 90 degrees",
        code: `<board pcbRotation={90}
  mountedTo="PART.mount" />
<assembly.printedpart name="PART" jscad={<>
  <jscad.cuboid color="red"
    size={[4,4,4]} center={[-3,0,-2]} />
  <jscad.cuboid color="blue"
    size={[4,4,4]} center={[3,0,-2]} />
  <jscad.rectangle reference name="mount"
    size={[18,12]} />
</>} />`,
        annotation:
          "Both colored solids retain their surfaces; the mounting reference is not rendered.",
        circuit,
        renderOptions: { camPos: [16, -26, 16] },
      },
    ],
  })
})
