import { expect, test } from "bun:test"
import type { Capacitor } from "lib/components/normal-components/Capacitor"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("capacitor preserves polarity aliases without footprint and with reversed JSX footprints", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="16mm" height="10mm" routingDisabled>
      <schematictext
        text="C_NO_FP (no footprint) | C_JSX_FP (reversed prop) | C_CHILD_FP (reversed child)"
        schX={0}
        schY={2.5}
        fontSize={0.18}
      />
      <capacitor
        name="C_NO_FP"
        capacitance="10uF"
        polarized
        schX={-4}
        connections={{ anode: "net.VCC", cathode: "net.GND" }}
      />
      <capacitor
        name="C_JSX_FP"
        capacitance="10uF"
        polarized
        schX={0}
        pcbX={-3}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width="1mm"
              height="1mm"
              pcbX={-1}
              pcbY={0}
              portHints={["1", "neg"]}
            />
            <smtpad
              shape="rect"
              width="1mm"
              height="1mm"
              pcbX={1}
              pcbY={0}
              portHints={["2", "pos"]}
            />
          </footprint>
        }
        connections={{ anode: "net.VCC", cathode: "net.GND" }}
      />
      <capacitor
        name="C_CHILD_FP"
        capacitance="10uF"
        polarized
        schX={4}
        pcbX={3}
        connections={{ pos: "net.VCC", neg: "net.GND" }}
      >
        <footprint>
          <smtpad
            shape="rect"
            width="1mm"
            height="1mm"
            pcbX={-1}
            pcbY={0}
            portHints={["1", "cathode"]}
          />
          <smtpad
            shape="rect"
            width="1mm"
            height="1mm"
            pcbX={1}
            pcbY={0}
            portHints={["2", "anode"]}
          />
        </footprint>
      </capacitor>
    </board>,
  )

  await circuit.renderUntilSettled()

  expect(circuit.db.source_trace_not_connected_error.list()).toHaveLength(0)

  const cNoFp = circuit.selectOne(".C_NO_FP") as Capacitor
  expect(cNoFp.anode.props.pinNumber).toBe(1)
  expect(cNoFp.cathode.props.pinNumber).toBe(2)

  const cJsxFp = circuit.selectOne(".C_JSX_FP") as Capacitor
  expect(cJsxFp.anode.props.pinNumber).toBe(2)
  expect(cJsxFp.pos.props.pinNumber).toBe(2)
  expect(cJsxFp.cathode.props.pinNumber).toBe(1)
  expect(cJsxFp.neg.props.pinNumber).toBe(1)

  const cChildFp = circuit.selectOne(".C_CHILD_FP") as Capacitor
  expect(cChildFp.anode.props.pinNumber).toBe(2)
  expect(cChildFp.pos.props.pinNumber).toBe(2)
  expect(cChildFp.cathode.props.pinNumber).toBe(1)
  expect(cChildFp.neg.props.pinNumber).toBe(1)

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
})
