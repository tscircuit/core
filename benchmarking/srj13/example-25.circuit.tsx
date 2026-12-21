import { A_920_E52A2021S10100 } from "./parts/A_920_E52A2021S10100"
import { HDMI_001_19PCBTP } from "./parts/HDMI_001_19PCBTP"
import { IRF540NPBF } from "./parts/IRF540NPBF"
import { IRF640NSTRLPBF } from "./parts/IRF640NSTRLPBF"
import { RK09K1110077 } from "./parts/RK09K1110077"
import { SP3232EEN_L_TR } from "./parts/SP3232EEN_L_TR"
import { TYPE_C_16PIN_2MD_073_ } from "./parts/TYPE_C_16PIN_2MD_073_"
import { pinLabels } from "./pinLabels"

export default function Example25() {
  return (
    <board
      width={110}
      height={91}
      schematicDisabled
      routeRemaining
      minTraceWidth={0.1}
      minViaPadDiameter={0.3}
      minViaHoleDiameter={0.2}
      minTraceToPadEdgeClearance={0.1}
    >
      <autoroutingphase name="Buses" phaseIndex={0} autorouter="bus_lanes" />
      <bus
        name="J2_U1"
        routingPhaseIndex={0}
        connections={[
          "J2_U1_01",
          "J2_U1_02",
          "J2_U1_03",
          "J2_U1_04",
          "J2_U1_05",
          "J2_U1_06",
          "J2_U1_07",
          "J2_U1_08",
          "J2_U1_09",
          "J2_U1_10",
          "J2_U1_11",
          "J2_U1_12",
          "J2_U1_13",
          "J2_U1_14",
          "J2_U1_15",
          "J2_U1_16",
          "J2_U1_17",
        ]}
      />
      <bus
        name="J4_U2"
        routingPhaseIndex={0}
        connections={[
          "J4_U2_01",
          "J4_U2_02",
          "J4_U2_03",
          "J4_U2_04",
          "J4_U2_05",
          "J4_U2_06",
          "J4_U2_07",
          "J4_U2_08",
        ]}
      />
      <bus
        name="J5_U2"
        routingPhaseIndex={0}
        connections={[
          "J5_U2_01",
          "J5_U2_02",
          "J5_U2_03",
          "J5_U2_04",
          "J5_U2_05",
          "J5_U2_06",
        ]}
      />
      <bus
        name="J6_U2"
        routingPhaseIndex={0}
        connections={[
          "J6_U2_01",
          "J6_U2_02",
          "J6_U2_03",
          "J6_U2_04",
          "J6_U2_05",
        ]}
      />
      <bus
        name="J6_U3"
        routingPhaseIndex={0}
        connections={[
          "J6_U3_01",
          "J6_U3_02",
          "J6_U3_03",
          "J6_U3_04",
          "J6_U3_05",
        ]}
      />
      <bus
        name="J7_U1"
        routingPhaseIndex={0}
        connections={[
          "J7_U1_01",
          "J7_U1_02",
          "J7_U1_03",
          "J7_U1_04",
          "J7_U1_05",
          "J7_U1_06",
          "J7_U1_07",
          "J7_U1_08",
          "J7_U1_09",
          "J7_U1_10",
          "J7_U1_11",
          "J7_U1_12",
          "J7_U1_13",
          "J7_U1_14",
        ]}
      />
      <bus
        name="J8_U1"
        routingPhaseIndex={0}
        connections={["J8_U1_01", "J8_U1_02", "J8_U1_03"]}
      />
      <bus
        name="J9_U2"
        routingPhaseIndex={0}
        connections={[
          "J9_U2_01",
          "J9_U2_02",
          "J9_U2_03",
          "J9_U2_04",
          "J9_U2_05",
          "J9_U2_06",
          "J9_U2_07",
          "J9_U2_08",
        ]}
      />
      <bus
        name="J10_U3"
        routingPhaseIndex={0}
        connections={[
          "J10_U3_01",
          "J10_U3_02",
          "J10_U3_03",
          "J10_U3_04",
          "J10_U3_05",
          "J10_U3_06",
          "J10_U3_07",
          "J10_U3_08",
          "J10_U3_09",
          "J10_U3_10",
          "J10_U3_11",
          "J10_U3_12",
          "J10_U3_13",
          "J10_U3_14",
          "J10_U3_15",
          "J10_U3_16",
          "J10_U3_17",
        ]}
      />
      <bus
        name="J13_U3"
        routingPhaseIndex={0}
        connections={[
          "J13_U3_01",
          "J13_U3_02",
          "J13_U3_03",
          "J13_U3_04",
          "J13_U3_05",
          "J13_U3_06",
        ]}
      />
      <bus
        name="U_AUX10_U1"
        routingPhaseIndex={0}
        connections={[
          "U_AUX10_U1_01",
          "U_AUX10_U1_02",
          "U_AUX10_U1_03",
          "U_AUX10_U1_04",
          "U_AUX10_U1_05",
          "U_AUX10_U1_06",
          "U_AUX10_U1_07",
          "U_AUX10_U1_08",
          "U_AUX10_U1_09",
          "U_AUX10_U1_10",
          "U_AUX10_U1_11",
          "U_AUX10_U1_12",
          "U_AUX10_U1_13",
          "U_AUX10_U1_14",
          "U_AUX10_U1_15",
          "U_AUX10_U1_16",
          "U_AUX10_U1_17",
          "U_AUX10_U1_18",
        ]}
      />
      <bus
        name="U_AUX14_U1"
        routingPhaseIndex={0}
        connections={[
          "U_AUX14_U1_01",
          "U_AUX14_U1_02",
          "U_AUX14_U1_03",
          "U_AUX14_U1_04",
          "U_AUX14_U1_05",
          "U_AUX14_U1_06",
          "U_AUX14_U1_07",
          "U_AUX14_U1_08",
          "U_AUX14_U1_09",
          "U_AUX14_U1_10",
          "U_AUX14_U1_11",
          "U_AUX14_U1_12",
          "U_AUX14_U1_13",
          "U_AUX14_U1_14",
          "U_AUX14_U1_15",
          "U_AUX14_U1_16",
          "U_AUX14_U1_17",
          "U_AUX14_U1_18",
          "U_AUX14_U1_19",
        ]}
      />

      <RK09K1110077
        name="J1"
        pcbX={-52.2}
        pcbY={-18.67}
        pcbRotation={180}
        allowOffBoard
      />
      <HDMI_001_19PCBTP
        name="J2"
        pcbX={-47.55}
        pcbY={-0.82}
        pcbRotation={270}
        allowOffBoard
      />
      <capacitor
        name="CJ2_1"
        pcbX={-38.71}
        pcbY={-2.62}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="RJ2_2"
        pcbX={-38.265}
        pcbY={-0.475}
        pcbRotation={270}
        footprint="0603"
        resistance="22R"
      />
      <chip
        name="J3"
        pcbX={-50.09}
        pcbY={17.85}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow8_rows2_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <TYPE_C_16PIN_2MD_073_
        name="J4"
        pcbX={49.65}
        pcbY={-32.1}
        pcbRotation={90}
        allowOffBoard
      />
      <chip
        name="J5"
        pcbX={51.37}
        pcbY={-11.41}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="J6"
        pcbX={51.37}
        pcbY={20.69}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow12_rows1_p2.56mm"
        pinLabels={pinLabels(12)}
      />
      <SP3232EEN_L_TR
        name="J7"
        pcbX={-22.5}
        pcbY={40.6}
        pcbRotation={180}
        allowOffBoard
      />
      <A_920_E52A2021S10100
        name="J8"
        pcbX={-8.6}
        pcbY={40.95}
        pcbRotation={180}
        allowOffBoard
      />
      <chip
        name="J9"
        pcbX={13.9}
        pcbY={41.87}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow10_rows1_p2.56mm"
        pinLabels={pinLabels(10)}
      />
      <HDMI_001_19PCBTP name="J10" pcbX={-20.62} pcbY={-38.05} allowOffBoard />
      <capacitor
        name="CJ10_1"
        pcbX={-24.355}
        pcbY={-30.625}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="RJ10_2"
        pcbX={-21.305}
        pcbY={-29.515}
        pcbRotation={180}
        footprint="0603"
        resistance="22R"
      />
      <chip
        name="J11"
        pcbX={-5.07}
        pcbY={-41.15}
        allowOffBoard
        footprint="pinrow4_rows2_p2mm"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CJ11_1"
        pcbX={-6.512}
        pcbY={-35.99}
        footprint="0201"
        capacitance="100nF"
      />
      <chip
        name="J12"
        pcbX={7.18}
        pcbY={-41.9}
        allowOffBoard
        footprint="pinrow3_p2.5mm"
        pinLabels={pinLabels(3)}
      />
      <chip
        name="J13"
        pcbX={22.55}
        pcbY={-40.59}
        allowOffBoard
        footprint="pinrow8_rows2_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="U1"
        pcbX={-16}
        pcbY={6}
        footprint="qfp128_w14_h14_p0.4mm"
        pinLabels={pinLabels(128)}
      />
      <resistor
        name="R18"
        pcbX={-20.1}
        pcbY={-6.1}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <resistor
        name="R110"
        pcbX={-18.025}
        pcbY={17.343}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C113"
        pcbX={-29.9}
        pcbY={11.1}
        footprint="0603"
        capacitance="100nF"
      />
      <chip
        name="U2"
        pcbX={16}
        pcbY={6}
        pcbRotation={90}
        footprint="lqfp64_w10_h10_p0.5mm"
        pinLabels={pinLabels(64)}
      />
      <capacitor
        name="C23"
        pcbX={22.525}
        pcbY={-3.545}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <capacitor
        name="C25"
        pcbX={5.55}
        pcbY={0.022}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R28"
        pcbX={20.059}
        pcbY={-6.534}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <chip
        name="U3"
        pcbX={0}
        pcbY={-12}
        footprint="tssop38_w4_p0.5mm"
        pinLabels={pinLabels(38)}
      />
      <capacitor
        name="C31"
        pcbX={5.908}
        pcbY={-21.875}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C33"
        pcbX={-7.005}
        pcbY={-20.395}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <capacitor
        name="C35"
        pcbX={6.785}
        pcbY={-19.525}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C11"
        pcbX={-14.85}
        pcbY={17.07}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R12"
        pcbX={-16}
        pcbY={-5.775}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C13"
        pcbX={-4.69}
        pcbY={6}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R14"
        pcbX={-4.47}
        pcbY={2.55}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C15"
        pcbX={-4.025}
        pcbY={9.45}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C21"
        pcbX={16}
        pcbY={15.575}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R22"
        pcbX={25.66}
        pcbY={6}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R24"
        pcbX={16}
        pcbY={-4.125}
        footprint="0603"
        resistance="10k"
      />
      <resistor
        name="R26"
        pcbX={6.12}
        pcbY={6}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C27"
        pcbX={5.675}
        pcbY={9.45}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R32"
        pcbX={-6.88}
        pcbY={-12}
        footprint="0402"
        resistance="10k"
      />
      <resistor
        name="R34"
        pcbX={6.66}
        pcbY={-12}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R36"
        pcbX={-7.325}
        pcbY={-8.55}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C37"
        pcbX={-6.66}
        pcbY={-15.45}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R38"
        pcbX={6.88}
        pcbY={-8.55}
        footprint="0402"
        resistance="10k"
      />
      <chip
        name="Q1"
        pcbX={20.779}
        pcbY={-25.467}
        pcbRotation={90}
        footprint="to220"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA1_1"
        pcbX={13.769}
        pcbY={-20.308}
        pcbRotation={270}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA1_2"
        pcbX={15.264}
        pcbY={-18.787}
        pcbRotation={90}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="Q2"
        pcbX={-26.86}
        pcbY={-17.449}
        pcbRotation={180}
        footprint="sot223"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA2_1"
        pcbX={-22.002}
        pcbY={-9.759}
        footprint="0201"
        capacitance="1uF"
      />
      <IRF540NPBF name="Q3" pcbX={36.908} pcbY={-1.893} pcbRotation={270} />
      <resistor
        name="RA3_1"
        pcbX={29.788}
        pcbY={2.627}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <IRF640NSTRLPBF name="Q4" pcbX={17.088} pcbY={22.837} />
      <capacitor
        name="CA4_1"
        pcbX={14.658}
        pcbY={29.427}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="RA4_2"
        pcbX={10.673}
        pcbY={30.225}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="C_BULK5"
        pcbX={-18.204}
        pcbY={25.852}
        pcbRotation={90}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX6"
        pcbX={30.473}
        pcbY={-15.884}
        pcbRotation={180}
        footprint="pushbutton_4pin"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA6_1"
        pcbX={32.828}
        pcbY={-23.134}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <IRF540NPBF name="Q7" pcbX={30.592} pcbY={19.172} pcbRotation={270} />
      <resistor
        name="RA7_1"
        pcbX={37.712}
        pcbY={23.692}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA7_2"
        pcbX={28.593}
        pcbY={11.982}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="RA7_3"
        pcbX={36.127}
        pcbY={25.302}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="U_AUX8"
        pcbX={-32.435}
        pcbY={22.546}
        footprint="soic14_w3.9mm_p1.27mm"
        pinLabels={pinLabels(14)}
      />
      <capacitor
        name="CA8_1"
        pcbX={-38.419}
        pcbY={25.881}
        pcbRotation={180}
        footprint="0603"
        capacitance="1uF"
      />
      <resistor
        name="RA8_2"
        pcbX={-37.41}
        pcbY={23.44}
        pcbRotation={270}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="Q9"
        pcbX={41.493}
        pcbY={-12.497}
        pcbRotation={90}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA9_1"
        pcbX={43.741}
        pcbY={-9.287}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX10"
        pcbX={-39.243}
        pcbY={-36.783}
        pcbRotation={180}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA10_1"
        pcbX={-42.702}
        pcbY={-40.993}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="RA10_2"
        pcbX={-45.257}
        pcbY={-39.861}
        pcbRotation={270}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX11"
        pcbX={-38.856}
        pcbY={36.868}
        pcbRotation={270}
        footprint="pushbutton_4pin"
        pinLabels={pinLabels(4)}
      />
      <resistor
        name="RA11_1"
        pcbX={-45.322}
        pcbY={31.403}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX12"
        pcbX={2.678}
        pcbY={19.034}
        footprint="soic16_w3.9mm_p1.27mm"
        pinLabels={pinLabels(16)}
      />
      <capacitor
        name="CA12_1"
        pcbX={-3.306}
        pcbY={15.699}
        pcbRotation={180}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX13"
        pcbX={-7.49}
        pcbY={19.597}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA13_1"
        pcbX={-7.564}
        pcbY={23.807}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX14"
        pcbX={-31.967}
        pcbY={-5.554}
        pcbRotation={180}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <capacitor
        name="CA14_1"
        pcbX={-28.053}
        pcbY={-0.839}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="RA14_2"
        pcbX={-27.448}
        pcbY={-2.22}
        pcbRotation={180}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="Q15"
        pcbX={37.612}
        pcbY={36.541}
        pcbRotation={270}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA15_1"
        pcbX={34.011}
        pcbY={39.761}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="U_AUX16"
        pcbX={-49.842}
        pcbY={-33.091}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA16_1"
        pcbX={-46.522}
        pcbY={-34.722}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX17"
        pcbX={2.7}
        pcbY={-26.443}
        pcbRotation={90}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <resistor
        name="RA17_1"
        pcbX={6.614}
        pcbY={-31.158}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="U_AUX18"
        pcbX={37.383}
        pcbY={29.822}
        pcbRotation={180}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA18_1"
        pcbX={41.287}
        pcbY={25.612}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX19"
        pcbX={-49.741}
        pcbY={39.867}
        pcbRotation={270}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA19_1"
        pcbX={-45.889}
        pcbY={40.766}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="Q20"
        pcbX={-4.062}
        pcbY={-26.173}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA20_1"
        pcbX={-7.272}
        pcbY={-24.641}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="Q21"
        pcbX={31.016}
        pcbY={-30.042}
        pcbRotation={90}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA21_1"
        pcbX={31.436}
        pcbY={-25.942}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="Q22"
        pcbX={13.448}
        pcbY={-11.854}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA22_1"
        pcbX={9.643}
        pcbY={-15.954}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX23"
        pcbX={-11.473}
        pcbY={-16.117}
        pcbRotation={270}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA23_1"
        pcbX={-14.899}
        pcbY={-19.746}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="CA23_2"
        pcbX={-10.287}
        pcbY={-12.797}
        pcbRotation={180}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX24"
        pcbX={41.036}
        pcbY={12.514}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <capacitor
        name="CA24_1"
        pcbX={36.679}
        pcbY={10.961}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX25"
        pcbX={-0.351}
        pcbY={-1.819}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA25_1"
        pcbX={-0.425}
        pcbY={2.391}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX26"
        pcbX={-32.574}
        pcbY={5.193}
        pcbRotation={180}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA26_1"
        pcbX={-29.115}
        pcbY={9.403}
        footprint="0402"
        capacitance="1uF"
      />

      <trace from=".J2 > .pin1" to=".CJ2_1 > .pin1" />
      <trace from=".CJ2_1 > .pin2" to="net.GND" />
      <trace from=".J2 > .pin2" to=".RJ2_2 > .pin1" />
      <trace from=".RJ2_2 > .pin2" to="net.GND" />
      <trace from=".J10 > .pin1" to=".CJ10_1 > .pin1" />
      <trace from=".CJ10_1 > .pin2" to="net.GND" />
      <trace from=".J10 > .pin2" to=".RJ10_2 > .pin1" />
      <trace from=".RJ10_2 > .pin2" to="net.GND" />
      <trace from=".J11 > .pin1" to=".CJ11_1 > .pin1" />
      <trace from=".CJ11_1 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin8" to=".R18 > .pin1" />
      <trace from=".R18 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin10" to=".R110 > .pin1" />
      <trace from=".R110 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin13" to=".C113 > .pin1" />
      <trace from=".C113 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin3" to=".C23 > .pin1" />
      <trace from=".C23 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin5" to=".C25 > .pin1" />
      <trace from=".C25 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin8" to=".R28 > .pin1" />
      <trace from=".R28 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin1" to=".C31 > .pin1" />
      <trace from=".C31 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin3" to=".C33 > .pin1" />
      <trace from=".C33 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin5" to=".C35 > .pin1" />
      <trace from=".C35 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin5" to=".C15 > .pin1" />
      <trace from=".C15 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin1" to=".C21 > .pin1" />
      <trace from=".C21 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin2" to=".R22 > .pin1" />
      <trace from=".R22 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin4" to=".R24 > .pin1" />
      <trace from=".R24 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin6" to=".R26 > .pin1" />
      <trace from=".R26 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin7" to=".C27 > .pin1" />
      <trace from=".C27 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin2" to=".R32 > .pin1" />
      <trace from=".R32 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin4" to=".R34 > .pin1" />
      <trace from=".R34 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin6" to=".R36 > .pin1" />
      <trace from=".R36 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin7" to=".C37 > .pin1" />
      <trace from=".C37 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin8" to=".R38 > .pin1" />
      <trace from=".R38 > .pin2" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".RA1_1 > .pin1" />
      <trace from=".RA1_1 > .pin2" to="net.GND" />
      <trace from=".Q1 > .pin2" to=".CA1_2 > .pin1" />
      <trace from=".CA1_2 > .pin2" to="net.GND" />
      <trace from=".Q2 > .pin1" to=".CA2_1 > .pin1" />
      <trace from=".CA2_1 > .pin2" to="net.GND" />
      <trace from=".Q3 > .pin1" to=".RA3_1 > .pin1" />
      <trace from=".RA3_1 > .pin2" to="net.GND" />
      <trace from=".Q4 > .pin1" to=".CA4_1 > .pin1" />
      <trace from=".CA4_1 > .pin2" to="net.GND" />
      <trace from=".Q4 > .pin2" to=".RA4_2 > .pin1" />
      <trace from=".RA4_2 > .pin2" to="net.GND" />
      <trace from=".U_AUX6 > .pin1" to=".CA6_1 > .pin1" />
      <trace from=".CA6_1 > .pin2" to="net.GND" />
      <trace from=".Q7 > .pin1" to=".RA7_1 > .pin1" />
      <trace from=".RA7_1 > .pin2" to="net.GND" />
      <trace from=".Q7 > .pin2" to=".CA7_2 > .pin1" />
      <trace from=".CA7_2 > .pin2" to="net.GND" />
      <trace from=".Q7 > .pin3" to=".RA7_3 > .pin1" />
      <trace from=".RA7_3 > .pin2" to="net.GND" />
      <trace from=".U_AUX8 > .pin1" to=".CA8_1 > .pin1" />
      <trace from=".CA8_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX8 > .pin2" to=".RA8_2 > .pin1" />
      <trace from=".RA8_2 > .pin2" to="net.GND" />
      <trace from=".Q9 > .pin1" to=".RA9_1 > .pin1" />
      <trace from=".RA9_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX10 > .pin1" to=".CA10_1 > .pin1" />
      <trace from=".CA10_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX10 > .pin2" to=".RA10_2 > .pin1" />
      <trace from=".RA10_2 > .pin2" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to=".RA11_1 > .pin1" />
      <trace from=".RA11_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to=".CA12_1 > .pin1" />
      <trace from=".CA12_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX13 > .pin1" to=".RA13_1 > .pin1" />
      <trace from=".RA13_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX14 > .pin1" to=".CA14_1 > .pin1" />
      <trace from=".CA14_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX14 > .pin2" to=".RA14_2 > .pin1" />
      <trace from=".RA14_2 > .pin2" to="net.GND" />
      <trace from=".Q15 > .pin1" to=".RA15_1 > .pin1" />
      <trace from=".RA15_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX16 > .pin1" to=".CA16_1 > .pin1" />
      <trace from=".CA16_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX17 > .pin1" to=".RA17_1 > .pin1" />
      <trace from=".RA17_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX18 > .pin1" to=".CA18_1 > .pin1" />
      <trace from=".CA18_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX19 > .pin1" to=".RA19_1 > .pin1" />
      <trace from=".RA19_1 > .pin2" to="net.GND" />
      <trace from=".Q20 > .pin1" to=".CA20_1 > .pin1" />
      <trace from=".CA20_1 > .pin2" to="net.GND" />
      <trace from=".Q21 > .pin1" to=".RA21_1 > .pin1" />
      <trace from=".RA21_1 > .pin2" to="net.GND" />
      <trace from=".Q22 > .pin1" to=".CA22_1 > .pin1" />
      <trace from=".CA22_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX23 > .pin1" to=".RA23_1 > .pin1" />
      <trace from=".RA23_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX23 > .pin2" to=".CA23_2 > .pin1" />
      <trace from=".CA23_2 > .pin2" to="net.GND" />
      <trace from=".U_AUX24 > .pin1" to=".CA24_1 > .pin1" />
      <trace from=".CA24_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX25 > .pin1" to=".RA25_1 > .pin1" />
      <trace from=".RA25_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX26 > .pin1" to=".CA26_1 > .pin1" />
      <trace from=".CA26_1 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin1" to="net.V5" />
      <trace from=".J1 > .pin3" to="net.GND" />
      <trace from=".J1 > .pin4" to="net.GND" />
      <trace from=".J1 > .pin5" to="net.GND" />
      <trace from=".J1 > .pin2" to=".U1 > .pin6" />
      <trace from=".J2 > .pin18" to="net.V5" />
      <trace from=".J2 > .pin17" to="net.GND" />
      <trace from=".J2 > .pin20" to="net.GND" />
      <trace from=".J2 > .pin21" to="net.GND" />
      <trace from=".J2 > .pin22" to="net.GND" />
      <trace from=".J2 > .pin23" to="net.GND" />
      <trace name="J2_U1_01" from=".J2 > .pin1" to=".U1 > .pin14" />
      <trace name="J2_U1_02" from=".J2 > .pin2" to=".U1 > .pin15" />
      <trace name="J2_U1_03" from=".J2 > .pin3" to=".U1 > .pin16" />
      <trace name="J2_U1_04" from=".J2 > .pin4" to=".U1 > .pin17" />
      <trace name="J2_U1_05" from=".J2 > .pin5" to=".U1 > .pin18" />
      <trace name="J2_U1_06" from=".J2 > .pin6" to=".U1 > .pin19" />
      <trace name="J2_U1_07" from=".J2 > .pin7" to=".U1 > .pin20" />
      <trace name="J2_U1_08" from=".J2 > .pin8" to=".U1 > .pin21" />
      <trace name="J2_U1_09" from=".J2 > .pin9" to=".U1 > .pin22" />
      <trace name="J2_U1_10" from=".J2 > .pin10" to=".U1 > .pin23" />
      <trace name="J2_U1_11" from=".J2 > .pin11" to=".U1 > .pin24" />
      <trace name="J2_U1_12" from=".J2 > .pin12" to=".U1 > .pin25" />
      <trace name="J2_U1_13" from=".J2 > .pin13" to=".U1 > .pin26" />
      <trace name="J2_U1_14" from=".J2 > .pin14" to=".U1 > .pin27" />
      <trace name="J2_U1_15" from=".J2 > .pin15" to=".U1 > .pin28" />
      <trace name="J2_U1_16" from=".J2 > .pin16" to=".U1 > .pin29" />
      <trace name="J2_U1_17" from=".J2 > .pin19" to=".U1 > .pin30" />
      <trace from=".J3 > .pin1" to="net.V5" />
      <trace from=".J3 > .pin8" to="net.GND" />
      <trace from=".J3 > .pin2" to=".U1 > .pin31" />
      <trace from=".J3 > .pin3" to=".U1 > .pin32" />
      <trace from=".J3 > .pin4" to=".U1 > .pin33" />
      <trace from=".J3 > .pin5" to=".U1 > .pin34" />
      <trace from=".J3 > .pin6" to=".U1 > .pin35" />
      <trace from=".J3 > .pin7" to=".U1 > .pin36" />
      <trace from=".J4 > .pin18" to="net.V5" />
      <trace from=".J4 > .pin27" to="net.V5" />
      <trace from=".J4 > .pin13" to="net.GND" />
      <trace from=".J4 > .pin14" to="net.GND" />
      <trace from=".J4 > .pin15" to="net.GND" />
      <trace from=".J4 > .pin16" to="net.GND" />
      <trace from=".J4 > .pin17" to="net.GND" />
      <trace from=".J4 > .pin28" to="net.GND" />
      <trace name="J4_U2_01" from=".J4 > .pin19" to=".U2 > .pin9" />
      <trace name="J4_U2_02" from=".J4 > .pin20" to=".U2 > .pin10" />
      <trace name="J4_U2_03" from=".J4 > .pin21" to=".U2 > .pin11" />
      <trace name="J4_U2_04" from=".J4 > .pin22" to=".U2 > .pin12" />
      <trace name="J4_U2_05" from=".J4 > .pin23" to=".U2 > .pin13" />
      <trace name="J4_U2_06" from=".J4 > .pin24" to=".U2 > .pin14" />
      <trace name="J4_U2_07" from=".J4 > .pin25" to=".U2 > .pin15" />
      <trace name="J4_U2_08" from=".J4 > .pin26" to=".U2 > .pin16" />
      <trace from=".J5 > .pin1" to="net.V5" />
      <trace from=".J5 > .pin8" to="net.GND" />
      <trace name="J5_U2_01" from=".J5 > .pin2" to=".U2 > .pin17" />
      <trace name="J5_U2_02" from=".J5 > .pin3" to=".U2 > .pin18" />
      <trace name="J5_U2_03" from=".J5 > .pin4" to=".U2 > .pin19" />
      <trace name="J5_U2_04" from=".J5 > .pin5" to=".U2 > .pin20" />
      <trace name="J5_U2_05" from=".J5 > .pin6" to=".U2 > .pin21" />
      <trace name="J5_U2_06" from=".J5 > .pin7" to=".U2 > .pin22" />
      <trace from=".J6 > .pin1" to="net.V5" />
      <trace from=".J6 > .pin12" to="net.GND" />
      <trace name="J6_U2_01" from=".J6 > .pin2" to=".U2 > .pin23" />
      <trace name="J6_U2_02" from=".J6 > .pin3" to=".U2 > .pin24" />
      <trace name="J6_U2_03" from=".J6 > .pin4" to=".U2 > .pin25" />
      <trace name="J6_U2_04" from=".J6 > .pin5" to=".U2 > .pin26" />
      <trace name="J6_U2_05" from=".J6 > .pin6" to=".U2 > .pin27" />
      <trace name="J6_U3_01" from=".J6 > .pin7" to=".U3 > .pin9" />
      <trace name="J6_U3_02" from=".J6 > .pin8" to=".U3 > .pin10" />
      <trace name="J6_U3_03" from=".J6 > .pin9" to=".U3 > .pin11" />
      <trace name="J6_U3_04" from=".J6 > .pin10" to=".U3 > .pin12" />
      <trace name="J6_U3_05" from=".J6 > .pin11" to=".U3 > .pin13" />
      <trace from=".J7 > .pin16" to="net.V5" />
      <trace from=".J7 > .pin15" to="net.GND" />
      <trace name="J7_U1_01" from=".J7 > .pin1" to=".U1 > .pin37" />
      <trace name="J7_U1_02" from=".J7 > .pin2" to=".U1 > .pin38" />
      <trace name="J7_U1_03" from=".J7 > .pin3" to=".U1 > .pin39" />
      <trace name="J7_U1_04" from=".J7 > .pin4" to=".U1 > .pin40" />
      <trace name="J7_U1_05" from=".J7 > .pin5" to=".U1 > .pin41" />
      <trace name="J7_U1_06" from=".J7 > .pin6" to=".U1 > .pin42" />
      <trace name="J7_U1_07" from=".J7 > .pin7" to=".U1 > .pin43" />
      <trace name="J7_U1_08" from=".J7 > .pin8" to=".U1 > .pin44" />
      <trace name="J7_U1_09" from=".J7 > .pin9" to=".U1 > .pin45" />
      <trace name="J7_U1_10" from=".J7 > .pin10" to=".U1 > .pin46" />
      <trace name="J7_U1_11" from=".J7 > .pin11" to=".U1 > .pin47" />
      <trace name="J7_U1_12" from=".J7 > .pin12" to=".U1 > .pin48" />
      <trace name="J7_U1_13" from=".J7 > .pin13" to=".U1 > .pin49" />
      <trace name="J7_U1_14" from=".J7 > .pin14" to=".U1 > .pin50" />
      <trace from=".J8 > .pin1" to="net.V5" />
      <trace from=".J8 > .pin5" to="net.GND" />
      <trace from=".J8 > .pin6" to="net.GND" />
      <trace from=".J8 > .pin7" to="net.GND" />
      <trace from=".J8 > .pin8" to="net.GND" />
      <trace from=".J8 > .pin9" to="net.GND" />
      <trace name="J8_U1_01" from=".J8 > .pin2" to=".U1 > .pin51" />
      <trace name="J8_U1_02" from=".J8 > .pin3" to=".U1 > .pin52" />
      <trace name="J8_U1_03" from=".J8 > .pin4" to=".U1 > .pin53" />
      <trace from=".J9 > .pin1" to="net.V5" />
      <trace from=".J9 > .pin10" to="net.GND" />
      <trace name="J9_U2_01" from=".J9 > .pin2" to=".U2 > .pin28" />
      <trace name="J9_U2_02" from=".J9 > .pin3" to=".U2 > .pin29" />
      <trace name="J9_U2_03" from=".J9 > .pin4" to=".U2 > .pin30" />
      <trace name="J9_U2_04" from=".J9 > .pin5" to=".U2 > .pin31" />
      <trace name="J9_U2_05" from=".J9 > .pin6" to=".U2 > .pin32" />
      <trace name="J9_U2_06" from=".J9 > .pin7" to=".U2 > .pin33" />
      <trace name="J9_U2_07" from=".J9 > .pin8" to=".U2 > .pin34" />
      <trace name="J9_U2_08" from=".J9 > .pin9" to=".U2 > .pin35" />
      <trace from=".J10 > .pin18" to="net.V5" />
      <trace from=".J10 > .pin17" to="net.GND" />
      <trace from=".J10 > .pin20" to="net.GND" />
      <trace from=".J10 > .pin21" to="net.GND" />
      <trace from=".J10 > .pin22" to="net.GND" />
      <trace from=".J10 > .pin23" to="net.GND" />
      <trace name="J10_U3_01" from=".J10 > .pin1" to=".U3 > .pin14" />
      <trace name="J10_U3_02" from=".J10 > .pin2" to=".U3 > .pin15" />
      <trace name="J10_U3_03" from=".J10 > .pin3" to=".U3 > .pin16" />
      <trace name="J10_U3_04" from=".J10 > .pin4" to=".U3 > .pin17" />
      <trace name="J10_U3_05" from=".J10 > .pin5" to=".U3 > .pin18" />
      <trace name="J10_U3_06" from=".J10 > .pin6" to=".U3 > .pin19" />
      <trace name="J10_U3_07" from=".J10 > .pin7" to=".U3 > .pin20" />
      <trace name="J10_U3_08" from=".J10 > .pin8" to=".U3 > .pin21" />
      <trace name="J10_U3_09" from=".J10 > .pin9" to=".U3 > .pin22" />
      <trace name="J10_U3_10" from=".J10 > .pin10" to=".U3 > .pin23" />
      <trace name="J10_U3_11" from=".J10 > .pin11" to=".U3 > .pin24" />
      <trace name="J10_U3_12" from=".J10 > .pin12" to=".U3 > .pin25" />
      <trace name="J10_U3_13" from=".J10 > .pin13" to=".U3 > .pin26" />
      <trace name="J10_U3_14" from=".J10 > .pin14" to=".U3 > .pin27" />
      <trace name="J10_U3_15" from=".J10 > .pin15" to=".U3 > .pin28" />
      <trace name="J10_U3_16" from=".J10 > .pin16" to=".U3 > .pin29" />
      <trace name="J10_U3_17" from=".J10 > .pin19" to=".U3 > .pin30" />
      <trace from=".J11 > .pin1" to="net.V5" />
      <trace from=".J11 > .pin4" to="net.GND" />
      <trace from=".J11 > .pin2" to=".U3 > .pin31" />
      <trace from=".J11 > .pin3" to=".U3 > .pin32" />
      <trace from=".J12 > .pin1" to="net.V5" />
      <trace from=".J12 > .pin2" to="net.GND" />
      <trace from=".J12 > .pin3" to="net.GND" />
      <trace from=".J13 > .pin1" to="net.V5" />
      <trace from=".J13 > .pin8" to="net.GND" />
      <trace name="J13_U3_01" from=".J13 > .pin2" to=".U3 > .pin33" />
      <trace name="J13_U3_02" from=".J13 > .pin3" to=".U3 > .pin34" />
      <trace name="J13_U3_03" from=".J13 > .pin4" to=".U3 > .pin35" />
      <trace name="J13_U3_04" from=".J13 > .pin5" to=".U3 > .pin36" />
      <trace name="J13_U3_05" from=".J13 > .pin6" to=".U3 > .pin37" />
      <trace name="J13_U3_06" from=".J13 > .pin7" to=".U3 > .pin38" />
      <trace from=".U_AUX8 > .pin3" to="net.SDA" />
      <trace from=".U_AUX8 > .pin4" to="net.SCL" />
      <trace from=".U_AUX12 > .pin2" to="net.SDA" />
      <trace from=".U_AUX12 > .pin3" to="net.SCL" />
      <trace from=".U1 > .pin11" to="net.SDA" />
      <trace from=".U1 > .pin12" to="net.SCL" />
      <trace from=".U2 > .pin36" to="net.SDA" />
      <trace from=".U2 > .pin37" to="net.SCL" />
      <trace from=".Q1 > .pin2" to="net.V5" />
      <trace from=".Q1 > .pin3" to="net.GND" />
      <trace from=".Q2 > .pin2" to="net.V5" />
      <trace from=".Q2 > .pin4" to="net.V5" />
      <trace from=".Q2 > .pin3" to="net.GND" />
      <trace from=".Q3 > .pin2" to="net.V5" />
      <trace from=".Q3 > .pin3" to="net.GND" />
      <trace from=".Q4 > .pin2" to="net.V5" />
      <trace from=".Q4 > .pin4" to="net.V5" />
      <trace from=".Q4 > .pin3" to="net.GND" />
      <trace from=".U_AUX6 > .pin1" to="net.V5" />
      <trace from=".U_AUX6 > .pin4" to="net.GND" />
      <trace from=".Q7 > .pin2" to="net.V5" />
      <trace from=".Q7 > .pin3" to="net.GND" />
      <trace from=".U_AUX8 > .pin1" to="net.V5" />
      <trace from=".U_AUX8 > .pin14" to="net.GND" />
      <trace from=".Q9 > .pin2" to="net.V5" />
      <trace from=".Q9 > .pin3" to="net.GND" />
      <trace from=".U_AUX10 > .pin1" to="net.V5" />
      <trace from=".U_AUX10 > .pin20" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to="net.V5" />
      <trace from=".U_AUX11 > .pin4" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to="net.V5" />
      <trace from=".U_AUX12 > .pin16" to="net.GND" />
      <trace from=".U_AUX13 > .pin1" to="net.V5" />
      <trace from=".U_AUX13 > .pin20" to="net.GND" />
      <trace from=".U_AUX14 > .pin1" to="net.V5" />
      <trace from=".U_AUX14 > .pin21" to="net.GND" />
      <trace from=".Q15 > .pin2" to="net.V5" />
      <trace from=".Q15 > .pin3" to="net.GND" />
      <trace from=".U_AUX16 > .pin1" to="net.V5" />
      <trace from=".U_AUX16 > .pin20" to="net.GND" />
      <trace from=".U_AUX17 > .pin1" to="net.V5" />
      <trace from=".U_AUX17 > .pin21" to="net.GND" />
      <trace from=".U_AUX18 > .pin1" to="net.V5" />
      <trace from=".U_AUX18 > .pin20" to="net.GND" />
      <trace from=".U_AUX19 > .pin1" to="net.V5" />
      <trace from=".U_AUX19 > .pin20" to="net.GND" />
      <trace from=".Q20 > .pin2" to="net.V5" />
      <trace from=".Q20 > .pin3" to="net.GND" />
      <trace from=".Q21 > .pin2" to="net.V5" />
      <trace from=".Q21 > .pin3" to="net.GND" />
      <trace from=".Q22 > .pin2" to="net.V5" />
      <trace from=".Q22 > .pin3" to="net.GND" />
      <trace from=".U_AUX23 > .pin1" to="net.V5" />
      <trace from=".U_AUX23 > .pin20" to="net.GND" />
      <trace from=".U_AUX24 > .pin1" to="net.V5" />
      <trace from=".U_AUX24 > .pin21" to="net.GND" />
      <trace from=".U_AUX25 > .pin1" to="net.V5" />
      <trace from=".U_AUX25 > .pin20" to="net.GND" />
      <trace from=".U_AUX26 > .pin1" to="net.V5" />
      <trace from=".U_AUX26 > .pin20" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".U1 > .pin7" />
      <trace from=".Q2 > .pin1" to=".U1 > .pin9" />
      <trace from=".Q3 > .pin1" to=".U2 > .pin38" />
      <trace from=".Q4 > .pin1" to=".U2 > .pin39" />
      <trace from=".U_AUX6 > .pin2" to=".U2 > .pin40" />
      <trace from=".U_AUX6 > .pin3" to=".U2 > .pin41" />
      <trace from=".Q7 > .pin1" to=".U2 > .pin42" />
      <trace from=".U_AUX8 > .pin2" to=".U1 > .pin54" />
      <trace from=".U_AUX8 > .pin3" to=".U1 > .pin55" />
      <trace from=".U_AUX8 > .pin4" to=".U1 > .pin56" />
      <trace from=".U_AUX8 > .pin5" to=".U1 > .pin57" />
      <trace from=".U_AUX8 > .pin6" to=".U1 > .pin58" />
      <trace from=".U_AUX8 > .pin7" to=".U1 > .pin59" />
      <trace from=".U_AUX8 > .pin8" to=".U1 > .pin60" />
      <trace from=".U_AUX8 > .pin9" to=".U1 > .pin61" />
      <trace from=".U_AUX8 > .pin10" to=".U1 > .pin62" />
      <trace from=".U_AUX8 > .pin11" to=".U1 > .pin63" />
      <trace from=".U_AUX8 > .pin12" to=".U1 > .pin64" />
      <trace from=".U_AUX8 > .pin13" to=".U1 > .pin65" />
      <trace from=".Q9 > .pin1" to=".U2 > .pin43" />
      <trace name="U_AUX10_U1_01" from=".U_AUX10 > .pin2" to=".U1 > .pin66" />
      <trace name="U_AUX10_U1_02" from=".U_AUX10 > .pin3" to=".U1 > .pin67" />
      <trace name="U_AUX10_U1_03" from=".U_AUX10 > .pin4" to=".U1 > .pin68" />
      <trace name="U_AUX10_U1_04" from=".U_AUX10 > .pin5" to=".U1 > .pin69" />
      <trace name="U_AUX10_U1_05" from=".U_AUX10 > .pin6" to=".U1 > .pin70" />
      <trace name="U_AUX10_U1_06" from=".U_AUX10 > .pin7" to=".U1 > .pin71" />
      <trace name="U_AUX10_U1_07" from=".U_AUX10 > .pin8" to=".U1 > .pin72" />
      <trace name="U_AUX10_U1_08" from=".U_AUX10 > .pin9" to=".U1 > .pin73" />
      <trace name="U_AUX10_U1_09" from=".U_AUX10 > .pin10" to=".U1 > .pin74" />
      <trace name="U_AUX10_U1_10" from=".U_AUX10 > .pin11" to=".U1 > .pin75" />
      <trace name="U_AUX10_U1_11" from=".U_AUX10 > .pin12" to=".U1 > .pin76" />
      <trace name="U_AUX10_U1_12" from=".U_AUX10 > .pin13" to=".U1 > .pin77" />
      <trace name="U_AUX10_U1_13" from=".U_AUX10 > .pin14" to=".U1 > .pin78" />
      <trace name="U_AUX10_U1_14" from=".U_AUX10 > .pin15" to=".U1 > .pin79" />
      <trace name="U_AUX10_U1_15" from=".U_AUX10 > .pin16" to=".U1 > .pin80" />
      <trace name="U_AUX10_U1_16" from=".U_AUX10 > .pin17" to=".U1 > .pin81" />
      <trace name="U_AUX10_U1_17" from=".U_AUX10 > .pin18" to=".U1 > .pin82" />
      <trace name="U_AUX10_U1_18" from=".U_AUX10 > .pin19" to=".U1 > .pin83" />
      <trace from=".U_AUX11 > .pin2" to=".U1 > .pin84" />
      <trace from=".U_AUX11 > .pin3" to=".U1 > .pin85" />
      <trace from=".U_AUX12 > .pin2" to=".U2 > .pin44" />
      <trace from=".U_AUX12 > .pin3" to=".U2 > .pin45" />
      <trace from=".U_AUX12 > .pin4" to=".U2 > .pin46" />
      <trace from=".U_AUX12 > .pin5" to=".U2 > .pin47" />
      <trace from=".U_AUX12 > .pin6" to=".U2 > .pin48" />
      <trace from=".U_AUX12 > .pin7" to=".U2 > .pin49" />
      <trace from=".U_AUX12 > .pin8" to=".U2 > .pin50" />
      <trace from=".U_AUX12 > .pin9" to=".U2 > .pin51" />
      <trace from=".U_AUX12 > .pin10" to=".U2 > .pin52" />
      <trace from=".U_AUX12 > .pin11" to=".U2 > .pin53" />
      <trace from=".U_AUX12 > .pin12" to=".U2 > .pin54" />
      <trace from=".U_AUX12 > .pin13" to=".U2 > .pin55" />
      <trace from=".U_AUX12 > .pin14" to=".U2 > .pin56" />
      <trace from=".U_AUX12 > .pin15" to=".U2 > .pin57" />
      <trace from=".U_AUX13 > .pin2" to=".U1 > .pin86" />
      <trace from=".U_AUX13 > .pin3" to=".U1 > .pin87" />
      <trace from=".U_AUX13 > .pin4" to=".U1 > .pin88" />
      <trace from=".U_AUX13 > .pin5" to=".U1 > .pin89" />
      <trace from=".U_AUX13 > .pin6" to=".U1 > .pin90" />
      <trace from=".U_AUX13 > .pin7" to=".U1 > .pin91" />
      <trace from=".U_AUX13 > .pin8" to=".U1 > .pin92" />
      <trace from=".U_AUX13 > .pin9" to=".U1 > .pin93" />
      <trace from=".U_AUX13 > .pin10" to=".U1 > .pin94" />
      <trace from=".U_AUX13 > .pin11" to=".U1 > .pin95" />
      <trace from=".U_AUX13 > .pin12" to=".U1 > .pin96" />
      <trace from=".U_AUX13 > .pin13" to=".U1 > .pin97" />
      <trace from=".U_AUX13 > .pin14" to=".U1 > .pin98" />
      <trace from=".U_AUX13 > .pin15" to=".U1 > .pin99" />
      <trace from=".U_AUX13 > .pin16" to=".U1 > .pin100" />
      <trace from=".U_AUX13 > .pin17" to=".U1 > .pin101" />
      <trace from=".U_AUX13 > .pin18" to=".U1 > .pin102" />
      <trace from=".U_AUX13 > .pin19" to=".U1 > .pin103" />
      <trace name="U_AUX14_U1_01" from=".U_AUX14 > .pin2" to=".U1 > .pin104" />
      <trace name="U_AUX14_U1_02" from=".U_AUX14 > .pin3" to=".U1 > .pin105" />
      <trace name="U_AUX14_U1_03" from=".U_AUX14 > .pin4" to=".U1 > .pin106" />
      <trace name="U_AUX14_U1_04" from=".U_AUX14 > .pin5" to=".U1 > .pin107" />
      <trace name="U_AUX14_U1_05" from=".U_AUX14 > .pin6" to=".U1 > .pin108" />
      <trace name="U_AUX14_U1_06" from=".U_AUX14 > .pin7" to=".U1 > .pin109" />
      <trace name="U_AUX14_U1_07" from=".U_AUX14 > .pin8" to=".U1 > .pin110" />
      <trace name="U_AUX14_U1_08" from=".U_AUX14 > .pin9" to=".U1 > .pin111" />
      <trace name="U_AUX14_U1_09" from=".U_AUX14 > .pin10" to=".U1 > .pin112" />
      <trace name="U_AUX14_U1_10" from=".U_AUX14 > .pin11" to=".U1 > .pin113" />
      <trace name="U_AUX14_U1_11" from=".U_AUX14 > .pin12" to=".U1 > .pin114" />
      <trace name="U_AUX14_U1_12" from=".U_AUX14 > .pin13" to=".U1 > .pin115" />
      <trace name="U_AUX14_U1_13" from=".U_AUX14 > .pin14" to=".U1 > .pin116" />
      <trace name="U_AUX14_U1_14" from=".U_AUX14 > .pin15" to=".U1 > .pin117" />
      <trace name="U_AUX14_U1_15" from=".U_AUX14 > .pin16" to=".U1 > .pin118" />
      <trace name="U_AUX14_U1_16" from=".U_AUX14 > .pin17" to=".U1 > .pin119" />
      <trace name="U_AUX14_U1_17" from=".U_AUX14 > .pin18" to=".U1 > .pin120" />
      <trace name="U_AUX14_U1_18" from=".U_AUX14 > .pin19" to=".U1 > .pin121" />
      <trace name="U_AUX14_U1_19" from=".U_AUX14 > .pin20" to=".U1 > .pin122" />
      <trace from=".Q15 > .pin1" to=".U2 > .pin58" />
      <trace from=".U_AUX16 > .pin2" to=".U1 > .pin123" />
      <trace from=".U_AUX16 > .pin3" to=".U1 > .pin124" />
      <trace from=".U_AUX16 > .pin4" to=".U1 > .pin125" />
      <trace from=".U_AUX16 > .pin5" to=".U1 > .pin126" />
      <trace from=".U_AUX16 > .pin6" to=".U1 > .pin127" />
      <trace from=".U_AUX16 > .pin7" to=".U1 > .pin128" />
      <trace from=".U_AUX16 > .pin8" to=".U2 > .pin59" />
      <trace from=".U_AUX16 > .pin9" to=".U2 > .pin60" />
      <trace from=".U_AUX16 > .pin10" to=".U2 > .pin61" />
      <trace from=".U_AUX16 > .pin11" to=".U2 > .pin62" />
      <trace from=".U_AUX16 > .pin12" to=".U2 > .pin63" />
      <trace from=".U_AUX16 > .pin13" to=".U2 > .pin64" />
      <trace from=".U_AUX16 > .pin14" to=".U1 > .pin58" />
      <trace from=".U_AUX16 > .pin15" to=".U2 > .pin59" />
      <trace from=".U_AUX16 > .pin16" to=".U3 > .pin24" />
      <trace from=".U_AUX16 > .pin17" to=".U1 > .pin61" />
      <trace from=".U_AUX16 > .pin18" to=".U2 > .pin62" />
      <trace from=".U_AUX16 > .pin19" to=".U3 > .pin7" />
      <trace from=".U_AUX17 > .pin2" to=".U1 > .pin52" />
      <trace from=".U_AUX17 > .pin3" to=".U2 > .pin53" />
      <trace from=".U_AUX17 > .pin4" to=".U3 > .pin24" />
      <trace from=".U_AUX17 > .pin5" to=".U1 > .pin55" />
      <trace from=".U_AUX17 > .pin6" to=".U2 > .pin56" />
      <trace from=".U_AUX17 > .pin7" to=".U3 > .pin7" />
      <trace from=".U_AUX17 > .pin8" to=".U1 > .pin58" />
      <trace from=".U_AUX17 > .pin9" to=".U2 > .pin59" />
      <trace from=".U_AUX17 > .pin10" to=".U3 > .pin15" />
      <trace from=".U_AUX17 > .pin11" to=".U1 > .pin22" />
      <trace from=".U_AUX17 > .pin12" to=".U2 > .pin23" />
      <trace from=".U_AUX17 > .pin13" to=".U3 > .pin36" />
      <trace from=".U_AUX17 > .pin14" to=".U1 > .pin25" />
      <trace from=".U_AUX17 > .pin15" to=".U2 > .pin26" />
      <trace from=".U_AUX17 > .pin16" to=".U3 > .pin19" />
      <trace from=".U_AUX17 > .pin17" to=".U1 > .pin28" />
      <trace from=".U_AUX17 > .pin18" to=".U2 > .pin29" />
      <trace from=".U_AUX17 > .pin19" to=".U3 > .pin2" />
      <trace from=".U_AUX17 > .pin20" to=".U1 > .pin52" />
      <trace from=".U_AUX18 > .pin2" to=".U3 > .pin11" />
      <trace from=".U_AUX18 > .pin3" to=".U2 > .pin54" />
      <trace from=".U_AUX18 > .pin4" to=".U1 > .pin119" />
      <trace from=".U_AUX18 > .pin5" to=".U3 > .pin32" />
      <trace from=".U_AUX18 > .pin6" to=".U2 > .pin57" />
      <trace from=".U_AUX18 > .pin7" to=".U1 > .pin122" />
      <trace from=".U_AUX18 > .pin8" to=".U3 > .pin15" />
      <trace from=".U_AUX18 > .pin9" to=".U2 > .pin60" />
      <trace from=".U_AUX18 > .pin10" to=".U1 > .pin116" />
      <trace from=".U_AUX18 > .pin11" to=".U3 > .pin11" />
      <trace from=".U_AUX18 > .pin12" to=".U2 > .pin54" />
      <trace from=".U_AUX18 > .pin13" to=".U1 > .pin119" />
      <trace from=".U_AUX18 > .pin14" to=".U3 > .pin32" />
      <trace from=".U_AUX18 > .pin15" to=".U2 > .pin57" />
      <trace from=".U_AUX18 > .pin16" to=".U1 > .pin122" />
      <trace from=".U_AUX18 > .pin17" to=".U3 > .pin15" />
      <trace from=".U_AUX18 > .pin18" to=".U2 > .pin60" />
      <trace from=".U_AUX18 > .pin19" to=".U1 > .pin125" />
      <trace from=".U_AUX19 > .pin2" to=".U1 > .pin54" />
      <trace from=".U_AUX19 > .pin3" to=".U2 > .pin55" />
      <trace from=".U_AUX19 > .pin4" to=".U3 > .pin26" />
      <trace from=".U_AUX19 > .pin5" to=".U1 > .pin57" />
      <trace from=".U_AUX19 > .pin6" to=".U2 > .pin58" />
      <trace from=".U_AUX19 > .pin7" to=".U3 > .pin9" />
      <trace from=".U_AUX19 > .pin8" to=".U1 > .pin60" />
      <trace from=".U_AUX19 > .pin9" to=".U2 > .pin61" />
      <trace from=".U_AUX19 > .pin10" to=".U3 > .pin37" />
      <trace from=".U_AUX19 > .pin11" to=".U1 > .pin84" />
      <trace from=".U_AUX19 > .pin12" to=".U2 > .pin21" />
      <trace from=".U_AUX19 > .pin13" to=".U3 > .pin20" />
      <trace from=".U_AUX19 > .pin14" to=".U1 > .pin87" />
      <trace from=".U_AUX19 > .pin15" to=".U2 > .pin24" />
      <trace from=".U_AUX19 > .pin16" to=".U3 > .pin3" />
      <trace from=".U_AUX19 > .pin17" to=".U1 > .pin90" />
      <trace from=".U_AUX19 > .pin18" to=".U2 > .pin27" />
      <trace from=".U_AUX19 > .pin19" to=".U3 > .pin24" />
      <trace from=".Q20 > .pin1" to=".U1 > .pin98" />
      <trace from=".Q21 > .pin1" to=".U2 > .pin35" />
      <trace from=".Q22 > .pin1" to=".U3 > .pin16" />
      <trace from=".U_AUX23 > .pin2" to=".U1 > .pin15" />
      <trace from=".U_AUX23 > .pin3" to=".U2 > .pin16" />
      <trace from=".U_AUX23 > .pin4" to=".U3 > .pin15" />
      <trace from=".U_AUX23 > .pin5" to=".U1 > .pin18" />
      <trace from=".U_AUX23 > .pin6" to=".U2 > .pin19" />
      <trace from=".U_AUX23 > .pin7" to=".U3 > .pin36" />
      <trace from=".U_AUX23 > .pin8" to=".U1 > .pin21" />
      <trace from=".U_AUX23 > .pin9" to=".U2 > .pin22" />
      <trace from=".U_AUX23 > .pin10" to=".U3 > .pin4" />
      <trace from=".U_AUX23 > .pin11" to=".U1 > .pin27" />
      <trace from=".U_AUX23 > .pin12" to=".U2 > .pin28" />
      <trace from=".U_AUX23 > .pin13" to=".U3 > .pin25" />
      <trace from=".U_AUX23 > .pin14" to=".U1 > .pin30" />
      <trace from=".U_AUX23 > .pin15" to=".U2 > .pin31" />
      <trace from=".U_AUX23 > .pin16" to=".U3 > .pin8" />
      <trace from=".U_AUX23 > .pin17" to=".U1 > .pin33" />
      <trace from=".U_AUX23 > .pin18" to=".U2 > .pin34" />
      <trace from=".U_AUX23 > .pin19" to=".U3 > .pin29" />
      <trace from=".U_AUX24 > .pin2" to=".U3 > .pin2" />
      <trace from=".U_AUX24 > .pin3" to=".U2 > .pin17" />
      <trace from=".U_AUX24 > .pin4" to=".U1 > .pin82" />
      <trace from=".U_AUX24 > .pin5" to=".U3 > .pin23" />
      <trace from=".U_AUX24 > .pin6" to=".U2 > .pin20" />
      <trace from=".U_AUX24 > .pin7" to=".U1 > .pin85" />
      <trace from=".U_AUX24 > .pin8" to=".U3 > .pin6" />
      <trace from=".U_AUX24 > .pin9" to=".U2 > .pin23" />
      <trace from=".U_AUX24 > .pin10" to=".U1 > .pin121" />
      <trace from=".U_AUX24 > .pin11" to=".U3 > .pin38" />
      <trace from=".U_AUX24 > .pin12" to=".U2 > .pin59" />
      <trace from=".U_AUX24 > .pin13" to=".U1 > .pin124" />
      <trace from=".U_AUX24 > .pin14" to=".U3 > .pin21" />
      <trace from=".U_AUX24 > .pin15" to=".U2 > .pin62" />
      <trace from=".U_AUX24 > .pin16" to=".U1 > .pin127" />
      <trace from=".U_AUX24 > .pin17" to=".U3 > .pin4" />
      <trace from=".U_AUX24 > .pin18" to=".U2 > .pin1" />
      <trace from=".U_AUX24 > .pin19" to=".U1 > .pin2" />
      <trace from=".U_AUX24 > .pin20" to=".U3 > .pin20" />
      <trace from=".U_AUX25 > .pin2" to=".U3 > .pin3" />
      <trace from=".U_AUX25 > .pin3" to=".U1 > .pin18" />
      <trace from=".U_AUX25 > .pin4" to=".U2 > .pin19" />
      <trace from=".U_AUX25 > .pin5" to=".U3 > .pin24" />
      <trace from=".U_AUX25 > .pin6" to=".U1 > .pin21" />
      <trace from=".U_AUX25 > .pin7" to=".U2 > .pin22" />
      <trace from=".U_AUX25 > .pin8" to=".U3 > .pin7" />
      <trace from=".U_AUX25 > .pin9" to=".U1 > .pin24" />
      <trace from=".U_AUX25 > .pin10" to=".U2 > .pin24" />
      <trace from=".U_AUX25 > .pin11" to=".U3 > .pin33" />
      <trace from=".U_AUX25 > .pin12" to=".U1 > .pin90" />
      <trace from=".U_AUX25 > .pin13" to=".U2 > .pin27" />
      <trace from=".U_AUX25 > .pin14" to=".U3 > .pin16" />
      <trace from=".U_AUX25 > .pin15" to=".U1 > .pin93" />
      <trace from=".U_AUX25 > .pin16" to=".U2 > .pin30" />
      <trace from=".U_AUX25 > .pin17" to=".U3 > .pin37" />
      <trace from=".U_AUX25 > .pin18" to=".U1 > .pin96" />
      <trace from=".U_AUX25 > .pin19" to=".U2 > .pin33" />
      <trace from=".U_AUX26 > .pin2" to=".U2 > .pin18" />
      <trace from=".U_AUX26 > .pin3" to=".U3 > .pin11" />
      <trace from=".U_AUX26 > .pin4" to=".U1 > .pin84" />
      <trace from=".U_AUX26 > .pin5" to=".U2 > .pin21" />
      <trace from=".U_AUX26 > .pin6" to=".U3 > .pin32" />
      <trace from=".U_AUX26 > .pin7" to=".U1 > .pin87" />
      <trace from=".U_AUX26 > .pin8" to=".U2 > .pin24" />
      <trace from=".U_AUX26 > .pin9" to=".U3 > .pin15" />
      <trace from=".U_AUX26 > .pin10" to=".U1 > .pin55" />
      <trace from=".U_AUX26 > .pin11" to=".U2 > .pin56" />
      <trace from=".U_AUX26 > .pin12" to=".U3 > .pin29" />
      <trace from=".U_AUX26 > .pin13" to=".U1 > .pin58" />
      <trace from=".U_AUX26 > .pin14" to=".U2 > .pin59" />
      <trace from=".U_AUX26 > .pin15" to=".U3 > .pin12" />
      <trace from=".U_AUX26 > .pin16" to=".U1 > .pin61" />
      <trace from=".U_AUX26 > .pin17" to=".U2 > .pin62" />
      <trace from=".U_AUX26 > .pin18" to=".U3 > .pin33" />
      <trace from=".U_AUX26 > .pin19" to=".U1 > .pin64" />
      <trace from=".C_BULK5 > .pin1" to="net.V5" />
      <trace from=".C_BULK5 > .pin2" to="net.GND" />
    </board>
  )
}
