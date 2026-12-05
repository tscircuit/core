import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "./get-test-fixture"

/** Corrected reference for the NEMA8 TVS's pad-only 1.7202 mm courtyard. */
export const getNema8TvsReferencePartsEngine =
  async (): Promise<PartsEngine> => {
    const { circuit } = getTestFixture()
    circuit.add(
      <board width={10} height={6} routingDisabled>
        <diode
          name="D_REFERENCE"
          footprint={
            <footprint>
              <smtpad
                portHints={["1"]}
                pcbX={-2.3174}
                width={1.85}
                height={1.7202}
                shape="rect"
              />
              <smtpad
                portHints={["2"]}
                pcbX={2.3174}
                width={1.85}
                height={1.7202}
                shape="rect"
              />
              <courtyardrect width={6.4848} height={3} />
            </footprint>
          }
        />
      </board>,
    )
    await circuit.renderUntilSettled()
    return {
      findPart: async () => ({ jlcpcb: ["C908195"] }),
      fetchPartCircuitJson: async () => circuit.getCircuitJson(),
    }
  }
