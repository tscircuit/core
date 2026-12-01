import { Fragment } from "react"
import { NativePart } from "@tscircuit/core-ddr-benchmark/circuits/native-part"
import source from "../source-data.json"
import { H3Passives } from "./passives"
import supportNets from "./support-nets.json"

const byteLanes = [
  {
    data: ["SDQ0", "SDQ1", "SDQ2", "SDQ3", "SDQ4", "SDQ5", "SDQ6", "SDQ7"],
    maskSkew: 1.327098,
  },
  {
    data: [
      "SDQ8",
      "SDQ9",
      "SDQ10",
      "SDQ11",
      "SDQ12",
      "SDQ13",
      "SDQ14",
      "SDQ15",
    ],
    maskSkew: 0.16774,
  },
]
const phaseByByteSignal = new Map(
  byteLanes.flatMap(({ data }, byte) =>
    [...data, `SDQM${byte}`, `SDQS${byte}P`, `SDQS${byte}N`].map(
      (signal) => [signal, byte] as const,
    ),
  ),
)

export function H3DdrReferenceBoard() {
  return (
    <board
      title="Allwinner H3 DDR3 16x1 reference"
      width={43.18}
      height={25.4}
      layers={2}
      schematicDisabled
      isViaInPadAllowed={false}
      minTraceWidth={0.1143}
      minTraceToPadEdgeClearance={0.0889}
      minViaEdgeToPadEdgeClearance={0.0889}
      minViaPadDiameter={0.45}
      minViaHoleDiameter={0.2}
    >
      {source.parts
        .filter((part) => part.name === "U1" || part.name === "DU1")
        .map((part) => (
          <NativePart key={part.name} part={part} />
        ))}
      <H3Passives />
      <pcbnotetext
        pcbX={-10.5}
        pcbY={10}
        fontSize={0.6}
        text="U1  Allwinner H3"
      />
      <pcbnotetext pcbX={9.1} pcbY={-6.5} fontSize={0.6} text="DU1  DDR3 x16" />
      <autoroutingphase name="BYTE0" phaseIndex={0} autorouter="fanout" />
      <autoroutingphase name="BYTE1" phaseIndex={1} autorouter="fanout" />
      <autoroutingphase name="REMAINING" phaseIndex={2} />
      {source.traces.map((signal) => {
        const name = signal.nativeNet.split("/").at(-1)!
        return (
          <Fragment key={name}>
            <trace
              name={name}
              path={signal.path}
              thickness={signal.width}
              routingPhaseIndex={phaseByByteSignal.get(name) ?? 2}
            />
          </Fragment>
        )
      })}
      {Object.entries(supportNets).map(([name, pins]) => (
        <Fragment key={name}>
          <net
            name={name}
            connectsTo={pins}
            routingPhaseIndex={2}
            nominalTraceWidth={
              name === "GND" || name === "VCC_DRAM" ? 0.254 : 0.1143
            }
          />
        </Fragment>
      ))}
      {byteLanes.map(({ data, maskSkew }, byte) => (
        <Fragment key={byte}>
          <bus
            name={`DQS${byte}`}
            connections={[`SDQS${byte}P`, `SDQS${byte}N`]}
            routingPhaseIndex={byte}
            maxLengthSkew={0.254}
          />
          <bus
            name={`DQ${byte}`}
            connections={data}
            lengthMatchTo={`.DQS${byte}`}
            routingPhaseIndex={byte}
            maxLengthSkew={1.27}
          />
          <bus
            name={`DM${byte}`}
            connections={[`SDQM${byte}`]}
            lengthMatchTo={`.DQS${byte}`}
            routingPhaseIndex={byte}
            maxLengthSkew={maskSkew}
          />
        </Fragment>
      ))}
    </board>
  )
}
