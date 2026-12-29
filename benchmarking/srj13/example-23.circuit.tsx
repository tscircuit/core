import { A_920_E52A2021S10100 } from "./parts/A_920_E52A2021S10100"
import { HDMI_001_19PCBTP } from "./parts/HDMI_001_19PCBTP"
import { IRF540NPBF } from "./parts/IRF540NPBF"
import { IRF640NSTRLPBF } from "./parts/IRF640NSTRLPBF"
import { RK09K1110077 } from "./parts/RK09K1110077"
import { SP3232EEN_L_TR } from "./parts/SP3232EEN_L_TR"
import { TYPE_C_16PIN_2MD_073_ } from "./parts/TYPE_C_16PIN_2MD_073_"
import { pinLabels } from "./pinLabels"

export default function Example23() {
  return (
    <board
      width={108}
      height={88}
      schematicDisabled
      routeRemaining
      minTraceWidth={0.1}
      minViaPadDiameter={0.3}
      minViaHoleDiameter={0.2}
      minTraceToPadEdgeClearance={0.1}
    >
      <autoroutingphase name="Buses" phaseIndex={0} autorouter="bus_lanes" />
      <bus
        name="J1_U1"
        routingPhaseIndex={0}
        connections={[
          "J1_U1_01",
          "J1_U1_02",
          "J1_U1_03",
          "J1_U1_04",
          "J1_U1_05",
          "J1_U1_06",
          "J1_U1_07",
          "J1_U1_08",
          "J1_U1_09",
          "J1_U1_10",
          "J1_U1_11",
          "J1_U1_12",
          "J1_U1_13",
          "J1_U1_14",
          "J1_U1_15",
          "J1_U1_16",
          "J1_U1_17",
        ]}
      />
      <bus
        name="J2_U1"
        routingPhaseIndex={0}
        connections={[
          "J2_U1_01",
          "J2_U1_02",
          "J2_U1_03",
          "J2_U1_04",
          "J2_U1_05",
        ]}
      />
      <bus
        name="J2_U2"
        routingPhaseIndex={0}
        connections={[
          "J2_U2_01",
          "J2_U2_02",
          "J2_U2_03",
          "J2_U2_04",
          "J2_U2_05",
        ]}
      />
      <bus
        name="J4_U2"
        routingPhaseIndex={0}
        connections={["J4_U2_01", "J4_U2_02", "J4_U2_03"]}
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
        connections={["J6_U2_01", "J6_U2_02", "J6_U2_03", "J6_U2_04"]}
      />
      <bus
        name="J6_U3"
        routingPhaseIndex={0}
        connections={["J6_U3_01", "J6_U3_02", "J6_U3_03", "J6_U3_04"]}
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
        ]}
      />
      <bus
        name="J8_U1"
        routingPhaseIndex={0}
        connections={["J8_U1_01", "J8_U1_02", "J8_U1_03"]}
      />
      <bus
        name="J8_U2"
        routingPhaseIndex={0}
        connections={["J8_U2_01", "J8_U2_02", "J8_U2_03"]}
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
        name="U_AUX7_U1"
        routingPhaseIndex={0}
        connections={["U_AUX7_U1_01", "U_AUX7_U1_02", "U_AUX7_U1_03"]}
      />
      <bus
        name="U_AUX7_U3"
        routingPhaseIndex={0}
        connections={[
          "U_AUX7_U3_01",
          "U_AUX7_U3_02",
          "U_AUX7_U3_03",
          "U_AUX7_U3_04",
          "U_AUX7_U3_05",
          "U_AUX7_U3_06",
          "U_AUX7_U3_07",
          "U_AUX7_U3_08",
          "U_AUX7_U3_09",
          "U_AUX7_U3_10",
          "U_AUX7_U3_11",
          "U_AUX7_U3_12",
          "U_AUX7_U3_13",
          "U_AUX7_U3_14",
          "U_AUX7_U3_15",
        ]}
      />
      <bus
        name="U_AUX9_U3"
        routingPhaseIndex={0}
        connections={[
          "U_AUX9_U3_01",
          "U_AUX9_U3_02",
          "U_AUX9_U3_03",
          "U_AUX9_U3_04",
          "U_AUX9_U3_05",
          "U_AUX9_U3_06",
          "U_AUX9_U3_07",
          "U_AUX9_U3_08",
          "U_AUX9_U3_09",
          "U_AUX9_U3_10",
          "U_AUX9_U3_11",
          "U_AUX9_U3_12",
          "U_AUX9_U3_13",
          "U_AUX9_U3_14",
          "U_AUX9_U3_15",
          "U_AUX9_U3_16",
          "U_AUX9_U3_17",
          "U_AUX9_U3_18",
        ]}
      />
      <bus
        name="U_AUX11_U3"
        routingPhaseIndex={0}
        connections={[
          "U_AUX11_U3_01",
          "U_AUX11_U3_02",
          "U_AUX11_U3_03",
          "U_AUX11_U3_04",
          "U_AUX11_U3_05",
          "U_AUX11_U3_06",
        ]}
      />
      <bus
        name="U_AUX17_U3"
        routingPhaseIndex={0}
        connections={[
          "U_AUX17_U3_01",
          "U_AUX17_U3_02",
          "U_AUX17_U3_03",
          "U_AUX17_U3_04",
          "U_AUX17_U3_05",
          "U_AUX17_U3_06",
          "U_AUX17_U3_07",
          "U_AUX17_U3_08",
          "U_AUX17_U3_09",
          "U_AUX17_U3_10",
          "U_AUX17_U3_11",
          "U_AUX17_U3_12",
          "U_AUX17_U3_13",
          "U_AUX17_U3_14",
          "U_AUX17_U3_15",
          "U_AUX17_U3_16",
          "U_AUX17_U3_17",
          "U_AUX17_U3_18",
        ]}
      />

      <HDMI_001_19PCBTP
        name="J1"
        pcbX={-46.55}
        pcbY={-25.61}
        pcbRotation={270}
        allowOffBoard
      />
      <capacitor
        name="CJ1_1"
        pcbX={-38.842}
        pcbY={-28.32}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="RJ1_2"
        pcbX={-37.71}
        pcbY={-26.621}
        pcbRotation={270}
        footprint="0402"
        resistance="22R"
      />
      <chip
        name="J2"
        pcbX={-50.37}
        pcbY={3.3}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow12_rows1_p2.56mm"
        pinLabels={pinLabels(12)}
      />
      <chip
        name="J3"
        pcbX={-50.4}
        pcbY={28.91}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow3_p2.5mm"
        pinLabels={pinLabels(3)}
      />
      <A_920_E52A2021S10100
        name="J4"
        pcbX={49.45}
        pcbY={-23.14}
        pcbRotation={90}
        allowOffBoard
      />
      <chip
        name="J5"
        pcbX={50.37}
        pcbY={-3.2}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="J6"
        pcbX={49.09}
        pcbY={19.94}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow10_rows2_p2.56mm"
        pinLabels={pinLabels(10)}
      />
      <TYPE_C_16PIN_2MD_073_
        name="J7"
        pcbX={-20.94}
        pcbY={38.65}
        pcbRotation={180}
        allowOffBoard
      />
      <capacitor
        name="CJ7_1"
        pcbX={-22.382}
        pcbY={32.49}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="RJ7_2"
        pcbX={-19.997}
        pcbY={32.215}
        pcbRotation={180}
        footprint="0603"
        resistance="22R"
      />
      <chip
        name="J8"
        pcbX={-0.25}
        pcbY={40.37}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <SP3232EEN_L_TR
        name="J9"
        pcbX={20.69}
        pcbY={39.1}
        pcbRotation={180}
        allowOffBoard
      />
      <HDMI_001_19PCBTP name="J10" pcbX={-21.17} pcbY={-36.55} allowOffBoard />
      <capacitor
        name="CJ10_1"
        pcbX={-21.48}
        pcbY={-29.2}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="RJ10_2"
        pcbX={-19.54}
        pcbY={-28.29}
        pcbRotation={180}
        footprint="0201"
        resistance="22R"
      />
      <chip
        name="J11"
        pcbX={-5.62}
        pcbY={-39.65}
        allowOffBoard
        footprint="pinrow4_rows2_p2mm"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CJ11_1"
        pcbX={-5.93}
        pcbY={-35.4}
        footprint="0402"
        capacitance="100nF"
      />
      <RK09K1110077
        name="J12"
        pcbX={7.18}
        pcbY={-41.2}
        pcbRotation={270}
        allowOffBoard
      />
      <chip
        name="J13"
        pcbX={23.1}
        pcbY={-39.09}
        allowOffBoard
        footprint="pinrow8_rows2_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="U1"
        pcbX={-16}
        pcbY={6}
        footprint="qfn48_w8_h8_p0.5mm"
        pinLabels={pinLabels(48)}
      />
      <capacitor
        name="C11"
        pcbX={-20.91}
        pcbY={-1.587}
        footprint="0402"
        capacitance="100nF"
      />
      <capacitor
        name="C13"
        pcbX={-14.231}
        pcbY={-1.515}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R14"
        pcbX={-23.542}
        pcbY={1.535}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <resistor
        name="R18"
        pcbX={-18.355}
        pcbY={-2.265}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C113"
        pcbX={-23.6}
        pcbY={7.769}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C115"
        pcbX={-11.896}
        pcbY={13.24}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C117"
        pcbX={-20.34}
        pcbY={14.462}
        footprint="0201"
        capacitance="100nF"
      />
      <chip
        name="U2"
        pcbX={16}
        pcbY={6}
        pcbRotation={90}
        footprint="qfp48_w7_h7_p0.5mm"
        pinLabels={pinLabels(48)}
      />
      <capacitor
        name="C21"
        pcbX={10.655}
        pcbY={-2.37}
        footprint="0402"
        capacitance="100nF"
      />
      <capacitor
        name="C23"
        pcbX={20.9}
        pcbY={-2.056}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R26"
        pcbX={24.7}
        pcbY={3.975}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C29"
        pcbX={7.745}
        pcbY={3.975}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R210"
        pcbX={24.7}
        pcbY={8.16}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C211"
        pcbX={27.255}
        pcbY={5.085}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R212"
        pcbX={15.146}
        pcbY={-2.944}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C213"
        pcbX={7.965}
        pcbY={8.16}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R214"
        pcbX={5.73}
        pcbY={10.775}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <resistor
        name="R216"
        pcbX={13.051}
        pcbY={-3.849}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <chip
        name="U3"
        pcbX={0}
        pcbY={-16}
        footprint="qfp128_w14_h14_p0.4mm"
        pinLabels={pinLabels(128)}
      />
      <resistor
        name="R12"
        pcbX={-16}
        pcbY={13.39}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C31"
        pcbX={0}
        pcbY={-5.05}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R32"
        pcbX={11.53}
        pcbY={-16}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C33"
        pcbX={-11.975}
        pcbY={-16}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R34"
        pcbX={3.45}
        pcbY={-5.05}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C35"
        pcbX={-3.45}
        pcbY={-4.93}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R36"
        pcbX={11.975}
        pcbY={-19.45}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C37"
        pcbX={11.31}
        pcbY={-12.55}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R38"
        pcbX={-11.53}
        pcbY={-12.55}
        footprint="0402"
        resistance="10k"
      />
      <chip
        name="Q1"
        pcbX={-26.147}
        pcbY={-15.71}
        pcbRotation={90}
        footprint="to220"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA1_1"
        pcbX={-31.217}
        pcbY={-9.03}
        pcbRotation={270}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA1_2"
        pcbX={-33.037}
        pcbY={-10.692}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <resistor
        name="RA1_3"
        pcbX={-19.137}
        pcbY={-20.869}
        pcbRotation={90}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA1_4"
        pcbX={-21.117}
        pcbY={-22.638}
        pcbRotation={90}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="Q2"
        pcbX={-33.707}
        pcbY={0.272}
        pcbRotation={180}
        footprint="sot223"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA2_1"
        pcbX={-30.677}
        pcbY={7.072}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <IRF540NPBF name="Q3" pcbX={29.706} pcbY={-15.936} pcbRotation={270} />
      <resistor
        name="RA3_1"
        pcbX={22.586}
        pcbY={-11.416}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA3_2"
        pcbX={31.705}
        pcbY={-23.126}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="RA3_3"
        pcbX={24.171}
        pcbY={-9.806}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <IRF640NSTRLPBF name="Q4" pcbX={4.093} pcbY={22.112} />
      <capacitor
        name="CA4_1"
        pcbX={1.663}
        pcbY={28.702}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="RA4_2"
        pcbX={-2.322}
        pcbY={29.5}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="C_BULK5"
        pcbX={-12.33}
        pcbY={21.645}
        pcbRotation={90}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX6"
        pcbX={28.137}
        pcbY={21.899}
        pcbRotation={180}
        footprint="pushbutton_6x6"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA6_1"
        pcbX={30.712}
        pcbY={14.649}
        pcbRotation={180}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX7"
        pcbX={-27.684}
        pcbY={17.863}
        pcbRotation={270}
        footprint="tssop20_w4_p0.65mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA7_1"
        pcbX={-22.899}
        pcbY={21.349}
        pcbRotation={90}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX8"
        pcbX={-36.125}
        pcbY={18.249}
        footprint="soic16_w3.9mm_p1.27mm"
        pinLabels={pinLabels(16)}
      />
      <capacitor
        name="CA8_1"
        pcbX={-40.435}
        pcbY={22.391}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX9"
        pcbX={39.839}
        pcbY={-1.853}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA9_1"
        pcbX={42.186}
        pcbY={1.467}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="Q10"
        pcbX={44.249}
        pcbY={37.756}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA10_1"
        pcbX={40.889}
        pcbY={33.656}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX11"
        pcbX={-35.602}
        pcbY={33.797}
        pcbRotation={270}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA11_1"
        pcbX={-40.494}
        pcbY={31.807}
        footprint="0201"
        resistance="4.7k"
      />
      <capacitor
        name="CA11_2"
        pcbX={-33.976}
        pcbY={39.716}
        pcbRotation={90}
        footprint="0603"
        capacitance="1uF"
      />
      <resistor
        name="RA11_3"
        pcbX={-38.803}
        pcbY={29.597}
        pcbRotation={180}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX12"
        pcbX={-0.22}
        pcbY={10.383}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <capacitor
        name="CA12_1"
        pcbX={-6.204}
        pcbY={8.623}
        pcbRotation={180}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="Q13"
        pcbX={36.066}
        pcbY={9.89}
        pcbRotation={90}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA13_1"
        pcbX={35.646}
        pcbY={13.99}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="Q14"
        pcbX={39.989}
        pcbY={-37.881}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA14_1"
        pcbX={43.794}
        pcbY={-33.781}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="Q15"
        pcbX={19.666}
        pcbY={-18.065}
        pcbRotation={270}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA15_1"
        pcbX={16.065}
        pcbY={-14.845}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="U_AUX16"
        pcbX={31.692}
        pcbY={-2.092}
        footprint="pushbutton_4pin"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA16_1"
        pcbX={37.584}
        pcbY={-5.702}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX17"
        pcbX={16.067}
        pcbY={25.745}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA17_1"
        pcbX={16.141}
        pcbY={21.535}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX18"
        pcbX={-24.129}
        pcbY={26.252}
        pcbRotation={180}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <capacitor
        name="CA18_1"
        pcbX={-20.216}
        pcbY={21.537}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX19"
        pcbX={20.16}
        pcbY={-26.097}
        pcbRotation={270}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA19_1"
        pcbX={24.012}
        pcbY={-25.198}
        footprint="0201"
        resistance="4.7k"
      />

      <trace from=".J1 > .pin1" to=".CJ1_1 > .pin1" />
      <trace from=".CJ1_1 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin2" to=".RJ1_2 > .pin1" />
      <trace from=".RJ1_2 > .pin2" to="net.GND" />
      <trace from=".J7 > .pin13" to=".CJ7_1 > .pin1" />
      <trace from=".CJ7_1 > .pin2" to="net.GND" />
      <trace from=".J7 > .pin14" to=".RJ7_2 > .pin1" />
      <trace from=".RJ7_2 > .pin2" to="net.GND" />
      <trace from=".J10 > .pin1" to=".CJ10_1 > .pin1" />
      <trace from=".CJ10_1 > .pin2" to="net.GND" />
      <trace from=".J10 > .pin2" to=".RJ10_2 > .pin1" />
      <trace from=".RJ10_2 > .pin2" to="net.GND" />
      <trace from=".J11 > .pin1" to=".CJ11_1 > .pin1" />
      <trace from=".CJ11_1 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin8" to=".R18 > .pin1" />
      <trace from=".R18 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin13" to=".C113 > .pin1" />
      <trace from=".C113 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin15" to=".C115 > .pin1" />
      <trace from=".C115 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin17" to=".C117 > .pin1" />
      <trace from=".C117 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin1" to=".C21 > .pin1" />
      <trace from=".C21 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin3" to=".C23 > .pin1" />
      <trace from=".C23 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin6" to=".R26 > .pin1" />
      <trace from=".R26 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin9" to=".C29 > .pin1" />
      <trace from=".C29 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin10" to=".R210 > .pin1" />
      <trace from=".R210 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin11" to=".C211 > .pin1" />
      <trace from=".C211 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin12" to=".R212 > .pin1" />
      <trace from=".R212 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin13" to=".C213 > .pin1" />
      <trace from=".C213 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin14" to=".R214 > .pin1" />
      <trace from=".R214 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin16" to=".R216 > .pin1" />
      <trace from=".R216 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin1" to=".C31 > .pin1" />
      <trace from=".C31 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin2" to=".R32 > .pin1" />
      <trace from=".R32 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin3" to=".C33 > .pin1" />
      <trace from=".C33 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin4" to=".R34 > .pin1" />
      <trace from=".R34 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin5" to=".C35 > .pin1" />
      <trace from=".C35 > .pin2" to="net.GND" />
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
      <trace from=".Q1 > .pin3" to=".RA1_3 > .pin1" />
      <trace from=".RA1_3 > .pin2" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".CA1_4 > .pin1" />
      <trace from=".CA1_4 > .pin2" to="net.GND" />
      <trace from=".Q2 > .pin1" to=".CA2_1 > .pin1" />
      <trace from=".CA2_1 > .pin2" to="net.GND" />
      <trace from=".Q3 > .pin1" to=".RA3_1 > .pin1" />
      <trace from=".RA3_1 > .pin2" to="net.GND" />
      <trace from=".Q3 > .pin2" to=".CA3_2 > .pin1" />
      <trace from=".CA3_2 > .pin2" to="net.GND" />
      <trace from=".Q3 > .pin3" to=".RA3_3 > .pin1" />
      <trace from=".RA3_3 > .pin2" to="net.GND" />
      <trace from=".Q4 > .pin1" to=".CA4_1 > .pin1" />
      <trace from=".CA4_1 > .pin2" to="net.GND" />
      <trace from=".Q4 > .pin2" to=".RA4_2 > .pin1" />
      <trace from=".RA4_2 > .pin2" to="net.GND" />
      <trace from=".U_AUX6 > .pin1" to=".CA6_1 > .pin1" />
      <trace from=".CA6_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX7 > .pin1" to=".RA7_1 > .pin1" />
      <trace from=".RA7_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX8 > .pin1" to=".CA8_1 > .pin1" />
      <trace from=".CA8_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX9 > .pin1" to=".RA9_1 > .pin1" />
      <trace from=".RA9_1 > .pin2" to="net.GND" />
      <trace from=".Q10 > .pin1" to=".CA10_1 > .pin1" />
      <trace from=".CA10_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to=".RA11_1 > .pin1" />
      <trace from=".RA11_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX11 > .pin2" to=".CA11_2 > .pin1" />
      <trace from=".CA11_2 > .pin2" to="net.GND" />
      <trace from=".U_AUX11 > .pin3" to=".RA11_3 > .pin1" />
      <trace from=".RA11_3 > .pin2" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to=".CA12_1 > .pin1" />
      <trace from=".CA12_1 > .pin2" to="net.GND" />
      <trace from=".Q13 > .pin1" to=".RA13_1 > .pin1" />
      <trace from=".RA13_1 > .pin2" to="net.GND" />
      <trace from=".Q14 > .pin1" to=".CA14_1 > .pin1" />
      <trace from=".CA14_1 > .pin2" to="net.GND" />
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
      <trace from=".J1 > .pin18" to="net.V5" />
      <trace from=".J1 > .pin17" to="net.GND" />
      <trace from=".J1 > .pin20" to="net.GND" />
      <trace from=".J1 > .pin21" to="net.GND" />
      <trace from=".J1 > .pin22" to="net.GND" />
      <trace from=".J1 > .pin23" to="net.GND" />
      <trace name="J1_U1_01" from=".J1 > .pin1" to=".U1 > .pin18" />
      <trace name="J1_U1_02" from=".J1 > .pin2" to=".U1 > .pin19" />
      <trace name="J1_U1_03" from=".J1 > .pin3" to=".U1 > .pin20" />
      <trace name="J1_U1_04" from=".J1 > .pin4" to=".U1 > .pin21" />
      <trace name="J1_U1_05" from=".J1 > .pin5" to=".U1 > .pin22" />
      <trace name="J1_U1_06" from=".J1 > .pin6" to=".U1 > .pin23" />
      <trace name="J1_U1_07" from=".J1 > .pin7" to=".U1 > .pin24" />
      <trace name="J1_U1_08" from=".J1 > .pin8" to=".U1 > .pin25" />
      <trace name="J1_U1_09" from=".J1 > .pin9" to=".U1 > .pin26" />
      <trace name="J1_U1_10" from=".J1 > .pin10" to=".U1 > .pin27" />
      <trace name="J1_U1_11" from=".J1 > .pin11" to=".U1 > .pin28" />
      <trace name="J1_U1_12" from=".J1 > .pin12" to=".U1 > .pin29" />
      <trace name="J1_U1_13" from=".J1 > .pin13" to=".U1 > .pin30" />
      <trace name="J1_U1_14" from=".J1 > .pin14" to=".U1 > .pin31" />
      <trace name="J1_U1_15" from=".J1 > .pin15" to=".U1 > .pin32" />
      <trace name="J1_U1_16" from=".J1 > .pin16" to=".U1 > .pin33" />
      <trace name="J1_U1_17" from=".J1 > .pin19" to=".U1 > .pin34" />
      <trace from=".J2 > .pin1" to="net.V5" />
      <trace from=".J2 > .pin12" to="net.GND" />
      <trace name="J2_U1_01" from=".J2 > .pin2" to=".U1 > .pin35" />
      <trace name="J2_U1_02" from=".J2 > .pin3" to=".U1 > .pin36" />
      <trace name="J2_U1_03" from=".J2 > .pin4" to=".U1 > .pin37" />
      <trace name="J2_U1_04" from=".J2 > .pin5" to=".U1 > .pin38" />
      <trace name="J2_U1_05" from=".J2 > .pin6" to=".U1 > .pin39" />
      <trace name="J2_U2_01" from=".J2 > .pin7" to=".U2 > .pin17" />
      <trace name="J2_U2_02" from=".J2 > .pin8" to=".U2 > .pin18" />
      <trace name="J2_U2_03" from=".J2 > .pin9" to=".U2 > .pin19" />
      <trace name="J2_U2_04" from=".J2 > .pin10" to=".U2 > .pin20" />
      <trace name="J2_U2_05" from=".J2 > .pin11" to=".U2 > .pin21" />
      <trace from=".J3 > .pin1" to="net.V5" />
      <trace from=".J3 > .pin2" to="net.GND" />
      <trace from=".J3 > .pin3" to="net.GND" />
      <trace from=".J4 > .pin1" to="net.V5" />
      <trace from=".J4 > .pin5" to="net.GND" />
      <trace from=".J4 > .pin6" to="net.GND" />
      <trace from=".J4 > .pin7" to="net.GND" />
      <trace from=".J4 > .pin8" to="net.GND" />
      <trace from=".J4 > .pin9" to="net.GND" />
      <trace name="J4_U2_01" from=".J4 > .pin2" to=".U2 > .pin22" />
      <trace name="J4_U2_02" from=".J4 > .pin3" to=".U2 > .pin23" />
      <trace name="J4_U2_03" from=".J4 > .pin4" to=".U2 > .pin24" />
      <trace from=".J5 > .pin1" to="net.V5" />
      <trace from=".J5 > .pin8" to="net.GND" />
      <trace name="J5_U2_01" from=".J5 > .pin2" to=".U2 > .pin25" />
      <trace name="J5_U2_02" from=".J5 > .pin3" to=".U2 > .pin26" />
      <trace name="J5_U2_03" from=".J5 > .pin4" to=".U2 > .pin27" />
      <trace name="J5_U2_04" from=".J5 > .pin5" to=".U2 > .pin28" />
      <trace name="J5_U2_05" from=".J5 > .pin6" to=".U2 > .pin29" />
      <trace name="J5_U2_06" from=".J5 > .pin7" to=".U2 > .pin30" />
      <trace from=".J6 > .pin1" to="net.V5" />
      <trace from=".J6 > .pin10" to="net.GND" />
      <trace name="J6_U2_01" from=".J6 > .pin2" to=".U2 > .pin31" />
      <trace name="J6_U2_02" from=".J6 > .pin3" to=".U2 > .pin32" />
      <trace name="J6_U2_03" from=".J6 > .pin4" to=".U2 > .pin33" />
      <trace name="J6_U2_04" from=".J6 > .pin5" to=".U2 > .pin34" />
      <trace name="J6_U3_01" from=".J6 > .pin6" to=".U3 > .pin9" />
      <trace name="J6_U3_02" from=".J6 > .pin7" to=".U3 > .pin10" />
      <trace name="J6_U3_03" from=".J6 > .pin8" to=".U3 > .pin11" />
      <trace name="J6_U3_04" from=".J6 > .pin9" to=".U3 > .pin12" />
      <trace from=".J7 > .pin18" to="net.V5" />
      <trace from=".J7 > .pin27" to="net.V5" />
      <trace from=".J7 > .pin13" to="net.GND" />
      <trace from=".J7 > .pin14" to="net.GND" />
      <trace from=".J7 > .pin15" to="net.GND" />
      <trace from=".J7 > .pin16" to="net.GND" />
      <trace from=".J7 > .pin17" to="net.GND" />
      <trace from=".J7 > .pin28" to="net.GND" />
      <trace name="J7_U1_01" from=".J7 > .pin19" to=".U1 > .pin40" />
      <trace name="J7_U1_02" from=".J7 > .pin20" to=".U1 > .pin41" />
      <trace name="J7_U1_03" from=".J7 > .pin21" to=".U1 > .pin42" />
      <trace name="J7_U1_04" from=".J7 > .pin22" to=".U1 > .pin43" />
      <trace name="J7_U1_05" from=".J7 > .pin23" to=".U1 > .pin44" />
      <trace name="J7_U1_06" from=".J7 > .pin24" to=".U1 > .pin45" />
      <trace name="J7_U1_07" from=".J7 > .pin25" to=".U1 > .pin46" />
      <trace name="J7_U1_08" from=".J7 > .pin26" to=".U1 > .pin47" />
      <trace from=".J8 > .pin1" to="net.V5" />
      <trace from=".J8 > .pin8" to="net.GND" />
      <trace name="J8_U1_01" from=".J8 > .pin2" to=".U1 > .pin5" />
      <trace name="J8_U1_02" from=".J8 > .pin3" to=".U1 > .pin6" />
      <trace name="J8_U1_03" from=".J8 > .pin4" to=".U1 > .pin7" />
      <trace name="J8_U2_01" from=".J8 > .pin5" to=".U2 > .pin35" />
      <trace name="J8_U2_02" from=".J8 > .pin6" to=".U2 > .pin36" />
      <trace name="J8_U2_03" from=".J8 > .pin7" to=".U2 > .pin37" />
      <trace from=".J9 > .pin16" to="net.V5" />
      <trace from=".J9 > .pin15" to="net.GND" />
      <trace from=".J9 > .pin1" to=".U2 > .pin35" />
      <trace from=".J9 > .pin2" to=".U2 > .pin36" />
      <trace from=".J9 > .pin3" to=".U2 > .pin37" />
      <trace from=".J9 > .pin4" to=".U2 > .pin38" />
      <trace from=".J9 > .pin5" to=".U2 > .pin39" />
      <trace from=".J9 > .pin6" to=".U2 > .pin40" />
      <trace from=".J9 > .pin7" to=".U2 > .pin41" />
      <trace from=".J9 > .pin8" to=".U2 > .pin42" />
      <trace from=".J9 > .pin9" to=".U2 > .pin43" />
      <trace from=".J9 > .pin10" to=".U2 > .pin44" />
      <trace from=".J9 > .pin11" to=".U2 > .pin45" />
      <trace from=".J9 > .pin12" to=".U2 > .pin46" />
      <trace from=".J9 > .pin13" to=".U2 > .pin47" />
      <trace from=".J9 > .pin14" to=".U2 > .pin48" />
      <trace from=".J10 > .pin18" to="net.V5" />
      <trace from=".J10 > .pin17" to="net.GND" />
      <trace from=".J10 > .pin20" to="net.GND" />
      <trace from=".J10 > .pin21" to="net.GND" />
      <trace from=".J10 > .pin22" to="net.GND" />
      <trace from=".J10 > .pin23" to="net.GND" />
      <trace name="J10_U3_01" from=".J10 > .pin1" to=".U3 > .pin13" />
      <trace name="J10_U3_02" from=".J10 > .pin2" to=".U3 > .pin14" />
      <trace name="J10_U3_03" from=".J10 > .pin3" to=".U3 > .pin15" />
      <trace name="J10_U3_04" from=".J10 > .pin4" to=".U3 > .pin16" />
      <trace name="J10_U3_05" from=".J10 > .pin5" to=".U3 > .pin17" />
      <trace name="J10_U3_06" from=".J10 > .pin6" to=".U3 > .pin18" />
      <trace name="J10_U3_07" from=".J10 > .pin7" to=".U3 > .pin19" />
      <trace name="J10_U3_08" from=".J10 > .pin8" to=".U3 > .pin20" />
      <trace name="J10_U3_09" from=".J10 > .pin9" to=".U3 > .pin21" />
      <trace name="J10_U3_10" from=".J10 > .pin10" to=".U3 > .pin22" />
      <trace name="J10_U3_11" from=".J10 > .pin11" to=".U3 > .pin23" />
      <trace name="J10_U3_12" from=".J10 > .pin12" to=".U3 > .pin24" />
      <trace name="J10_U3_13" from=".J10 > .pin13" to=".U3 > .pin25" />
      <trace name="J10_U3_14" from=".J10 > .pin14" to=".U3 > .pin26" />
      <trace name="J10_U3_15" from=".J10 > .pin15" to=".U3 > .pin27" />
      <trace name="J10_U3_16" from=".J10 > .pin16" to=".U3 > .pin28" />
      <trace name="J10_U3_17" from=".J10 > .pin19" to=".U3 > .pin29" />
      <trace from=".J11 > .pin1" to="net.V5" />
      <trace from=".J11 > .pin4" to="net.GND" />
      <trace from=".J11 > .pin2" to=".U3 > .pin30" />
      <trace from=".J11 > .pin3" to=".U3 > .pin31" />
      <trace from=".J12 > .pin1" to="net.V5" />
      <trace from=".J12 > .pin3" to="net.GND" />
      <trace from=".J12 > .pin4" to="net.GND" />
      <trace from=".J12 > .pin5" to="net.GND" />
      <trace from=".J12 > .pin2" to=".U3 > .pin32" />
      <trace from=".J13 > .pin1" to="net.V5" />
      <trace from=".J13 > .pin8" to="net.GND" />
      <trace name="J13_U3_01" from=".J13 > .pin2" to=".U3 > .pin33" />
      <trace name="J13_U3_02" from=".J13 > .pin3" to=".U3 > .pin34" />
      <trace name="J13_U3_03" from=".J13 > .pin4" to=".U3 > .pin35" />
      <trace name="J13_U3_04" from=".J13 > .pin5" to=".U3 > .pin36" />
      <trace name="J13_U3_05" from=".J13 > .pin6" to=".U3 > .pin37" />
      <trace name="J13_U3_06" from=".J13 > .pin7" to=".U3 > .pin38" />
      <trace from=".U_AUX8 > .pin2" to="net.SDA" />
      <trace from=".U_AUX8 > .pin3" to="net.SCL" />
      <trace from=".U1 > .pin9" to="net.SDA" />
      <trace from=".U1 > .pin10" to="net.SCL" />
      <trace from=".U2 > .pin4" to="net.SDA" />
      <trace from=".U2 > .pin5" to="net.SCL" />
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
      <trace from=".U_AUX7 > .pin1" to="net.V5" />
      <trace from=".U_AUX7 > .pin20" to="net.GND" />
      <trace from=".U_AUX8 > .pin1" to="net.V5" />
      <trace from=".U_AUX8 > .pin16" to="net.GND" />
      <trace from=".U_AUX9 > .pin1" to="net.V5" />
      <trace from=".U_AUX9 > .pin20" to="net.GND" />
      <trace from=".Q10 > .pin2" to="net.V5" />
      <trace from=".Q10 > .pin3" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to="net.V5" />
      <trace from=".U_AUX11 > .pin8" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to="net.V5" />
      <trace from=".U_AUX12 > .pin8" to="net.GND" />
      <trace from=".Q13 > .pin2" to="net.V5" />
      <trace from=".Q13 > .pin3" to="net.GND" />
      <trace from=".Q14 > .pin2" to="net.V5" />
      <trace from=".Q14 > .pin3" to="net.GND" />
      <trace from=".Q15 > .pin2" to="net.V5" />
      <trace from=".Q15 > .pin3" to="net.GND" />
      <trace from=".U_AUX16 > .pin1" to="net.V5" />
      <trace from=".U_AUX16 > .pin4" to="net.GND" />
      <trace from=".U_AUX17 > .pin1" to="net.V5" />
      <trace from=".U_AUX17 > .pin20" to="net.GND" />
      <trace from=".U_AUX18 > .pin1" to="net.V5" />
      <trace from=".U_AUX18 > .pin21" to="net.GND" />
      <trace from=".U_AUX19 > .pin1" to="net.V5" />
      <trace from=".U_AUX19 > .pin20" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".U1 > .pin11" />
      <trace from=".Q2 > .pin1" to=".U1 > .pin12" />
      <trace from=".Q3 > .pin1" to=".U2 > .pin2" />
      <trace from=".Q4 > .pin1" to=".U2 > .pin7" />
      <trace from=".U_AUX6 > .pin2" to=".U2 > .pin8" />
      <trace from=".U_AUX6 > .pin3" to=".U2 > .pin15" />
      <trace name="U_AUX7_U1_01" from=".U_AUX7 > .pin2" to=".U1 > .pin14" />
      <trace name="U_AUX7_U1_02" from=".U_AUX7 > .pin3" to=".U1 > .pin16" />
      <trace name="U_AUX7_U1_03" from=".U_AUX7 > .pin4" to=".U1 > .pin48" />
      <trace name="U_AUX7_U3_01" from=".U_AUX7 > .pin5" to=".U3 > .pin39" />
      <trace name="U_AUX7_U3_02" from=".U_AUX7 > .pin6" to=".U3 > .pin40" />
      <trace name="U_AUX7_U3_03" from=".U_AUX7 > .pin7" to=".U3 > .pin41" />
      <trace name="U_AUX7_U3_04" from=".U_AUX7 > .pin8" to=".U3 > .pin42" />
      <trace name="U_AUX7_U3_05" from=".U_AUX7 > .pin9" to=".U3 > .pin43" />
      <trace name="U_AUX7_U3_06" from=".U_AUX7 > .pin10" to=".U3 > .pin44" />
      <trace name="U_AUX7_U3_07" from=".U_AUX7 > .pin11" to=".U3 > .pin45" />
      <trace name="U_AUX7_U3_08" from=".U_AUX7 > .pin12" to=".U3 > .pin46" />
      <trace name="U_AUX7_U3_09" from=".U_AUX7 > .pin13" to=".U3 > .pin47" />
      <trace name="U_AUX7_U3_10" from=".U_AUX7 > .pin14" to=".U3 > .pin48" />
      <trace name="U_AUX7_U3_11" from=".U_AUX7 > .pin15" to=".U3 > .pin49" />
      <trace name="U_AUX7_U3_12" from=".U_AUX7 > .pin16" to=".U3 > .pin50" />
      <trace name="U_AUX7_U3_13" from=".U_AUX7 > .pin17" to=".U3 > .pin51" />
      <trace name="U_AUX7_U3_14" from=".U_AUX7 > .pin18" to=".U3 > .pin52" />
      <trace name="U_AUX7_U3_15" from=".U_AUX7 > .pin19" to=".U3 > .pin53" />
      <trace from=".U_AUX8 > .pin2" to=".U3 > .pin54" />
      <trace from=".U_AUX8 > .pin3" to=".U3 > .pin55" />
      <trace from=".U_AUX8 > .pin4" to=".U3 > .pin56" />
      <trace from=".U_AUX8 > .pin5" to=".U3 > .pin57" />
      <trace from=".U_AUX8 > .pin6" to=".U3 > .pin58" />
      <trace from=".U_AUX8 > .pin7" to=".U3 > .pin59" />
      <trace from=".U_AUX8 > .pin8" to=".U3 > .pin60" />
      <trace from=".U_AUX8 > .pin9" to=".U3 > .pin61" />
      <trace from=".U_AUX8 > .pin10" to=".U3 > .pin62" />
      <trace from=".U_AUX8 > .pin11" to=".U3 > .pin63" />
      <trace from=".U_AUX8 > .pin12" to=".U3 > .pin64" />
      <trace from=".U_AUX8 > .pin13" to=".U3 > .pin65" />
      <trace from=".U_AUX8 > .pin14" to=".U3 > .pin66" />
      <trace from=".U_AUX8 > .pin15" to=".U3 > .pin67" />
      <trace name="U_AUX9_U3_01" from=".U_AUX9 > .pin2" to=".U3 > .pin68" />
      <trace name="U_AUX9_U3_02" from=".U_AUX9 > .pin3" to=".U3 > .pin69" />
      <trace name="U_AUX9_U3_03" from=".U_AUX9 > .pin4" to=".U3 > .pin70" />
      <trace name="U_AUX9_U3_04" from=".U_AUX9 > .pin5" to=".U3 > .pin71" />
      <trace name="U_AUX9_U3_05" from=".U_AUX9 > .pin6" to=".U3 > .pin72" />
      <trace name="U_AUX9_U3_06" from=".U_AUX9 > .pin7" to=".U3 > .pin73" />
      <trace name="U_AUX9_U3_07" from=".U_AUX9 > .pin8" to=".U3 > .pin74" />
      <trace name="U_AUX9_U3_08" from=".U_AUX9 > .pin9" to=".U3 > .pin75" />
      <trace name="U_AUX9_U3_09" from=".U_AUX9 > .pin10" to=".U3 > .pin76" />
      <trace name="U_AUX9_U3_10" from=".U_AUX9 > .pin11" to=".U3 > .pin77" />
      <trace name="U_AUX9_U3_11" from=".U_AUX9 > .pin12" to=".U3 > .pin78" />
      <trace name="U_AUX9_U3_12" from=".U_AUX9 > .pin13" to=".U3 > .pin79" />
      <trace name="U_AUX9_U3_13" from=".U_AUX9 > .pin14" to=".U3 > .pin80" />
      <trace name="U_AUX9_U3_14" from=".U_AUX9 > .pin15" to=".U3 > .pin81" />
      <trace name="U_AUX9_U3_15" from=".U_AUX9 > .pin16" to=".U3 > .pin82" />
      <trace name="U_AUX9_U3_16" from=".U_AUX9 > .pin17" to=".U3 > .pin83" />
      <trace name="U_AUX9_U3_17" from=".U_AUX9 > .pin18" to=".U3 > .pin84" />
      <trace name="U_AUX9_U3_18" from=".U_AUX9 > .pin19" to=".U3 > .pin85" />
      <trace from=".Q10 > .pin1" to=".U3 > .pin86" />
      <trace name="U_AUX11_U3_01" from=".U_AUX11 > .pin2" to=".U3 > .pin87" />
      <trace name="U_AUX11_U3_02" from=".U_AUX11 > .pin3" to=".U3 > .pin88" />
      <trace name="U_AUX11_U3_03" from=".U_AUX11 > .pin4" to=".U3 > .pin89" />
      <trace name="U_AUX11_U3_04" from=".U_AUX11 > .pin5" to=".U3 > .pin90" />
      <trace name="U_AUX11_U3_05" from=".U_AUX11 > .pin6" to=".U3 > .pin91" />
      <trace name="U_AUX11_U3_06" from=".U_AUX11 > .pin7" to=".U3 > .pin92" />
      <trace from=".U_AUX12 > .pin2" to=".U3 > .pin93" />
      <trace from=".U_AUX12 > .pin3" to=".U3 > .pin94" />
      <trace from=".U_AUX12 > .pin4" to=".U3 > .pin95" />
      <trace from=".U_AUX12 > .pin5" to=".U3 > .pin96" />
      <trace from=".U_AUX12 > .pin6" to=".U3 > .pin97" />
      <trace from=".U_AUX12 > .pin7" to=".U3 > .pin98" />
      <trace from=".Q13 > .pin1" to=".U3 > .pin99" />
      <trace from=".Q14 > .pin1" to=".U3 > .pin100" />
      <trace from=".Q15 > .pin1" to=".U3 > .pin101" />
      <trace from=".U_AUX16 > .pin2" to=".U3 > .pin102" />
      <trace from=".U_AUX16 > .pin3" to=".U3 > .pin103" />
      <trace name="U_AUX17_U3_01" from=".U_AUX17 > .pin2" to=".U3 > .pin104" />
      <trace name="U_AUX17_U3_02" from=".U_AUX17 > .pin3" to=".U3 > .pin105" />
      <trace name="U_AUX17_U3_03" from=".U_AUX17 > .pin4" to=".U3 > .pin106" />
      <trace name="U_AUX17_U3_04" from=".U_AUX17 > .pin5" to=".U3 > .pin107" />
      <trace name="U_AUX17_U3_05" from=".U_AUX17 > .pin6" to=".U3 > .pin108" />
      <trace name="U_AUX17_U3_06" from=".U_AUX17 > .pin7" to=".U3 > .pin109" />
      <trace name="U_AUX17_U3_07" from=".U_AUX17 > .pin8" to=".U3 > .pin110" />
      <trace name="U_AUX17_U3_08" from=".U_AUX17 > .pin9" to=".U3 > .pin111" />
      <trace name="U_AUX17_U3_09" from=".U_AUX17 > .pin10" to=".U3 > .pin112" />
      <trace name="U_AUX17_U3_10" from=".U_AUX17 > .pin11" to=".U3 > .pin113" />
      <trace name="U_AUX17_U3_11" from=".U_AUX17 > .pin12" to=".U3 > .pin114" />
      <trace name="U_AUX17_U3_12" from=".U_AUX17 > .pin13" to=".U3 > .pin115" />
      <trace name="U_AUX17_U3_13" from=".U_AUX17 > .pin14" to=".U3 > .pin116" />
      <trace name="U_AUX17_U3_14" from=".U_AUX17 > .pin15" to=".U3 > .pin117" />
      <trace name="U_AUX17_U3_15" from=".U_AUX17 > .pin16" to=".U3 > .pin118" />
      <trace name="U_AUX17_U3_16" from=".U_AUX17 > .pin17" to=".U3 > .pin119" />
      <trace name="U_AUX17_U3_17" from=".U_AUX17 > .pin18" to=".U3 > .pin120" />
      <trace name="U_AUX17_U3_18" from=".U_AUX17 > .pin19" to=".U3 > .pin121" />
      <trace from=".U_AUX18 > .pin2" to=".U3 > .pin122" />
      <trace from=".U_AUX18 > .pin3" to=".U3 > .pin123" />
      <trace from=".U_AUX18 > .pin4" to=".U3 > .pin124" />
      <trace from=".U_AUX18 > .pin5" to=".U3 > .pin125" />
      <trace from=".U_AUX18 > .pin6" to=".U3 > .pin126" />
      <trace from=".U_AUX18 > .pin7" to=".U3 > .pin127" />
      <trace from=".U_AUX18 > .pin8" to=".U3 > .pin128" />
      <trace from=".U_AUX18 > .pin9" to=".U1 > .pin44" />
      <trace from=".U_AUX18 > .pin10" to=".U2 > .pin36" />
      <trace from=".U_AUX18 > .pin11" to=".U3 > .pin117" />
      <trace from=".U_AUX18 > .pin12" to=".U1 > .pin38" />
      <trace from=".U_AUX18 > .pin13" to=".U2 > .pin39" />
      <trace from=".U_AUX18 > .pin14" to=".U3 > .pin120" />
      <trace from=".U_AUX18 > .pin15" to=".U1 > .pin41" />
      <trace from=".U_AUX18 > .pin16" to=".U2 > .pin42" />
      <trace from=".U_AUX18 > .pin17" to=".U3 > .pin123" />
      <trace from=".U_AUX18 > .pin18" to=".U1 > .pin44" />
      <trace from=".U_AUX18 > .pin19" to=".U2 > .pin45" />
      <trace from=".U_AUX18 > .pin20" to=".U3 > .pin19" />
      <trace from=".U_AUX19 > .pin2" to=".U3 > .pin54" />
      <trace from=".U_AUX19 > .pin3" to=".U1 > .pin39" />
      <trace from=".U_AUX19 > .pin4" to=".U2 > .pin40" />
      <trace from=".U_AUX19 > .pin5" to=".U3 > .pin57" />
      <trace from=".U_AUX19 > .pin6" to=".U1 > .pin42" />
      <trace from=".U_AUX19 > .pin7" to=".U2 > .pin43" />
      <trace from=".U_AUX19 > .pin8" to=".U3 > .pin60" />
      <trace from=".U_AUX19 > .pin9" to=".U1 > .pin45" />
      <trace from=".U_AUX19 > .pin10" to=".U2 > .pin19" />
      <trace from=".U_AUX19 > .pin11" to=".U3 > .pin84" />
      <trace from=".U_AUX19 > .pin12" to=".U1 > .pin21" />
      <trace from=".U_AUX19 > .pin13" to=".U2 > .pin22" />
      <trace from=".U_AUX19 > .pin14" to=".U3 > .pin87" />
      <trace from=".U_AUX19 > .pin15" to=".U1 > .pin24" />
      <trace from=".U_AUX19 > .pin16" to=".U2 > .pin25" />
      <trace from=".U_AUX19 > .pin17" to=".U3 > .pin90" />
      <trace from=".U_AUX19 > .pin18" to=".U1 > .pin27" />
      <trace from=".U_AUX19 > .pin19" to=".U2 > .pin28" />
      <trace from=".C_BULK5 > .pin1" to="net.V5" />
      <trace from=".C_BULK5 > .pin2" to="net.GND" />
    </board>
  )
}
