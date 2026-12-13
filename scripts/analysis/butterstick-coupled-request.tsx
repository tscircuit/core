import type { ReactElement } from "react"
import { loadNativeSource } from "./load-native-source"
import { NativePart } from "../circuits/native-part"

const source = loadNativeSource("butterstick")

/** Original PCB geometry in board-world mm: +X right, +Y up, +Z above.
 * Bus Lanes coordinates native fanouts; no copper or via sites are supplied. */
export default function Circuit(): ReactElement {
  return (
    <board
      title="ButterStick r1.0"
      width={80}
      height={48.999999999999986}
      layers={8}
      schematicDisabled
      autorouter="auto_local"
      isViaInPadAllowed={false}
      minTraceWidth={0.089}
      minTraceToPadEdgeClearance={0.0889}
      minViaEdgeToPadEdgeClearance={0.0889}
      minViaPadDiameter={0.4}
      minViaHoleDiameter={0.2}
    >
      <autoroutingphase
        name="BUSES"
        phaseIndex={0}
        autorouter="bus_lanes"
        connections={[
          ".U11 > .pin27",
          ".U11 > .pin34",
          ".U11 > .pin32",
          ".U11 > .pin35",
          ".U11 > .pin45",
          ".U11 > .pin47",
          ".U11 > .pin38",
          ".U11 > .pin46",
          ".U11 > .pin28",
          "DDR_045_U11_PATH",
          "DDR_046_U11_PATH",
          ".U11 > .pin17",
          ".U11 > .pin14",
          ".U11 > .pin4",
          ".U11 > .pin2",
          ".U11 > .pin11",
          ".U11 > .pin3",
          ".U11 > .pin22",
          ".U11 > .pin15",
          ".U11 > .pin21",
          "DDR_052_U11_PATH",
          "DDR_053_U11_PATH",
          "DDR_045_U12_PATH",
          "DDR_046_U12_PATH",
          "DDR_052_U12_PATH",
          "DDR_053_U12_PATH",
          "DDR_020_U11_PATH",
          "DDR_021_U11_PATH",
          ".U11 > .pin75",
          ".U11 > .pin82",
          ".U11 > .pin64",
          ".U11 > .pin88",
          ".U11 > .pin76",
          ".U11 > .pin93",
          ".U11 > .pin94",
          ".U11 > .pin70",
          ".U11 > .pin81",
          ".U11 > .pin74",
          ".U11 > .pin83",
          ".U11 > .pin80",
          ".U11 > .pin89",
          ".U11 > .pin86",
          ".U11 > .pin95",
          ".U11 > .pin87",
          ".U11 > .pin68",
          ".U11 > .pin77",
          ".U11 > .pin69",
          ".U11 > .pin57",
          "DDR_024",
          "DDR_026",
          "DDR_047",
          ".U11 > .pin51",
          ".U11 > .pin63",
          "DDR_022_U12_PATH",
          "DDR_023_U12_PATH",
          "DDR_025",
          "DDR_027",
          "DDR_048",
        ]}
      />
      <autoroutingphase name="REMAINING" autorouter="auto_local" />
      <NativePart part={source.parts[0]} />
      <NativePart part={source.parts[1]} />
      <NativePart part={source.parts[2]} />
      <NativePart part={source.parts[3]} />
      <NativePart part={source.parts[4]} />
      <NativePart part={source.parts[5]} />
      <NativePart part={source.parts[6]} />
      <net
        name="DDR_000"
        connectsTo={[".U11 > .pin75", ".U12 > .pin75", ".U4 > .pin134"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_001"
        connectsTo={[".U11 > .pin82", ".U12 > .pin82", ".U4 > .pin97"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_002"
        connectsTo={[".U11 > .pin64", ".U12 > .pin64", ".U4 > .pin136"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_003"
        connectsTo={[".U11 > .pin88", ".U12 > .pin88", ".U4 > .pin76"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_004"
        connectsTo={[".U11 > .pin76", ".U12 > .pin76", ".U4 > .pin156"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_005"
        connectsTo={[".U11 > .pin93", ".U12 > .pin93", ".U4 > .pin56"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_006"
        connectsTo={[".U11 > .pin94", ".U12 > .pin94", ".U4 > .pin75"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_007"
        connectsTo={[".U11 > .pin70", ".U12 > .pin70", ".U4 > .pin138"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_008"
        connectsTo={[".U11 > .pin81", ".U12 > .pin81", ".U4 > .pin98"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_009"
        connectsTo={[".U11 > .pin74", ".U12 > .pin74", ".U4 > .pin114"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_010"
        connectsTo={[".U11 > .pin83", ".U12 > .pin83", ".U4 > .pin117"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_011"
        connectsTo={[".U11 > .pin80", ".U12 > .pin80", ".U4 > .pin94"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_012"
        connectsTo={[".U11 > .pin89", ".U12 > .pin89", ".U4 > .pin115"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_013"
        connectsTo={[".U11 > .pin86", ".U12 > .pin86", ".U4 > .pin218"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_014"
        connectsTo={[".U11 > .pin95", ".U12 > .pin95", ".U4 > .pin238"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_015"
        connectsTo={[".U11 > .pin87", ".U12 > .pin87", ".U4 > .pin96"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_016"
        connectsTo={[".U11 > .pin68", ".U12 > .pin68", ".U4 > .pin154"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_017"
        connectsTo={[".U11 > .pin77", ".U12 > .pin77", ".U4 > .pin118"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_018"
        connectsTo={[".U11 > .pin69", ".U12 > .pin69", ".U4 > .pin158"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_019"
        connectsTo={[".U11 > .pin57", ".U12 > .pin57", ".U4 > .pin175"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_020"
        connectsTo={[".R93 > .pin2", ".U11 > .pin58", ".U4 > .pin77"]}
        nominalTraceWidth={0.089}
      />
      <net
        name="DDR_021"
        connectsTo={[".R67 > .pin2", ".U11 > .pin52", ".U4 > .pin58"]}
        nominalTraceWidth={0.089}
      />
      <net
        name="DDR_022"
        connectsTo={[".R94 > .pin2", ".U12 > .pin58", ".U4 > .pin197"]}
        nominalTraceWidth={0.089}
      />
      <net
        name="DDR_023"
        connectsTo={[".R71 > .pin2", ".U12 > .pin52", ".U4 > .pin177"]}
        nominalTraceWidth={0.089}
      />
      <trace
        name="DDR_024"
        from=".U11 > .pin60"
        to=".U4 > .pin116"
        thickness={0.12}
      />
      <trace
        name="DDR_025"
        from=".U12 > .pin60"
        to=".U4 > .pin176"
        thickness={0.12}
      />
      <trace
        name="DDR_026"
        from=".U11 > .pin62"
        to=".U4 > .pin178"
        thickness={0.12}
      />
      <trace
        name="DDR_027"
        from=".U12 > .pin62"
        to=".U4 > .pin174"
        thickness={0.12}
      />
      <net
        name="DDR_028"
        connectsTo={[".U11 > .pin27", ".U12 > .pin27", ".U4 > .pin327"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_029"
        connectsTo={[".U11 > .pin34", ".U12 > .pin34", ".U4 > .pin306"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_030"
        connectsTo={[".U11 > .pin17", ".U12 > .pin17", ".U4 > .pin214"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_031"
        connectsTo={[".U11 > .pin14", ".U12 > .pin14", ".U4 > .pin284"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_032"
        connectsTo={[".U11 > .pin4", ".U12 > .pin4", ".U4 > .pin256"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_033"
        connectsTo={[".U11 > .pin2", ".U12 > .pin2", ".U4 > .pin285"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_034"
        connectsTo={[".U11 > .pin11", ".U12 > .pin11", ".U4 > .pin255"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_035"
        connectsTo={[".U11 > .pin3", ".U12 > .pin3", ".U4 > .pin275"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_036"
        connectsTo={[".U11 > .pin32", ".U12 > .pin32", ".U4 > .pin326"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_037"
        connectsTo={[".U11 > .pin35", ".U12 > .pin35", ".U4 > .pin288"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_038"
        connectsTo={[".U11 > .pin45", ".U12 > .pin45", ".U4 > .pin276"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_039"
        connectsTo={[".U11 > .pin47", ".U12 > .pin47", ".U4 > .pin277"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_040"
        connectsTo={[".U11 > .pin38", ".U12 > .pin38", ".U4 > .pin278"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_041"
        connectsTo={[".U11 > .pin46", ".U12 > .pin46", ".U4 > .pin258"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_042"
        connectsTo={[".U11 > .pin22", ".U12 > .pin22", ".U4 > .pin217"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_043"
        connectsTo={[".U11 > .pin15", ".U12 > .pin15", ".U4 > .pin215"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_044"
        connectsTo={[".U11 > .pin28", ".U12 > .pin28", ".U4 > .pin328"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_045"
        connectsTo={[".U11 > .pin39", ".U12 > .pin39", ".U4 > .pin286"]}
        nominalTraceWidth={0.089}
      />
      <net
        name="DDR_046"
        connectsTo={[".U11 > .pin33", ".U12 > .pin33", ".U4 > .pin307"]}
        nominalTraceWidth={0.089}
      />
      <trace
        name="DDR_047"
        from=".U11 > .pin55"
        to=".U4 > .pin198"
        thickness={0.12}
      />
      <trace
        name="DDR_048"
        from=".U12 > .pin55"
        to=".U4 > .pin155"
        thickness={0.12}
      />
      <net
        name="DDR_049"
        connectsTo={[".U11 > .pin51", ".U12 > .pin51", ".U4 > .pin196"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_050"
        connectsTo={[".U11 > .pin92", ".U12 > .pin92", ".U4 > .pin95"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_051"
        connectsTo={[".U11 > .pin21", ".U12 > .pin21", ".U4 > .pin216"]}
        nominalTraceWidth={0.12}
      />
      <net
        name="DDR_052"
        connectsTo={[".U11 > .pin10", ".U12 > .pin10", ".U4 > .pin235"]}
        nominalTraceWidth={0.089}
      />
      <net
        name="DDR_053"
        connectsTo={[".U11 > .pin16", ".U12 > .pin16", ".U4 > .pin254"]}
        nominalTraceWidth={0.089}
      />
      <net
        name="DDR_054"
        connectsTo={[".U11 > .pin63", ".U12 > .pin63", ".U4 > .pin137"]}
        nominalTraceWidth={0.12}
      />
      <bus
        name="U11_byte0"
        connections={[
          ".U11 > .pin27",
          ".U11 > .pin34",
          ".U11 > .pin32",
          ".U11 > .pin35",
          ".U11 > .pin45",
          ".U11 > .pin47",
          ".U11 > .pin38",
          ".U11 > .pin46",
          ".U11 > .pin28",
          "DDR_045_U11_PATH",
          "DDR_046_U11_PATH",
        ]}
        routingPhaseIndex={0}
        pcbAllowedLayers={["top", "inner2", "inner5", "inner6", "bottom"]}
      />
      <bus
        name="U11_byte1"
        connections={[
          ".U11 > .pin17",
          ".U11 > .pin14",
          ".U11 > .pin4",
          ".U11 > .pin2",
          ".U11 > .pin11",
          ".U11 > .pin3",
          ".U11 > .pin22",
          ".U11 > .pin15",
          ".U11 > .pin21",
          "DDR_052_U11_PATH",
          "DDR_053_U11_PATH",
        ]}
        routingPhaseIndex={0}
        pcbAllowedLayers={["top", "inner2", "inner5", "inner6", "bottom"]}
      />
      <bus
        name="U11_clock"
        connections={["DDR_020_U11_PATH", "DDR_021_U11_PATH"]}
        routingPhaseIndex={0}
        pcbAllowedLayers={["top", "inner2", "inner5", "inner6", "bottom"]}
      />
      <bus
        name="U11_address_command"
        connections={[
          ".U11 > .pin75",
          ".U11 > .pin82",
          ".U11 > .pin64",
          ".U11 > .pin88",
          ".U11 > .pin76",
          ".U11 > .pin93",
          ".U11 > .pin94",
          ".U11 > .pin70",
          ".U11 > .pin81",
          ".U11 > .pin74",
          ".U11 > .pin83",
          ".U11 > .pin80",
          ".U11 > .pin89",
          ".U11 > .pin86",
          ".U11 > .pin95",
          ".U11 > .pin87",
          ".U11 > .pin68",
          ".U11 > .pin77",
          ".U11 > .pin69",
          ".U11 > .pin57",
          "DDR_024",
          "DDR_026",
          "DDR_047",
          ".U11 > .pin51",
          ".U11 > .pin63",
        ]}
        routingPhaseIndex={0}
        pcbAllowedLayers={["top", "inner2", "inner5", "inner6", "bottom"]}
      />
      <bus
        name="U12_clock"
        connections={["DDR_022_U12_PATH", "DDR_023_U12_PATH"]}
        routingPhaseIndex={0}
        pcbAllowedLayers={["top", "inner2", "inner5", "inner6", "bottom"]}
      />
      <bus
        name="U12_address_command"
        connections={[
          ".U11 > .pin75",
          ".U11 > .pin82",
          ".U11 > .pin64",
          ".U11 > .pin88",
          ".U11 > .pin76",
          ".U11 > .pin93",
          ".U11 > .pin94",
          ".U11 > .pin70",
          ".U11 > .pin81",
          ".U11 > .pin74",
          ".U11 > .pin83",
          ".U11 > .pin80",
          ".U11 > .pin89",
          ".U11 > .pin86",
          ".U11 > .pin95",
          ".U11 > .pin87",
          ".U11 > .pin68",
          ".U11 > .pin77",
          ".U11 > .pin69",
          ".U11 > .pin57",
          "DDR_025",
          "DDR_027",
          "DDR_048",
          ".U11 > .pin51",
          ".U11 > .pin63",
        ]}
        routingPhaseIndex={0}
        pcbAllowedLayers={["top", "inner2", "inner5", "inner6", "bottom"]}
      />
      <bus
        name="U11_inter_byte_DQS___9_9_"
        connections={[
          "DDR_046_U11_PATH",
          "DDR_045_U11_PATH",
          "DDR_053_U11_PATH",
          "DDR_052_U11_PATH",
        ]}
        routingPhaseIndex={0}
        pcbAllowedLayers={["top", "inner2", "inner5", "inner6", "bottom"]}
        maxLengthSkew={2.54}
      />
      <bus
        name="U12_inter_byte_DQS___9_9_"
        connections={[
          "DDR_046_U12_PATH",
          "DDR_045_U12_PATH",
          "DDR_053_U12_PATH",
          "DDR_052_U12_PATH",
        ]}
        routingPhaseIndex={0}
        pcbAllowedLayers={["top", "inner2", "inner5", "inner6", "bottom"]}
        maxLengthSkew={2.54}
      />
      <trace
        name="DDR_046_U11_PATH"
        from=".U4 > .pin307"
        to=".U11 > .pin33"
        thickness={0.089}
      />
      <trace
        name="DDR_045_U11_PATH"
        from=".U4 > .pin286"
        to=".U11 > .pin39"
        thickness={0.089}
      />
      <trace
        name="DDR_053_U11_PATH"
        from=".U4 > .pin254"
        to=".U11 > .pin16"
        thickness={0.089}
      />
      <trace
        name="DDR_052_U11_PATH"
        from=".U4 > .pin235"
        to=".U11 > .pin10"
        thickness={0.089}
      />
      <trace
        name="DDR_021_U11_PATH"
        from=".U4 > .pin58"
        to=".U11 > .pin52"
        thickness={0.089}
      />
      <trace
        name="DDR_020_U11_PATH"
        from=".U4 > .pin77"
        to=".U11 > .pin58"
        thickness={0.089}
      />
      <trace
        name="DDR_023_U12_PATH"
        from=".U4 > .pin177"
        to=".U12 > .pin52"
        thickness={0.089}
      />
      <trace
        name="DDR_022_U12_PATH"
        from=".U4 > .pin197"
        to=".U12 > .pin58"
        thickness={0.089}
      />
      <trace
        name="DDR_045_U12_PATH"
        from=".U4 > .pin286"
        to=".U12 > .pin39"
        thickness={0.089}
      />
      <trace
        name="DDR_046_U12_PATH"
        from=".U4 > .pin307"
        to=".U12 > .pin33"
        thickness={0.089}
      />
      <trace
        name="DDR_052_U12_PATH"
        from=".U4 > .pin235"
        to=".U12 > .pin10"
        thickness={0.089}
      />
      <trace
        name="DDR_053_U12_PATH"
        from=".U4 > .pin254"
        to=".U12 > .pin16"
        thickness={0.089}
      />
      <differentialpair
        pcbTraceGap={0.0889}
        maxUncoupledLength={7.5}
        name="U11_DQS0"
        positiveConnection="DDR_046_U11_PATH"
        negativeConnection="DDR_045_U11_PATH"
        maxLengthSkew={0.254}
      />
      <differentialpair
        pcbTraceGap={0.0889}
        maxUncoupledLength={7.5}
        name="U11_DQS1"
        positiveConnection="DDR_053_U11_PATH"
        negativeConnection="DDR_052_U11_PATH"
        maxLengthSkew={0.254}
      />
      <differentialpair
        pcbTraceGap={0.0889}
        maxUncoupledLength={7.5}
        name="U11_clock"
        positiveConnection="DDR_021_U11_PATH"
        negativeConnection="DDR_020_U11_PATH"
        maxLengthSkew={0.254}
      />
      <differentialpair
        pcbTraceGap={0.0889}
        maxUncoupledLength={7.5}
        name="U12_clock"
        positiveConnection="DDR_023_U12_PATH"
        negativeConnection="DDR_022_U12_PATH"
        maxLengthSkew={0.254}
      />
      <differentialpair
        name="U12_DQS0"
        positiveConnection="DDR_046_U12_PATH"
        negativeConnection="DDR_045_U12_PATH"
        pcbTraceGap={0.0889}
        maxUncoupledLength={7.5}
        maxLengthSkew={0.254}
      />
      <differentialpair
        name="U12_DQS1"
        positiveConnection="DDR_053_U12_PATH"
        negativeConnection="DDR_052_U12_PATH"
        pcbTraceGap={0.0889}
        maxUncoupledLength={7.5}
        maxLengthSkew={0.254}
      />
    </board>
  )
}
