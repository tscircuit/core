import { expect, test } from "bun:test"
import {
  RootCircuit,
  assembly,
  checkCircuitJsonAssemblyExplosionCollisions,
  evaluateExplosionCollisionPolicy,
  getAssemblyExplosion,
  jscad,
} from "lib"

const BearingRing = ({ zCenter }: { zCenter: number }) => (
  <jscad.subtract>
    <jscad.cylinder height={4} radius={5} center={[0, 0, zCenter]} />
    <jscad.cylinder height={5} radius={2.5} center={[0, 0, zCenter]} />
  </jscad.subtract>
)

const SplitAxleRest = () => (
  <jscad.union>
    <jscad.cylinder height={44} radius={2.2} center={[0, 0, 23]} />
    <jscad.cylinder height={2} radius={2.8} center={[0, 0, 2]} />
  </jscad.union>
)

test("scoped contact annotations classify all 6 snap-release contacts as annotated_unverified_contact, retain diagnostics across JSON round-trip, and enforce CLI policy", async () => {
  const bearingZs = [8, 14, 20, 26, 32, 38]
  const circuit = new RootCircuit()
  circuit.add(
    <board width="40mm" height="40mm">
      <assembly.device name="GEARBOX">
        {bearingZs.map((z, idx) => (
          <assembly.printedpart
            key={`bearing_${idx + 1}`}
            name={`bearing_${idx + 1}`}
            jscad={<BearingRing zCenter={z} />}
          />
        ))}
        <assembly.printedpart name="axle" jscad={<SplitAxleRest />} />
        <assembly.explosion.stage
          name="extract-axle"
          displayName="Extract split axle"
          instructions="Squeeze split axle retaining ears before withdrawing through each 625ZZ bearing bore."
        >
          <assembly.explosion.move
            targetRefs={["axle"]}
            offZ={42}
            contactAnnotations={bearingZs.map((z, idx) => ({
              cad_explosion_contact_annotation_id: `axle-bearing-${idx + 1}-snap`,
              movingTargetRef: "axle",
              obstacleTargetRef: `bearing_${idx + 1}`,
              region: {
                frame: "obstacle" as const,
                min: { x: -3.2, y: -3.2, z: z - 2.5 },
                max: { x: 3.2, y: 3.2, z: z + 2.5 },
              },
              maxSweptVolumeMm3: 50,
              operation: "snap-fit-release",
              rationale: `Split axle retaining ears compress radially while passing through bearing_${idx + 1}`,
            }))}
          />
        </assembly.explosion.stage>
      </assembly.device>
    </board>,
  )
  await circuit.renderUntilSettled()

  const circuitJson = circuit.getCircuitJson()
  const roundTrippedJson = JSON.parse(JSON.stringify(circuitJson))
  const check =
    await checkCircuitJsonAssemblyExplosionCollisions(roundTrippedJson)
  expect(check.status).toBe("checked")
  expect(check.verificationCategory).toBe("annotated_unverified_contact")
  expect(check.errors).toHaveLength(0)
  expect(check.warnings).toHaveLength(0)
  expect(check.annotatedContacts).toHaveLength(6)
  expect(check.annotatedContacts.map((c) => c.annotationId)).toEqual(
    bearingZs.map((_, idx) => `axle-bearing-${idx + 1}-snap`),
  )

  // Render-phase status and persisted Circuit JSON diagnostics remain visible for viewers
  const view = getAssemblyExplosion(circuit)
  expect(view.collisionCheckStatus).toBe("checked")
  const persistedDiagnostics = roundTrippedJson.filter(
    (el: { type: string }) => el.type === "cad_explosion_collision_error",
  ) as Record<string, unknown>[]
  expect(persistedDiagnostics).toHaveLength(6)
  for (const diag of persistedDiagnostics) {
    expect(diag.verification_status).toBe("annotated_unverified_contact")
    expect(diag.is_annotated_contact).toBe(true)
    expect(diag.measured_bounds).toBeDefined()
    expect(diag.rationale).toMatch(/Split axle retaining ears compress/)
  }

  // Default policy fails until annotated contacts are explicitly acknowledged
  const strictPolicy = evaluateExplosionCollisionPolicy(check)
  expect(strictPolicy.passed).toBe(false)
  expect(strictPolicy.unacknowledgedAnnotatedContacts).toHaveLength(6)
  expect(strictPolicy.verificationCategory).toBe("annotated_unverified_contact")

  const optInPolicy = evaluateExplosionCollisionPolicy(check, {
    allowAnnotatedContacts: true,
  })
  expect(optInPolicy.passed).toBe(true)
  expect(optInPolicy.blockingErrors).toHaveLength(0)
})

test("contact outside annotated region, progressRange, volume limit, later stage, or against tiny 7th obstacle still fails as unexpected_collision", async () => {
  const circuit = new RootCircuit()
  circuit.add(
    <board width="40mm" height="40mm">
      <assembly.device name="MOUNT">
        <assembly.printedpart
          name="bearing_1"
          jscad={<BearingRing zCenter={8} />}
        />
        <assembly.printedpart
          name="bearing_2"
          jscad={<BearingRing zCenter={18} />}
        />
        <assembly.printedpart
          name="tiny_burr"
          jscad={<jscad.cube size={[0.1, 0.1, 1]} center={[2.18, 0, 45]} />}
        />
        <assembly.printedpart name="axle" jscad={<SplitAxleRest />} />
        <assembly.explosion.stage name="extract-stage-1">
          <assembly.explosion.move targetRefs={["axle"]} offZ={12} />
        </assembly.explosion.stage>
        <assembly.explosion.stage
          name="extract-stage-2"
          prevStageRef="extract-stage-1"
        >
          <assembly.explosion.move targetRefs={["axle"]} offZ={12} />
        </assembly.explosion.stage>
      </assembly.device>
    </board>,
  )
  await circuit.renderUntilSettled()
  const baseJson = circuit.getCircuitJson()

  // 1. Annotating bearing_1 (in moving frame) and bearing_2 still fails because tiny_burr (~0.002 mm^3) collides
  const withSeventhObstacleCheck =
    await checkCircuitJsonAssemblyExplosionCollisions(baseJson, {
      contactAnnotations: [
        {
          cad_explosion_contact_annotation_id: "stage-1-bearing-1",
          stageRef: "MOUNT.extract-stage-1",
          movingTargetRef: "axle",
          obstacleTargetRef: "bearing_1",
          region: {
            frame: "moving",
            min: { x: -3.2, y: -3.2, z: 5.5 },
            max: { x: 3.2, y: 3.2, z: 10.5 },
          },
          progressRange: [0.1, 0.9],
          rationale: "Stage 1 bearing 1 retention ear release",
        },
        {
          cad_explosion_contact_annotation_id: "stage-2-bearing-2",
          stageRef: "MOUNT.extract-stage-2",
          movingTargetRef: "axle",
          obstacleTargetRef: "bearing_2",
          region: {
            frame: "world",
            min: { x: -3.2, y: -3.2, z: 15.5 },
            max: { x: 3.2, y: 3.2, z: 20.5 },
          },
          rationale: "Stage 2 bearing 2 retention ear release",
        },
      ],
    })
  expect(withSeventhObstacleCheck.status).toBe("checked")
  expect(withSeventhObstacleCheck.verificationCategory).toBe(
    "unexpected_collision",
  )
  expect(withSeventhObstacleCheck.annotatedContacts).toHaveLength(2)
  expect(withSeventhObstacleCheck.errors).toHaveLength(1)
  expect(
    evaluateExplosionCollisionPolicy(withSeventhObstacleCheck, {
      allowAnnotatedContacts: true,
    }).passed,
  ).toBe(false)

  // 2. Contact outside the annotated spatial region still fails
  const wrongRegionCheck = await checkCircuitJsonAssemblyExplosionCollisions(
    baseJson,
    {
      contactAnnotations: [
        {
          stageRef: "MOUNT.extract-stage-1",
          movingTargetRef: "axle",
          obstacleTargetRef: "bearing_1",
          region: {
            frame: "world",
            min: { x: 10, y: 10, z: 10 },
            max: { x: 20, y: 20, z: 20 },
          },
          rationale: "Mismatched spatial region",
        },
      ],
    },
  )
  expect(wrongRegionCheck.annotatedContacts).toHaveLength(0)

  // 3. Contact outside the annotated progressRange still fails
  const wrongProgressCheck = await checkCircuitJsonAssemblyExplosionCollisions(
    baseJson,
    {
      contactAnnotations: [
        {
          stageRef: "MOUNT.extract-stage-1",
          movingTargetRef: "axle",
          obstacleTargetRef: "bearing_1",
          region: {
            frame: "world",
            min: { x: -3.2, y: -3.2, z: 5.5 },
            max: { x: 3.2, y: 3.2, z: 10.5 },
          },
          progressRange: [0.0, 0.15],
          rationale: "Retention happens mid-stroke, not in [0, 0.15]",
        },
      ],
    },
  )
  expect(wrongProgressCheck.annotatedContacts).toHaveLength(0)
  expect(wrongProgressCheck.verificationCategory).toBe("unexpected_collision")

  // 4. Contact exceeding maxSweptVolumeMm3 still fails
  const exceededVolumeCheck = await checkCircuitJsonAssemblyExplosionCollisions(
    baseJson,
    {
      contactAnnotations: [
        {
          stageRef: "MOUNT.extract-stage-1",
          movingTargetRef: "axle",
          obstacleTargetRef: "bearing_1",
          region: {
            frame: "world",
            min: { x: -3.2, y: -3.2, z: 5.5 },
            max: { x: 3.2, y: 3.2, z: 10.5 },
          },
          maxSweptVolumeMm3: 0.05,
          rationale: "Volume guard smaller than swept ear-bore overlap",
        },
      ],
    },
  )
  expect(exceededVolumeCheck.annotatedContacts).toHaveLength(0)

  // 5. Same pair colliding again in a later stage is not exempted by an earlier stage's annotation
  const twoPassCircuit = new RootCircuit()
  twoPassCircuit.add(
    <board width="40mm" height="40mm">
      <assembly.device name="MOUNT">
        <assembly.printedpart
          name="bearing_1"
          jscad={<BearingRing zCenter={8} />}
        />
        <assembly.printedpart name="axle" jscad={<SplitAxleRest />} />
        <assembly.explosion.stage name="pass-1">
          <assembly.explosion.move targetRefs={["axle"]} offZ={12} />
        </assembly.explosion.stage>
        <assembly.explosion.stage name="pass-2" prevStageRef="pass-1">
          <assembly.explosion.move targetRefs={["axle"]} offZ={-12} />
        </assembly.explosion.stage>
      </assembly.device>
    </board>,
  )
  await twoPassCircuit.renderUntilSettled()
  const twoPassCheck = await checkCircuitJsonAssemblyExplosionCollisions(
    twoPassCircuit.getCircuitJson(),
    {
      contactAnnotations: [
        {
          stageRef: "MOUNT.pass-1",
          movingTargetRef: "axle",
          obstacleTargetRef: "bearing_1",
          region: {
            frame: "world",
            min: { x: -3.2, y: -3.2, z: 5.5 },
            max: { x: 3.2, y: 3.2, z: 10.5 },
          },
          rationale:
            "Only pass-1 is annotated; pass-2 collision must still fail",
        },
      ],
    },
  )
  expect(twoPassCheck.annotatedContacts).toHaveLength(1)
  expect(twoPassCheck.errors).toHaveLength(1)
  expect(twoPassCheck.verificationCategory).toBe("unexpected_collision")
})

test("annotations reject wildcards/missing rationale and never relabel missing/invalid geometry as expected contact", async () => {
  const circuit = new RootCircuit()
  circuit.add(
    <board width="40mm" height="40mm">
      <assembly.device name="MOUNT">
        <assembly.printedpart
          name="bearing_1"
          jscad={<BearingRing zCenter={8} />}
        />
        <assembly.printedpart name="axle" jscad={<SplitAxleRest />} />
        <assembly.explosion.stage name="extract-axle">
          <assembly.explosion.move targetRefs={["axle"]} offZ={15} />
        </assembly.explosion.stage>
      </assembly.device>
    </board>,
  )
  await circuit.renderUntilSettled()
  const baseJson = circuit.getCircuitJson()

  // Missing rationale is rejected
  await expect(
    checkCircuitJsonAssemblyExplosionCollisions(baseJson, {
      contactAnnotations: [
        {
          stageRef: "MOUNT.extract-axle",
          movingTargetRef: "axle",
          obstacleTargetRef: "bearing_1",
          region: {
            min: { x: -4, y: -4, z: 0 },
            max: { x: 4, y: 4, z: 20 },
          },
          rationale: "   ",
        },
      ],
    }),
  ).rejects.toThrow(/requires a non-empty rationale/)

  // Missing obstacle (wildcard) is rejected
  await expect(
    checkCircuitJsonAssemblyExplosionCollisions(baseJson, {
      contactAnnotations: [
        {
          stageRef: "MOUNT.extract-axle",
          movingTargetRef: "axle",
          region: {
            min: { x: -4, y: -4, z: 0 },
            max: { x: 4, y: 4, z: 20 },
          },
          rationale: "Wildcard obstacle not allowed",
        },
      ],
    }),
  ).rejects.toThrow(/must specify obstacle_cad_component_id/)

  // Missing/unsupported geometry on a part with a contact annotation stays incomplete, never relabeled
  const missingGeometryJson = structuredClone(baseJson).map((record) => {
    if (record.type !== "cad_component") return record
    const { model_jscad: _ignored, ...rest } = record as unknown as Record<
      string,
      unknown
    >
    return rest as unknown as typeof record
  })
  const incompleteCheck = await checkCircuitJsonAssemblyExplosionCollisions(
    missingGeometryJson,
    {
      contactAnnotations: [
        {
          stageRef: "MOUNT.extract-axle",
          movingTargetRef: "axle",
          obstacleTargetRef: "bearing_1",
          region: {
            min: { x: -4, y: -4, z: 0 },
            max: { x: 4, y: 4, z: 20 },
          },
          rationale: "Annotated contact cannot mask missing geometry",
        },
      ],
    },
  )
  expect(incompleteCheck.status).toBe("incomplete")
  expect(incompleteCheck.verificationCategory).toBe("incomplete")
  expect(incompleteCheck.annotatedContacts).toHaveLength(0)
  expect(
    evaluateExplosionCollisionPolicy(incompleteCheck, {
      allowAnnotatedContacts: true,
    }).passed,
  ).toBe(false)
})
