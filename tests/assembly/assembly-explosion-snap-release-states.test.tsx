import { expect, test } from "bun:test"
import {
  RootCircuit,
  assembly,
  checkCircuitJsonAssemblyExplosionCollisions,
  getAssemblyExplosion,
  getCircuitJsonAssemblyExplosion,
  jscad,
} from "lib"
import type { CadComponent } from "circuit-json"

const BearingRing = ({ zCenter }: { zCenter: number }) => (
  <jscad.subtract>
    <jscad.cylinder height={4} radius={5} center={[0, 0, zCenter]} />
    <jscad.cylinder height={5} radius={2.5} center={[0, 0, zCenter]} />
  </jscad.subtract>
)

const SplitAxleRest = () => (
  <jscad.union>
    <jscad.cylinder height={40} radius={2.2} center={[0, 0, 20]} />
    <jscad.cylinder height={2} radius={2.8} center={[0, 0, 14]} />
  </jscad.union>
)

const SplitAxleCompressed = () => (
  <jscad.union>
    <jscad.cylinder height={40} radius={2.2} center={[0, 0, 20]} />
    <jscad.cylinder height={2} radius={2.35} center={[0, 0, 14]} />
  </jscad.union>
)

test("rigid split axle baseline reports all 6 5mm bearing-bore retention contacts", async () => {
  const circuit = new RootCircuit()
  const bearingZs = [18, 22, 26, 30, 34, 38]
  const SplitAxleLowEars = () => (
    <jscad.union>
      <jscad.cylinder height={44} radius={2.2} center={[0, 0, 22]} />
      <jscad.cylinder height={2} radius={2.8} center={[0, 0, 2]} />
    </jscad.union>
  )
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
        <assembly.printedpart name="axle" jscad={<SplitAxleLowEars />} />
        <assembly.explosion.stage name="extract-axle">
          <assembly.explosion.move targetRefs={["axle"]} offZ={42} />
        </assembly.explosion.stage>
      </assembly.device>
    </board>,
  )
  await circuit.renderUntilSettled()

  const check = await checkCircuitJsonAssemblyExplosionCollisions(
    circuit.getCircuitJson(),
  )
  expect(check.status).toBe("checked")
  expect(check.verificationCategory).toBe("unexpected_collision")
  expect(check.errors).toHaveLength(6)
  expect(check.annotatedContacts).toHaveLength(0)
})

test("authored compressed geometry state clears 5mm bearing bore while preserving identity, BOM, nominal print geometry, and catching tiny unrelated or previously displaced obstacles", async () => {
  // Baseline nominal circuit without geometryStates for BOM and print-geometry comparison
  const baselineCircuit = new RootCircuit()
  baselineCircuit.add(
    <board width="40mm" height="40mm">
      <assembly.device name="MOUNT">
        <assembly.printedpart
          name="bearing"
          material="pla"
          purchaseUrls={["https://store.example/625zz"]}
          jscad={<BearingRing zCenter={8} />}
        />
        <assembly.printedpart
          name="axle"
          material="petg"
          purchaseUrls={["https://store.example/petg-filament"]}
          jscad={<SplitAxleRest />}
        />
      </assembly.device>
    </board>,
  )
  await baselineCircuit.renderUntilSettled()
  const baselineAxleCad = baselineCircuit
    .getCircuitJson()
    .find(
      (el): el is CadComponent =>
        el.type === "cad_component" &&
        baselineCircuit.db.source_component.get(el.source_component_id)
          ?.name === "axle",
    )!
  const baselineBom = baselineCircuit.db.cad_assembly_bom_item.list()

  // Stationary split axle compressed while withdrawing bearing across retaining head, then restored to rest
  const circuit = new RootCircuit()
  circuit.add(
    <board width="40mm" height="40mm">
      <assembly.device name="MOUNT">
        <assembly.printedpart
          name="bearing"
          material="pla"
          purchaseUrls={["https://store.example/625zz"]}
          jscad={<BearingRing zCenter={8} />}
        />
        <assembly.printedpart
          name="axle"
          material="petg"
          purchaseUrls={["https://store.example/petg-filament"]}
          jscad={<SplitAxleRest />}
          geometryStates={{
            "retaining-ears-compressed": <SplitAxleCompressed />,
          }}
        />
        <assembly.explosion.stage
          name="compress-ears"
          displayName="Compress retaining ears"
          instructions="Pinch the split axle retaining ears inward before pulling the 625ZZ bearing over the head."
        >
          <assembly.explosion.move
            targetRefs={["axle"]}
            geometryState="retaining-ears-compressed"
          />
        </assembly.explosion.stage>
        <assembly.explosion.stage
          name="withdraw-bearing"
          prevStageRef="compress-ears"
        >
          <assembly.explosion.move targetRefs={["bearing"]} offZ={16} />
        </assembly.explosion.stage>
        <assembly.explosion.stage
          name="release-ears"
          prevStageRef="withdraw-bearing"
        >
          <assembly.explosion.move targetRefs={["axle"]} geometryState="rest" />
        </assembly.explosion.stage>
      </assembly.device>
    </board>,
  )
  await circuit.renderUntilSettled()

  const nominalJson = circuit.getCircuitJson()
  const roundTrippedJson = JSON.parse(JSON.stringify(nominalJson))
  const check =
    await checkCircuitJsonAssemblyExplosionCollisions(roundTrippedJson)
  expect(check.status).toBe("checked")
  expect(check.verificationCategory).toBe("verified_clear")
  expect(check.errors).toHaveLength(0)
  expect(check.warnings).toHaveLength(0)

  // BOM and nominal print geometry remain identical to the un-annotated baseline
  expect(circuit.db.cad_assembly_bom_item.list()).toEqual(baselineBom)
  const nominalAxle = nominalJson.find(
    (el): el is CadComponent =>
      el.type === "cad_component" &&
      (el as unknown as Record<string, unknown>).geometry_states !== undefined,
  )!
  expect(nominalAxle).toBeDefined()
  expect(nominalAxle.model_jscad).toEqual(baselineAxleCad.model_jscad)
  expect(nominalAxle.position).toEqual(baselineAxleCad.position)
  expect(nominalAxle.rotation).toEqual(baselineAxleCad.rotation)

  // Viewer and JSON evaluators produce identical states/poses across forward/backward scrubbing and Reset
  const duringWithdraw = getAssemblyExplosion(circuit, {
    throughStageRef: "MOUNT.withdraw-bearing",
    stageProgress: 0.5,
  })
  const duringWithdrawFromJson = getCircuitJsonAssemblyExplosion(
    roundTrippedJson,
    {
      throughStageRef: "MOUNT.withdraw-bearing",
      stageProgress: 0.5,
    },
  )
  expect(duringWithdraw.circuitJson).toEqual(duringWithdrawFromJson.circuitJson)
  const compressedAxle = duringWithdraw.circuitJson.find(
    (el): el is CadComponent =>
      el.type === "cad_component" &&
      el.cad_component_id === nominalAxle.cad_component_id,
  )!
  expect(
    (compressedAxle as unknown as Record<string, unknown>)
      .active_geometry_state,
  ).toBe("retaining-ears-compressed")
  expect(compressedAxle.source_component_id).toBe(
    nominalAxle.source_component_id,
  )
  expect(compressedAxle.position).toEqual(nominalAxle.position)
  expect(compressedAxle.model_jscad).not.toEqual(nominalAxle.model_jscad)

  const afterRelease = getCircuitJsonAssemblyExplosion(roundTrippedJson, {
    throughStageRef: "MOUNT.release-ears",
    stageProgress: 1,
  })
  const releasedAxle = afterRelease.circuitJson.find(
    (el): el is CadComponent =>
      el.type === "cad_component" &&
      el.cad_component_id === nominalAxle.cad_component_id,
  )!
  expect(
    (releasedAxle as unknown as Record<string, unknown>).active_geometry_state,
  ).toBe("rest")
  expect(releasedAxle.model_jscad).toEqual(nominalAxle.model_jscad)

  // Scrubbing backward after release deterministically reconstructs compressed state
  const scrubbedBackward = getCircuitJsonAssemblyExplosion(roundTrippedJson, {
    throughStageRef: "MOUNT.withdraw-bearing",
    stageProgress: 0.25,
  })
  const backwardAxle = scrubbedBackward.circuitJson.find(
    (el): el is CadComponent =>
      el.type === "cad_component" &&
      el.cad_component_id === nominalAxle.cad_component_id,
  )!
  expect(
    (backwardAxle as unknown as Record<string, unknown>).active_geometry_state,
  ).toBe("retaining-ears-compressed")

  // Reset (stageProgress: 0 on first stage) reconstructs exact assembled baseline
  const resetView = getCircuitJsonAssemblyExplosion(roundTrippedJson, {
    throughStageRef: "MOUNT.compress-ears",
    stageProgress: 0,
  })
  const resetAxle = resetView.circuitJson.find(
    (el): el is CadComponent =>
      el.type === "cad_component" &&
      el.cad_component_id === nominalAxle.cad_component_id,
  )!
  expect(resetAxle.model_jscad).toEqual(nominalAxle.model_jscad)
  expect(
    (resetAxle as unknown as Record<string, unknown>).active_geometry_state,
  ).toBeUndefined()

  // Tiny unrelated obstacle (~0.01 mm^3 << ear-bore overlap) still fails
  const withTinyObstacle = new RootCircuit()
  withTinyObstacle.add(
    <board width="40mm" height="40mm">
      <assembly.device name="MOUNT">
        <assembly.printedpart
          name="bearing"
          jscad={<BearingRing zCenter={8} />}
        />
        <assembly.printedpart
          name="tiny_burr"
          jscad={<jscad.cube size={[0.1, 0.1, 1]} center={[4.98, 0, 20]} />}
        />
        <assembly.printedpart
          name="axle"
          jscad={<SplitAxleRest />}
          geometryStates={{
            "retaining-ears-compressed": <SplitAxleCompressed />,
          }}
        />
        <assembly.explosion.stage name="compress-ears">
          <assembly.explosion.move
            targetRefs={["axle"]}
            geometryState="retaining-ears-compressed"
          />
        </assembly.explosion.stage>
        <assembly.explosion.stage
          name="withdraw-bearing"
          prevStageRef="compress-ears"
        >
          <assembly.explosion.move targetRefs={["bearing"]} offZ={16} />
        </assembly.explosion.stage>
      </assembly.device>
    </board>,
  )
  await withTinyObstacle.renderUntilSettled()
  const burrCheck = await checkCircuitJsonAssemblyExplosionCollisions(
    withTinyObstacle.getCircuitJson(),
  )
  expect(burrCheck.status).toBe("checked")
  expect(burrCheck.verificationCategory).toBe("unexpected_collision")
  expect(burrCheck.errors).toHaveLength(1)

  // Previously displaced part parked in a later withdrawal path remains a collision obstacle
  const withParkedObstacle = new RootCircuit()
  withParkedObstacle.add(
    <board width="40mm" height="40mm">
      <assembly.device name="MOUNT">
        <assembly.printedpart
          name="bearing_1"
          jscad={<BearingRing zCenter={8} />}
        />
        <assembly.printedpart
          name="bearing_2"
          jscad={<BearingRing zCenter={3} />}
        />
        <assembly.printedpart
          name="axle"
          jscad={<SplitAxleRest />}
          geometryStates={{
            "retaining-ears-compressed": <SplitAxleCompressed />,
          }}
        />
        <assembly.explosion.stage name="compress-ears">
          <assembly.explosion.move
            targetRefs={["axle"]}
            geometryState="retaining-ears-compressed"
          />
        </assembly.explosion.stage>
        <assembly.explosion.stage
          name="park-bearing-1"
          prevStageRef="compress-ears"
        >
          <assembly.explosion.move targetRefs={["bearing_1"]} offZ={16} />
        </assembly.explosion.stage>
        <assembly.explosion.stage
          name="withdraw-bearing-2-through-parked-bearing-1"
          prevStageRef="park-bearing-1"
        >
          <assembly.explosion.move targetRefs={["bearing_2"]} offZ={30} />
        </assembly.explosion.stage>
      </assembly.device>
    </board>,
  )
  await withParkedObstacle.renderUntilSettled()
  const parkedCheck = await checkCircuitJsonAssemblyExplosionCollisions(
    withParkedObstacle.getCircuitJson(),
  )
  expect(parkedCheck.status).toBe("checked")
  expect(parkedCheck.verificationCategory).toBe("unexpected_collision")
  expect(parkedCheck.errors).toHaveLength(1)
})

test("endpoint-only state swap, missing state name, mismatched fromState, or frame-changing state reports incomplete check", async () => {
  const circuit = new RootCircuit()
  circuit.add(
    <board width="40mm" height="40mm">
      <assembly.device name="MOUNT">
        <assembly.printedpart
          name="bearing"
          jscad={<BearingRing zCenter={8} />}
        />
        <assembly.printedpart
          name="axle"
          jscad={<SplitAxleRest />}
          geometryStates={{
            "retaining-ears-compressed": <SplitAxleCompressed />,
            "shifted-frame": {
              model_jscad: {
                type: "cube",
                size: [1, 1, 1],
              },
              position: { x: 5, y: 0, z: 0 },
            },
            "rotated-frame": {
              model_jscad: {
                type: "cube",
                size: [1, 1, 1],
              },
              rotation: { x: 0, y: 0, z: 45 },
            },
          }}
        />
        <assembly.explosion.stage name="withdraw-bearing">
          <assembly.explosion.move
            targetRefs={["bearing"]}
            offZ={16}
            stateTransitions={[
              {
                targetRef: "axle",
                fromState: "rest",
                toState: "retaining-ears-compressed",
                transitionVerification: "endpoint_only",
              },
            ]}
          />
        </assembly.explosion.stage>
      </assembly.device>
    </board>,
  )
  await circuit.renderUntilSettled()

  const endpointCheck = await checkCircuitJsonAssemblyExplosionCollisions(
    circuit.getCircuitJson(),
  )
  expect(endpointCheck.status).toBe("incomplete")
  expect(endpointCheck.verificationCategory).toBe("incomplete")
  expect(endpointCheck.warnings.length).toBeGreaterThan(0)

  // Missing state name produces incomplete coverage
  const missingStateJson = structuredClone(circuit.getCircuitJson()).map(
    (record) => {
      if (record.type !== "cad_explosion_move") return record
      return {
        ...record,
        state_transitions: [{ targetRef: "axle", toState: "unknown-state" }],
      }
    },
  )
  const missingStateCheck =
    await checkCircuitJsonAssemblyExplosionCollisions(missingStateJson)
  expect(missingStateCheck.status).toBe("incomplete")
  expect(missingStateCheck.verificationCategory).toBe("incomplete")

  // Position-changing state produces incomplete coverage
  const shiftedFrameJson = structuredClone(circuit.getCircuitJson()).map(
    (record) => {
      if (record.type !== "cad_explosion_move") return record
      return {
        ...record,
        state_transitions: [{ targetRef: "axle", toState: "shifted-frame" }],
      }
    },
  )
  const shiftedFrameCheck =
    await checkCircuitJsonAssemblyExplosionCollisions(shiftedFrameJson)
  expect(shiftedFrameCheck.status).toBe("incomplete")
  expect(shiftedFrameCheck.verificationCategory).toBe("incomplete")

  // Rotation-changing state produces incomplete coverage
  const rotatedFrameJson = structuredClone(circuit.getCircuitJson()).map(
    (record) => {
      if (record.type !== "cad_explosion_move") return record
      return {
        ...record,
        state_transitions: [{ targetRef: "axle", toState: "rotated-frame" }],
      }
    },
  )
  const rotatedFrameCheck =
    await checkCircuitJsonAssemblyExplosionCollisions(rotatedFrameJson)
  expect(rotatedFrameCheck.status).toBe("incomplete")
  expect(rotatedFrameCheck.verificationCategory).toBe("incomplete")

  // Mismatched fromState produces incomplete coverage
  const wrongFromStateJson = structuredClone(circuit.getCircuitJson()).map(
    (record) => {
      if (record.type !== "cad_explosion_move") return record
      return {
        ...record,
        state_transitions: [
          {
            targetRef: "axle",
            fromState: "already-compressed",
            toState: "retaining-ears-compressed",
          },
        ],
      }
    },
  )
  const wrongFromStateCheck =
    await checkCircuitJsonAssemblyExplosionCollisions(wrongFromStateJson)
  expect(wrongFromStateCheck.status).toBe("incomplete")
  expect(wrongFromStateCheck.verificationCategory).toBe("incomplete")
})

test("multi-instance subassemblies resolve scoped geometryStates and contactAnnotations without cross-instance ambiguity", async () => {
  const OffsetBearing = ({ x, z }: { x: number; z: number }) => (
    <jscad.subtract>
      <jscad.cylinder height={4} radius={5} center={[x, 0, z]} />
      <jscad.cylinder height={5} radius={2.5} center={[x, 0, z]} />
    </jscad.subtract>
  )
  const OffsetAxleRest = ({ x }: { x: number }) => (
    <jscad.union>
      <jscad.cylinder height={40} radius={2.2} center={[x, 0, 20]} />
      <jscad.cylinder height={2} radius={2.8} center={[x, 0, 14]} />
    </jscad.union>
  )
  const OffsetAxleCompressed = ({ x }: { x: number }) => (
    <jscad.union>
      <jscad.cylinder height={40} radius={2.2} center={[x, 0, 20]} />
      <jscad.cylinder height={2} radius={2.35} center={[x, 0, 14]} />
    </jscad.union>
  )
  const circuit = new RootCircuit()
  circuit.add(
    <board width="60mm" height="40mm">
      <assembly.device name="DUAL_ACTUATOR">
        <assembly.subassembly name="LEFT">
          <assembly.printedpart
            name="bearing"
            jscad={<OffsetBearing x={-12} z={8} />}
          />
          <assembly.printedpart
            name="axle"
            jscad={<OffsetAxleRest x={-12} />}
            geometryStates={{
              "retaining-ears-compressed": <OffsetAxleCompressed x={-12} />,
            }}
          />
          <assembly.explosion.stage name="compress">
            <assembly.explosion.move
              targetRefs={["axle"]}
              geometryState="retaining-ears-compressed"
            />
          </assembly.explosion.stage>
          <assembly.explosion.stage name="withdraw" prevStageRef="compress">
            <assembly.explosion.move targetRefs={["bearing"]} offZ={16} />
          </assembly.explosion.stage>
        </assembly.subassembly>
        <assembly.subassembly name="RIGHT">
          <assembly.printedpart
            name="bearing"
            jscad={<OffsetBearing x={12} z={8} />}
          />
          <assembly.printedpart name="axle" jscad={<OffsetAxleRest x={12} />} />
          <assembly.explosion.stage name="withdraw-uncompressed">
            <assembly.explosion.move targetRefs={["bearing"]} offZ={16} />
          </assembly.explosion.stage>
        </assembly.subassembly>
      </assembly.device>
    </board>,
  )
  await circuit.renderUntilSettled()

  const json = JSON.parse(JSON.stringify(circuit.getCircuitJson()))
  const check = await checkCircuitJsonAssemblyExplosionCollisions(json)
  expect(check.status).toBe("checked")
  expect(check.verificationCategory).toBe("unexpected_collision")
  // LEFT clears via compressed state; RIGHT (uncompressed) still collides once
  expect(check.errors).toHaveLength(1)
  expect(check.errors[0]?.message).toContain(
    "DUAL_ACTUATOR.RIGHT.withdraw-uncompressed",
  )
})
