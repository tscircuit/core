import { A_920_E52A2021S10100 } from "./parts/A_920_E52A2021S10100"
import { HDMI_001_19PCBTP } from "./parts/HDMI_001_19PCBTP"
import { IRF540NPBF } from "./parts/IRF540NPBF"
import { IRF640NSTRLPBF } from "./parts/IRF640NSTRLPBF"
import { RK09K1110077 } from "./parts/RK09K1110077"
import { SP3232EEN_L_TR } from "./parts/SP3232EEN_L_TR"
import { TYPE_C_16PIN_2MD_073_ } from "./parts/TYPE_C_16PIN_2MD_073_"
import { pinLabels } from "./pinLabels"

export default function Example04() {
  return (
    <board
      width={136}
      height={89}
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
          "J2_U2_06",
          "J2_U2_07",
          "J2_U2_08",
          "J2_U2_09",
          "J2_U2_10",
          "J2_U2_11",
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
          "J4_U2_09",
          "J4_U2_10",
          "J4_U2_11",
          "J4_U2_12",
          "J4_U2_13",
          "J4_U2_14",
          "J4_U2_15",
          "J4_U2_16",
          "J4_U2_17",
        ]}
      />
      <bus
        name="J5_U2"
        routingPhaseIndex={0}
        connections={["J5_U2_01", "J5_U2_02", "J5_U2_03"]}
      />
      <bus
        name="J7_U2"
        routingPhaseIndex={0}
        connections={[
          "J7_U2_01",
          "J7_U2_02",
          "J7_U2_03",
          "J7_U2_04",
          "J7_U2_05",
          "J7_U2_06",
        ]}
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
          "J9_U2_09",
          "J9_U2_10",
          "J9_U2_11",
          "J9_U2_12",
          "J9_U2_13",
          "J9_U2_14",
          "J9_U2_15",
          "J9_U2_16",
          "J9_U2_17",
        ]}
      />
      <bus
        name="J10_U2"
        routingPhaseIndex={0}
        connections={[
          "J10_U2_01",
          "J10_U2_02",
          "J10_U2_03",
          "J10_U2_04",
          "J10_U2_05",
          "J10_U2_06",
          "J10_U2_07",
          "J10_U2_08",
        ]}
      />
      <bus
        name="J11_U2"
        routingPhaseIndex={0}
        connections={[
          "J11_U2_01",
          "J11_U2_02",
          "J11_U2_03",
          "J11_U2_04",
          "J11_U2_05",
          "J11_U2_06",
          "J11_U2_07",
          "J11_U2_08",
        ]}
      />
      <bus
        name="J12_U3"
        routingPhaseIndex={0}
        connections={[
          "J12_U3_01",
          "J12_U3_02",
          "J12_U3_03",
          "J12_U3_04",
          "J12_U3_05",
          "J12_U3_06",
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
          "J13_U3_07",
          "J13_U3_08",
          "J13_U3_09",
          "J13_U3_10",
          "J13_U3_11",
          "J13_U3_12",
          "J13_U3_13",
          "J13_U3_14",
        ]}
      />
      <bus
        name="U_AUX7_U2"
        routingPhaseIndex={0}
        connections={[
          "U_AUX7_U2_01",
          "U_AUX7_U2_02",
          "U_AUX7_U2_03",
          "U_AUX7_U2_04",
          "U_AUX7_U2_05",
          "U_AUX7_U2_06",
        ]}
      />
      <bus
        name="U_AUX12_U2"
        routingPhaseIndex={0}
        connections={[
          "U_AUX12_U2_01",
          "U_AUX12_U2_02",
          "U_AUX12_U2_03",
          "U_AUX12_U2_04",
          "U_AUX12_U2_05",
          "U_AUX12_U2_06",
          "U_AUX12_U2_07",
          "U_AUX12_U2_08",
          "U_AUX12_U2_09",
          "U_AUX12_U2_10",
          "U_AUX12_U2_11",
          "U_AUX12_U2_12",
          "U_AUX12_U2_13",
          "U_AUX12_U2_14",
          "U_AUX12_U2_15",
          "U_AUX12_U2_16",
          "U_AUX12_U2_17",
          "U_AUX12_U2_18",
        ]}
      />
      <bus
        name="U_AUX13_U2"
        routingPhaseIndex={0}
        connections={[
          "U_AUX13_U2_01",
          "U_AUX13_U2_02",
          "U_AUX13_U2_03",
          "U_AUX13_U2_04",
        ]}
      />
      <bus
        name="U_AUX15_U3"
        routingPhaseIndex={0}
        connections={[
          "U_AUX15_U3_01",
          "U_AUX15_U3_02",
          "U_AUX15_U3_03",
          "U_AUX15_U3_04",
        ]}
      />

      <SP3232EEN_L_TR
        name="J1"
        pcbX={-63.1}
        pcbY={-23.86}
        pcbRotation={90}
        allowOffBoard
      />
      <chip
        name="J2"
        pcbX={-63.09}
        pcbY={2.2}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow24_rows2_p2.56mm"
        pinLabels={pinLabels(24)}
      />
      <chip
        name="J3"
        pcbX={-63.65}
        pcbY={26.06}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow4_rows2_p2mm"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CJ3_1"
        pcbX={-57.91}
        pcbY={24.26}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="RJ3_2"
        pcbX={-57.465}
        pcbY={26.405}
        pcbRotation={270}
        footprint="0603"
        resistance="22R"
      />
      <HDMI_001_19PCBTP
        name="J4"
        pcbX={60.55}
        pcbY={-26.94}
        pcbRotation={90}
        allowOffBoard
      />
      <capacitor
        name="CJ4_1"
        pcbX={51.71}
        pcbY={-28.74}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="RJ4_2"
        pcbX={52.17}
        pcbY={-26.441}
        pcbRotation={270}
        footprint="0402"
        resistance="22R"
      />
      <A_920_E52A2021S10100
        name="J5"
        pcbX={63.45}
        pcbY={-10.19}
        pcbRotation={90}
        allowOffBoard
      />
      <capacitor
        name="CJ5_1"
        pcbX={58.642}
        pcbY={-12.9}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <chip
        name="J6"
        pcbX={64.4}
        pcbY={3.26}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow3_p2.5mm"
        pinLabels={pinLabels(3)}
      />
      <chip
        name="J7"
        pcbX={64.37}
        pcbY={23.75}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="J8"
        pcbX={-33.55}
        pcbY={39.61}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow38_rows2_p2.54mm"
        pinLabels={pinLabels(38)}
      />
      <HDMI_001_19PCBTP
        name="J9"
        pcbX={4.13}
        pcbY={37.05}
        pcbRotation={180}
        allowOffBoard
      />
      <capacitor
        name="CJ9_1"
        pcbX={0.84}
        pcbY={29.7}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="RJ9_2"
        pcbX={3.82}
        pcbY={29.7}
        pcbRotation={180}
        footprint="0402"
        resistance="22R"
      />
      <TYPE_C_16PIN_2MD_073_
        name="J10"
        pcbX={21.63}
        pcbY={39.15}
        pcbRotation={180}
        allowOffBoard
      />
      <capacitor
        name="CJ10_1"
        pcbX={21.32}
        pcbY={33.9}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="RJ10_2"
        pcbX={23.26}
        pcbY={32.99}
        pcbRotation={180}
        footprint="0201"
        resistance="22R"
      />
      <chip
        name="J11"
        pcbX={44.88}
        pcbY={40.87}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow10_rows1_p2.56mm"
        pinLabels={pinLabels(10)}
      />
      <chip
        name="J12"
        pcbX={-38.28}
        pcbY={-40.87}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="J13"
        pcbX={-1.06}
        pcbY={-40.87}
        allowOffBoard
        footprint="pinrow16_rows1_p2.56mm"
        pinLabels={pinLabels(16)}
      />
      <RK09K1110077
        name="J14"
        pcbX={30.22}
        pcbY={-41.7}
        pcbRotation={270}
        allowOffBoard
      />
      <chip
        name="J15"
        pcbX={44.77}
        pcbY={-40.9}
        allowOffBoard
        footprint="pinrow3_p2.5mm"
        pinLabels={pinLabels(3)}
      />
      <chip
        name="U1"
        pcbX={-16}
        pcbY={6}
        footprint="qfp48_w7_h7_p0.5mm"
        pinLabels={pinLabels(48)}
      />
      <capacitor
        name="C11"
        pcbX={-22.442}
        pcbY={-3.245}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C13"
        pcbX={-10.435}
        pcbY={-2.236}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R14"
        pcbX={-23.95}
        pcbY={1.955}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C111"
        pcbX={-7.745}
        pcbY={0.989}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <chip
        name="U2"
        pcbX={16}
        pcbY={6}
        pcbRotation={90}
        footprint="qfp128_w14_h14_p0.4mm"
        pinLabels={pinLabels(128)}
      />
      <resistor
        name="R28"
        pcbX={22.105}
        pcbY={-6.505}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <chip
        name="U3"
        pcbX={0}
        pcbY={-12}
        footprint="lqfp64_w10_h10_p0.5mm"
        pinLabels={pinLabels(64)}
      />
      <capacitor
        name="C31"
        pcbX={9.334}
        pcbY={-22.15}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R34"
        pcbX={-10.005}
        pcbY={-14.025}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C35"
        pcbX={10.45}
        pcbY={-18.525}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C37"
        pcbX={-10.9}
        pcbY={-20.9}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C39"
        pcbX={9.785}
        pcbY={-14.025}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R310"
        pcbX={-3.395}
        pcbY={-22.005}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C313"
        pcbX={10.45}
        pcbY={-9.525}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C315"
        pcbX={-10.455}
        pcbY={-5.475}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R316"
        pcbX={-2.025}
        pcbY={-2.307}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C317"
        pcbX={10.9}
        pcbY={-5.475}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R12"
        pcbX={-16}
        pcbY={13.825}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C15"
        pcbX={-16}
        pcbY={-2.375}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R16"
        pcbX={-23.91}
        pcbY={6}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C17"
        pcbX={-7.87}
        pcbY={6}
        footprint="0402"
        capacitance="100nF"
      />
      <capacitor
        name="C21"
        pcbX={16}
        pcbY={17.225}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R22"
        pcbX={4.69}
        pcbY={6}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C23"
        pcbX={16}
        pcbY={-5.62}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R24"
        pcbX={4.025}
        pcbY={9.45}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C25"
        pcbX={4.69}
        pcbY={2.55}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R26"
        pcbX={28.08}
        pcbY={6}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C27"
        pcbX={28.525}
        pcbY={9.45}
        footprint="0603"
        capacitance="100nF"
      />
      <chip
        name="Q1"
        pcbX={-34.435}
        pcbY={-15.412}
        pcbRotation={90}
        footprint="to220"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA1_1"
        pcbX={-39.505}
        pcbY={-8.732}
        pcbRotation={270}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA1_2"
        pcbX={-41.325}
        pcbY={-10.394}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <resistor
        name="RA1_3"
        pcbX={-27.425}
        pcbY={-20.571}
        pcbRotation={90}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA1_4"
        pcbX={-29.405}
        pcbY={-22.199}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="Q2"
        pcbX={-30.023}
        pcbY={21.044}
        pcbRotation={180}
        footprint="sot223"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA2_1"
        pcbX={-25.165}
        pcbY={28.734}
        footprint="0201"
        capacitance="1uF"
      />
      <IRF540NPBF name="Q3" pcbX={37.842} pcbY={21.132} pcbRotation={270} />
      <resistor
        name="RA3_1"
        pcbX={31.408}
        pcbY={26.797}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <IRF640NSTRLPBF name="Q4" pcbX={-43.278} pcbY={2.432} />
      <capacitor
        name="CA4_1"
        pcbX={-45.708}
        pcbY={9.142}
        footprint="0201"
        capacitance="1uF"
      />
      <resistor
        name="RA4_2"
        pcbX={-49.693}
        pcbY={9.85}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="C_BULK5"
        pcbX={42.008}
        pcbY={-15.093}
        pcbRotation={90}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX6"
        pcbX={51.236}
        pcbY={-1.509}
        pcbRotation={180}
        footprint="pushbutton_6x6"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA6_1"
        pcbX={53.591}
        pcbY={-8.759}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX7"
        pcbX={46.549}
        pcbY={25.187}
        pcbRotation={270}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA7_1"
        pcbX={52.583}
        pcbY={26.902}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="C_BULK8"
        pcbX={-48.03}
        pcbY={21.037}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <capacitor
        name="C_BULK9"
        pcbX={19.54}
        pcbY={-15.395}
        pcbRotation={90}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <capacitor
        name="C_BULK10"
        pcbX={37.599}
        pcbY={2.796}
        pcbRotation={180}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX11"
        pcbX={50.951}
        pcbY={11.631}
        pcbRotation={270}
        footprint="tssop16_w4_p0.65mm"
        pinLabels={pinLabels(16)}
      />
      <resistor
        name="RA11_1"
        pcbX={46.425}
        pcbY={9.513}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="U_AUX12"
        pcbX={-16.581}
        pcbY={-10.4}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA12_1"
        pcbX={-22.261}
        pcbY={-12.389}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX13"
        pcbX={-38.666}
        pcbY={-28.999}
        pcbRotation={90}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <resistor
        name="RA13_1"
        pcbX={-41.468}
        pcbY={-25.174}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX14"
        pcbX={1.427}
        pcbY={16.207}
        pcbRotation={180}
        footprint="tssop16_w4_p0.65mm"
        pinLabels={pinLabels(16)}
      />
      <capacitor
        name="CA14_1"
        pcbX={4.913}
        pcbY={20.182}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX15"
        pcbX={-16.496}
        pcbY={20.87}
        pcbRotation={270}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA15_1"
        pcbX={-21.388}
        pcbY={22.86}
        footprint="0201"
        resistance="4.7k"
      />
      <capacitor
        name="CA15_2"
        pcbX={-14.951}
        pcbY={16.76}
        pcbRotation={180}
        footprint="0201"
        capacitance="1uF"
      />
      <IRF540NPBF name="Q16" pcbX={-3.052} pcbY={-28.704} />
      <capacitor
        name="CA16_1"
        pcbX={4.258}
        pcbY={-31.631}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <resistor
        name="RA16_2"
        pcbX={-6.082}
        pcbY={-23.792}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="Q17"
        pcbX={-15.851}
        pcbY={-24.479}
        pcbRotation={90}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA17_1"
        pcbX={-13.603}
        pcbY={-27.689}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX18"
        pcbX={24.095}
        pcbY={20.977}
        pcbRotation={180}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <capacitor
        name="CA18_1"
        pcbX={27.333}
        pcbY={14.837}
        footprint="0201"
        capacitance="1uF"
      />
      <resistor
        name="RA18_2"
        pcbX={28.511}
        pcbY={16.537}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />

      <trace from=".J3 > .pin1" to=".CJ3_1 > .pin1" />
      <trace from=".CJ3_1 > .pin2" to="net.GND" />
      <trace from=".J3 > .pin2" to=".RJ3_2 > .pin1" />
      <trace from=".RJ3_2 > .pin2" to="net.GND" />
      <trace from=".J4 > .pin1" to=".CJ4_1 > .pin1" />
      <trace from=".CJ4_1 > .pin2" to="net.GND" />
      <trace from=".J4 > .pin2" to=".RJ4_2 > .pin1" />
      <trace from=".RJ4_2 > .pin2" to="net.GND" />
      <trace from=".J5 > .pin1" to=".CJ5_1 > .pin1" />
      <trace from=".CJ5_1 > .pin2" to="net.GND" />
      <trace from=".J9 > .pin1" to=".CJ9_1 > .pin1" />
      <trace from=".CJ9_1 > .pin2" to="net.GND" />
      <trace from=".J9 > .pin2" to=".RJ9_2 > .pin1" />
      <trace from=".RJ9_2 > .pin2" to="net.GND" />
      <trace from=".J10 > .pin13" to=".CJ10_1 > .pin1" />
      <trace from=".CJ10_1 > .pin2" to="net.GND" />
      <trace from=".J10 > .pin14" to=".RJ10_2 > .pin1" />
      <trace from=".RJ10_2 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin11" to=".C111 > .pin1" />
      <trace from=".C111 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin8" to=".R28 > .pin1" />
      <trace from=".R28 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin1" to=".C31 > .pin1" />
      <trace from=".C31 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin4" to=".R34 > .pin1" />
      <trace from=".R34 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin5" to=".C35 > .pin1" />
      <trace from=".C35 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin7" to=".C37 > .pin1" />
      <trace from=".C37 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin9" to=".C39 > .pin1" />
      <trace from=".C39 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin10" to=".R310 > .pin1" />
      <trace from=".R310 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin13" to=".C313 > .pin1" />
      <trace from=".C313 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin15" to=".C315 > .pin1" />
      <trace from=".C315 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin16" to=".R316 > .pin1" />
      <trace from=".R316 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin17" to=".C317 > .pin1" />
      <trace from=".C317 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin5" to=".C15 > .pin1" />
      <trace from=".C15 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin6" to=".R16 > .pin1" />
      <trace from=".R16 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin7" to=".C17 > .pin1" />
      <trace from=".C17 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin1" to=".C21 > .pin1" />
      <trace from=".C21 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin2" to=".R22 > .pin1" />
      <trace from=".R22 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin3" to=".C23 > .pin1" />
      <trace from=".C23 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin4" to=".R24 > .pin1" />
      <trace from=".R24 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin5" to=".C25 > .pin1" />
      <trace from=".C25 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin6" to=".R26 > .pin1" />
      <trace from=".R26 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin7" to=".C27 > .pin1" />
      <trace from=".C27 > .pin2" to="net.GND" />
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
      <trace from=".Q4 > .pin1" to=".CA4_1 > .pin1" />
      <trace from=".CA4_1 > .pin2" to="net.GND" />
      <trace from=".Q4 > .pin2" to=".RA4_2 > .pin1" />
      <trace from=".RA4_2 > .pin2" to="net.GND" />
      <trace from=".U_AUX6 > .pin1" to=".CA6_1 > .pin1" />
      <trace from=".CA6_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX7 > .pin1" to=".RA7_1 > .pin1" />
      <trace from=".RA7_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to=".RA11_1 > .pin1" />
      <trace from=".RA11_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to=".CA12_1 > .pin1" />
      <trace from=".CA12_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX13 > .pin1" to=".RA13_1 > .pin1" />
      <trace from=".RA13_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX14 > .pin1" to=".CA14_1 > .pin1" />
      <trace from=".CA14_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX15 > .pin1" to=".RA15_1 > .pin1" />
      <trace from=".RA15_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX15 > .pin2" to=".CA15_2 > .pin1" />
      <trace from=".CA15_2 > .pin2" to="net.GND" />
      <trace from=".Q16 > .pin1" to=".CA16_1 > .pin1" />
      <trace from=".CA16_1 > .pin2" to="net.GND" />
      <trace from=".Q16 > .pin2" to=".RA16_2 > .pin1" />
      <trace from=".RA16_2 > .pin2" to="net.GND" />
      <trace from=".Q17 > .pin1" to=".RA17_1 > .pin1" />
      <trace from=".RA17_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX18 > .pin1" to=".CA18_1 > .pin1" />
      <trace from=".CA18_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX18 > .pin2" to=".RA18_2 > .pin1" />
      <trace from=".RA18_2 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin16" to="net.V5" />
      <trace from=".J1 > .pin15" to="net.GND" />
      <trace from=".J1 > .pin1" to=".U1 > .pin12" />
      <trace from=".J1 > .pin2" to=".U1 > .pin13" />
      <trace from=".J1 > .pin3" to=".U1 > .pin14" />
      <trace from=".J1 > .pin4" to=".U1 > .pin15" />
      <trace from=".J1 > .pin5" to=".U1 > .pin16" />
      <trace from=".J1 > .pin6" to=".U1 > .pin17" />
      <trace from=".J1 > .pin7" to=".U1 > .pin18" />
      <trace from=".J1 > .pin8" to=".U1 > .pin19" />
      <trace from=".J1 > .pin9" to=".U1 > .pin20" />
      <trace from=".J1 > .pin10" to=".U1 > .pin21" />
      <trace from=".J1 > .pin11" to=".U1 > .pin22" />
      <trace from=".J1 > .pin12" to=".U1 > .pin23" />
      <trace from=".J1 > .pin13" to=".U1 > .pin24" />
      <trace from=".J1 > .pin14" to=".U1 > .pin25" />
      <trace from=".J2 > .pin1" to="net.V5" />
      <trace from=".J2 > .pin24" to="net.GND" />
      <trace name="J2_U1_01" from=".J2 > .pin2" to=".U1 > .pin26" />
      <trace name="J2_U1_02" from=".J2 > .pin3" to=".U1 > .pin27" />
      <trace name="J2_U1_03" from=".J2 > .pin4" to=".U1 > .pin28" />
      <trace name="J2_U1_04" from=".J2 > .pin5" to=".U1 > .pin29" />
      <trace name="J2_U1_05" from=".J2 > .pin6" to=".U1 > .pin30" />
      <trace name="J2_U1_06" from=".J2 > .pin7" to=".U1 > .pin31" />
      <trace name="J2_U1_07" from=".J2 > .pin8" to=".U1 > .pin32" />
      <trace name="J2_U1_08" from=".J2 > .pin9" to=".U1 > .pin33" />
      <trace name="J2_U1_09" from=".J2 > .pin10" to=".U1 > .pin34" />
      <trace name="J2_U1_10" from=".J2 > .pin11" to=".U1 > .pin35" />
      <trace name="J2_U1_11" from=".J2 > .pin12" to=".U1 > .pin36" />
      <trace name="J2_U2_01" from=".J2 > .pin13" to=".U2 > .pin9" />
      <trace name="J2_U2_02" from=".J2 > .pin14" to=".U2 > .pin10" />
      <trace name="J2_U2_03" from=".J2 > .pin15" to=".U2 > .pin11" />
      <trace name="J2_U2_04" from=".J2 > .pin16" to=".U2 > .pin12" />
      <trace name="J2_U2_05" from=".J2 > .pin17" to=".U2 > .pin13" />
      <trace name="J2_U2_06" from=".J2 > .pin18" to=".U2 > .pin14" />
      <trace name="J2_U2_07" from=".J2 > .pin19" to=".U2 > .pin15" />
      <trace name="J2_U2_08" from=".J2 > .pin20" to=".U2 > .pin16" />
      <trace name="J2_U2_09" from=".J2 > .pin21" to=".U2 > .pin17" />
      <trace name="J2_U2_10" from=".J2 > .pin22" to=".U2 > .pin18" />
      <trace name="J2_U2_11" from=".J2 > .pin23" to=".U2 > .pin19" />
      <trace from=".J3 > .pin1" to="net.V5" />
      <trace from=".J3 > .pin4" to="net.GND" />
      <trace from=".J3 > .pin2" to=".U1 > .pin8" />
      <trace from=".J3 > .pin3" to=".U1 > .pin9" />
      <trace from=".J4 > .pin18" to="net.V5" />
      <trace from=".J4 > .pin17" to="net.GND" />
      <trace from=".J4 > .pin20" to="net.GND" />
      <trace from=".J4 > .pin21" to="net.GND" />
      <trace from=".J4 > .pin22" to="net.GND" />
      <trace from=".J4 > .pin23" to="net.GND" />
      <trace name="J4_U2_01" from=".J4 > .pin1" to=".U2 > .pin20" />
      <trace name="J4_U2_02" from=".J4 > .pin2" to=".U2 > .pin21" />
      <trace name="J4_U2_03" from=".J4 > .pin3" to=".U2 > .pin22" />
      <trace name="J4_U2_04" from=".J4 > .pin4" to=".U2 > .pin23" />
      <trace name="J4_U2_05" from=".J4 > .pin5" to=".U2 > .pin24" />
      <trace name="J4_U2_06" from=".J4 > .pin6" to=".U2 > .pin25" />
      <trace name="J4_U2_07" from=".J4 > .pin7" to=".U2 > .pin26" />
      <trace name="J4_U2_08" from=".J4 > .pin8" to=".U2 > .pin27" />
      <trace name="J4_U2_09" from=".J4 > .pin9" to=".U2 > .pin28" />
      <trace name="J4_U2_10" from=".J4 > .pin10" to=".U2 > .pin29" />
      <trace name="J4_U2_11" from=".J4 > .pin11" to=".U2 > .pin30" />
      <trace name="J4_U2_12" from=".J4 > .pin12" to=".U2 > .pin31" />
      <trace name="J4_U2_13" from=".J4 > .pin13" to=".U2 > .pin32" />
      <trace name="J4_U2_14" from=".J4 > .pin14" to=".U2 > .pin33" />
      <trace name="J4_U2_15" from=".J4 > .pin15" to=".U2 > .pin34" />
      <trace name="J4_U2_16" from=".J4 > .pin16" to=".U2 > .pin35" />
      <trace name="J4_U2_17" from=".J4 > .pin19" to=".U2 > .pin36" />
      <trace from=".J5 > .pin1" to="net.V5" />
      <trace from=".J5 > .pin5" to="net.GND" />
      <trace from=".J5 > .pin6" to="net.GND" />
      <trace from=".J5 > .pin7" to="net.GND" />
      <trace from=".J5 > .pin8" to="net.GND" />
      <trace from=".J5 > .pin9" to="net.GND" />
      <trace name="J5_U2_01" from=".J5 > .pin2" to=".U2 > .pin37" />
      <trace name="J5_U2_02" from=".J5 > .pin3" to=".U2 > .pin38" />
      <trace name="J5_U2_03" from=".J5 > .pin4" to=".U2 > .pin39" />
      <trace from=".J6 > .pin1" to="net.V5" />
      <trace from=".J6 > .pin2" to="net.GND" />
      <trace from=".J6 > .pin3" to="net.GND" />
      <trace from=".J7 > .pin1" to="net.V5" />
      <trace from=".J7 > .pin8" to="net.GND" />
      <trace name="J7_U2_01" from=".J7 > .pin2" to=".U2 > .pin40" />
      <trace name="J7_U2_02" from=".J7 > .pin3" to=".U2 > .pin41" />
      <trace name="J7_U2_03" from=".J7 > .pin4" to=".U2 > .pin42" />
      <trace name="J7_U2_04" from=".J7 > .pin5" to=".U2 > .pin43" />
      <trace name="J7_U2_05" from=".J7 > .pin6" to=".U2 > .pin44" />
      <trace name="J7_U2_06" from=".J7 > .pin7" to=".U2 > .pin45" />
      <trace from=".J8 > .pin1" to="net.V5" />
      <trace from=".J8 > .pin38" to="net.GND" />
      <trace from=".J8 > .pin2" to=".U1 > .pin13" />
      <trace from=".J8 > .pin3" to=".U1 > .pin14" />
      <trace from=".J8 > .pin4" to=".U1 > .pin15" />
      <trace from=".J8 > .pin5" to=".U1 > .pin16" />
      <trace from=".J8 > .pin6" to=".U1 > .pin17" />
      <trace from=".J8 > .pin7" to=".U1 > .pin18" />
      <trace from=".J8 > .pin8" to=".U1 > .pin19" />
      <trace from=".J8 > .pin9" to=".U1 > .pin20" />
      <trace from=".J8 > .pin10" to=".U1 > .pin21" />
      <trace from=".J8 > .pin11" to=".U1 > .pin22" />
      <trace from=".J8 > .pin12" to=".U1 > .pin23" />
      <trace from=".J8 > .pin13" to=".U1 > .pin24" />
      <trace from=".J8 > .pin14" to=".U1 > .pin25" />
      <trace from=".J8 > .pin15" to=".U1 > .pin26" />
      <trace from=".J8 > .pin16" to=".U1 > .pin27" />
      <trace from=".J8 > .pin17" to=".U1 > .pin28" />
      <trace from=".J8 > .pin18" to=".U1 > .pin29" />
      <trace from=".J8 > .pin19" to=".U1 > .pin30" />
      <trace from=".J8 > .pin20" to=".U1 > .pin31" />
      <trace from=".J8 > .pin21" to=".U1 > .pin32" />
      <trace from=".J8 > .pin22" to=".U1 > .pin33" />
      <trace from=".J8 > .pin23" to=".U1 > .pin34" />
      <trace from=".J8 > .pin24" to=".U1 > .pin35" />
      <trace from=".J8 > .pin25" to=".U1 > .pin36" />
      <trace from=".J8 > .pin26" to=".U1 > .pin37" />
      <trace from=".J8 > .pin27" to=".U1 > .pin38" />
      <trace from=".J8 > .pin28" to=".U1 > .pin39" />
      <trace from=".J8 > .pin29" to=".U1 > .pin40" />
      <trace from=".J8 > .pin30" to=".U1 > .pin41" />
      <trace from=".J8 > .pin31" to=".U1 > .pin42" />
      <trace from=".J8 > .pin32" to=".U1 > .pin43" />
      <trace from=".J8 > .pin33" to=".U1 > .pin44" />
      <trace from=".J8 > .pin34" to=".U1 > .pin45" />
      <trace from=".J8 > .pin35" to=".U1 > .pin46" />
      <trace from=".J8 > .pin36" to=".U1 > .pin47" />
      <trace from=".J8 > .pin37" to=".U1 > .pin48" />
      <trace from=".J9 > .pin18" to="net.V5" />
      <trace from=".J9 > .pin17" to="net.GND" />
      <trace from=".J9 > .pin20" to="net.GND" />
      <trace from=".J9 > .pin21" to="net.GND" />
      <trace from=".J9 > .pin22" to="net.GND" />
      <trace from=".J9 > .pin23" to="net.GND" />
      <trace name="J9_U2_01" from=".J9 > .pin1" to=".U2 > .pin46" />
      <trace name="J9_U2_02" from=".J9 > .pin2" to=".U2 > .pin47" />
      <trace name="J9_U2_03" from=".J9 > .pin3" to=".U2 > .pin48" />
      <trace name="J9_U2_04" from=".J9 > .pin4" to=".U2 > .pin49" />
      <trace name="J9_U2_05" from=".J9 > .pin5" to=".U2 > .pin50" />
      <trace name="J9_U2_06" from=".J9 > .pin6" to=".U2 > .pin51" />
      <trace name="J9_U2_07" from=".J9 > .pin7" to=".U2 > .pin52" />
      <trace name="J9_U2_08" from=".J9 > .pin8" to=".U2 > .pin53" />
      <trace name="J9_U2_09" from=".J9 > .pin9" to=".U2 > .pin54" />
      <trace name="J9_U2_10" from=".J9 > .pin10" to=".U2 > .pin55" />
      <trace name="J9_U2_11" from=".J9 > .pin11" to=".U2 > .pin56" />
      <trace name="J9_U2_12" from=".J9 > .pin12" to=".U2 > .pin57" />
      <trace name="J9_U2_13" from=".J9 > .pin13" to=".U2 > .pin58" />
      <trace name="J9_U2_14" from=".J9 > .pin14" to=".U2 > .pin59" />
      <trace name="J9_U2_15" from=".J9 > .pin15" to=".U2 > .pin60" />
      <trace name="J9_U2_16" from=".J9 > .pin16" to=".U2 > .pin61" />
      <trace name="J9_U2_17" from=".J9 > .pin19" to=".U2 > .pin62" />
      <trace from=".J10 > .pin18" to="net.V5" />
      <trace from=".J10 > .pin27" to="net.V5" />
      <trace from=".J10 > .pin13" to="net.GND" />
      <trace from=".J10 > .pin14" to="net.GND" />
      <trace from=".J10 > .pin15" to="net.GND" />
      <trace from=".J10 > .pin16" to="net.GND" />
      <trace from=".J10 > .pin17" to="net.GND" />
      <trace from=".J10 > .pin28" to="net.GND" />
      <trace name="J10_U2_01" from=".J10 > .pin19" to=".U2 > .pin63" />
      <trace name="J10_U2_02" from=".J10 > .pin20" to=".U2 > .pin64" />
      <trace name="J10_U2_03" from=".J10 > .pin21" to=".U2 > .pin65" />
      <trace name="J10_U2_04" from=".J10 > .pin22" to=".U2 > .pin66" />
      <trace name="J10_U2_05" from=".J10 > .pin23" to=".U2 > .pin67" />
      <trace name="J10_U2_06" from=".J10 > .pin24" to=".U2 > .pin68" />
      <trace name="J10_U2_07" from=".J10 > .pin25" to=".U2 > .pin69" />
      <trace name="J10_U2_08" from=".J10 > .pin26" to=".U2 > .pin70" />
      <trace from=".J11 > .pin1" to="net.V5" />
      <trace from=".J11 > .pin10" to="net.GND" />
      <trace name="J11_U2_01" from=".J11 > .pin2" to=".U2 > .pin71" />
      <trace name="J11_U2_02" from=".J11 > .pin3" to=".U2 > .pin72" />
      <trace name="J11_U2_03" from=".J11 > .pin4" to=".U2 > .pin73" />
      <trace name="J11_U2_04" from=".J11 > .pin5" to=".U2 > .pin74" />
      <trace name="J11_U2_05" from=".J11 > .pin6" to=".U2 > .pin75" />
      <trace name="J11_U2_06" from=".J11 > .pin7" to=".U2 > .pin76" />
      <trace name="J11_U2_07" from=".J11 > .pin8" to=".U2 > .pin77" />
      <trace name="J11_U2_08" from=".J11 > .pin9" to=".U2 > .pin78" />
      <trace from=".J12 > .pin1" to="net.V5" />
      <trace from=".J12 > .pin8" to="net.GND" />
      <trace name="J12_U3_01" from=".J12 > .pin2" to=".U3 > .pin18" />
      <trace name="J12_U3_02" from=".J12 > .pin3" to=".U3 > .pin19" />
      <trace name="J12_U3_03" from=".J12 > .pin4" to=".U3 > .pin20" />
      <trace name="J12_U3_04" from=".J12 > .pin5" to=".U3 > .pin21" />
      <trace name="J12_U3_05" from=".J12 > .pin6" to=".U3 > .pin22" />
      <trace name="J12_U3_06" from=".J12 > .pin7" to=".U3 > .pin23" />
      <trace from=".J13 > .pin1" to="net.V5" />
      <trace from=".J13 > .pin16" to="net.GND" />
      <trace name="J13_U3_01" from=".J13 > .pin2" to=".U3 > .pin24" />
      <trace name="J13_U3_02" from=".J13 > .pin3" to=".U3 > .pin25" />
      <trace name="J13_U3_03" from=".J13 > .pin4" to=".U3 > .pin26" />
      <trace name="J13_U3_04" from=".J13 > .pin5" to=".U3 > .pin27" />
      <trace name="J13_U3_05" from=".J13 > .pin6" to=".U3 > .pin28" />
      <trace name="J13_U3_06" from=".J13 > .pin7" to=".U3 > .pin29" />
      <trace name="J13_U3_07" from=".J13 > .pin8" to=".U3 > .pin30" />
      <trace name="J13_U3_08" from=".J13 > .pin9" to=".U3 > .pin31" />
      <trace name="J13_U3_09" from=".J13 > .pin10" to=".U3 > .pin32" />
      <trace name="J13_U3_10" from=".J13 > .pin11" to=".U3 > .pin33" />
      <trace name="J13_U3_11" from=".J13 > .pin12" to=".U3 > .pin34" />
      <trace name="J13_U3_12" from=".J13 > .pin13" to=".U3 > .pin35" />
      <trace name="J13_U3_13" from=".J13 > .pin14" to=".U3 > .pin36" />
      <trace name="J13_U3_14" from=".J13 > .pin15" to=".U3 > .pin37" />
      <trace from=".J14 > .pin1" to="net.V5" />
      <trace from=".J14 > .pin3" to="net.GND" />
      <trace from=".J14 > .pin4" to="net.GND" />
      <trace from=".J14 > .pin5" to="net.GND" />
      <trace from=".J14 > .pin2" to=".U3 > .pin2" />
      <trace from=".J15 > .pin1" to="net.V5" />
      <trace from=".J15 > .pin2" to="net.GND" />
      <trace from=".J15 > .pin3" to="net.GND" />
      <trace from=".U1 > .pin9" to="net.SDA" />
      <trace from=".U1 > .pin10" to="net.SCL" />
      <trace from=".U2 > .pin79" to="net.SDA" />
      <trace from=".U2 > .pin80" to="net.SCL" />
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
      <trace from=".U_AUX7 > .pin8" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to="net.V5" />
      <trace from=".U_AUX11 > .pin16" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to="net.V5" />
      <trace from=".U_AUX12 > .pin20" to="net.GND" />
      <trace from=".U_AUX13 > .pin1" to="net.V5" />
      <trace from=".U_AUX13 > .pin21" to="net.GND" />
      <trace from=".U_AUX14 > .pin1" to="net.V5" />
      <trace from=".U_AUX14 > .pin16" to="net.GND" />
      <trace from=".U_AUX15 > .pin1" to="net.V5" />
      <trace from=".U_AUX15 > .pin8" to="net.GND" />
      <trace from=".Q16 > .pin2" to="net.V5" />
      <trace from=".Q16 > .pin3" to="net.GND" />
      <trace from=".Q17 > .pin2" to="net.V5" />
      <trace from=".Q17 > .pin3" to="net.GND" />
      <trace from=".U_AUX18 > .pin1" to="net.V5" />
      <trace from=".U_AUX18 > .pin8" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".U2 > .pin81" />
      <trace from=".Q2 > .pin1" to=".U2 > .pin82" />
      <trace from=".Q3 > .pin1" to=".U2 > .pin83" />
      <trace from=".Q4 > .pin1" to=".U2 > .pin84" />
      <trace from=".U_AUX6 > .pin2" to=".U2 > .pin85" />
      <trace from=".U_AUX6 > .pin3" to=".U2 > .pin86" />
      <trace name="U_AUX7_U2_01" from=".U_AUX7 > .pin2" to=".U2 > .pin87" />
      <trace name="U_AUX7_U2_02" from=".U_AUX7 > .pin3" to=".U2 > .pin88" />
      <trace name="U_AUX7_U2_03" from=".U_AUX7 > .pin4" to=".U2 > .pin89" />
      <trace name="U_AUX7_U2_04" from=".U_AUX7 > .pin5" to=".U2 > .pin90" />
      <trace name="U_AUX7_U2_05" from=".U_AUX7 > .pin6" to=".U2 > .pin91" />
      <trace name="U_AUX7_U2_06" from=".U_AUX7 > .pin7" to=".U2 > .pin92" />
      <trace from=".U_AUX11 > .pin2" to=".U2 > .pin93" />
      <trace from=".U_AUX11 > .pin3" to=".U2 > .pin94" />
      <trace from=".U_AUX11 > .pin4" to=".U2 > .pin95" />
      <trace from=".U_AUX11 > .pin5" to=".U2 > .pin96" />
      <trace from=".U_AUX11 > .pin6" to=".U2 > .pin97" />
      <trace from=".U_AUX11 > .pin7" to=".U2 > .pin98" />
      <trace from=".U_AUX11 > .pin8" to=".U2 > .pin99" />
      <trace from=".U_AUX11 > .pin9" to=".U2 > .pin100" />
      <trace from=".U_AUX11 > .pin10" to=".U2 > .pin101" />
      <trace from=".U_AUX11 > .pin11" to=".U2 > .pin102" />
      <trace from=".U_AUX11 > .pin12" to=".U2 > .pin103" />
      <trace from=".U_AUX11 > .pin13" to=".U2 > .pin104" />
      <trace from=".U_AUX11 > .pin14" to=".U2 > .pin105" />
      <trace from=".U_AUX11 > .pin15" to=".U2 > .pin106" />
      <trace name="U_AUX12_U2_01" from=".U_AUX12 > .pin2" to=".U2 > .pin107" />
      <trace name="U_AUX12_U2_02" from=".U_AUX12 > .pin3" to=".U2 > .pin108" />
      <trace name="U_AUX12_U2_03" from=".U_AUX12 > .pin4" to=".U2 > .pin109" />
      <trace name="U_AUX12_U2_04" from=".U_AUX12 > .pin5" to=".U2 > .pin110" />
      <trace name="U_AUX12_U2_05" from=".U_AUX12 > .pin6" to=".U2 > .pin111" />
      <trace name="U_AUX12_U2_06" from=".U_AUX12 > .pin7" to=".U2 > .pin112" />
      <trace name="U_AUX12_U2_07" from=".U_AUX12 > .pin8" to=".U2 > .pin113" />
      <trace name="U_AUX12_U2_08" from=".U_AUX12 > .pin9" to=".U2 > .pin114" />
      <trace name="U_AUX12_U2_09" from=".U_AUX12 > .pin10" to=".U2 > .pin115" />
      <trace name="U_AUX12_U2_10" from=".U_AUX12 > .pin11" to=".U2 > .pin116" />
      <trace name="U_AUX12_U2_11" from=".U_AUX12 > .pin12" to=".U2 > .pin117" />
      <trace name="U_AUX12_U2_12" from=".U_AUX12 > .pin13" to=".U2 > .pin118" />
      <trace name="U_AUX12_U2_13" from=".U_AUX12 > .pin14" to=".U2 > .pin119" />
      <trace name="U_AUX12_U2_14" from=".U_AUX12 > .pin15" to=".U2 > .pin120" />
      <trace name="U_AUX12_U2_15" from=".U_AUX12 > .pin16" to=".U2 > .pin121" />
      <trace name="U_AUX12_U2_16" from=".U_AUX12 > .pin17" to=".U2 > .pin122" />
      <trace name="U_AUX12_U2_17" from=".U_AUX12 > .pin18" to=".U2 > .pin123" />
      <trace name="U_AUX12_U2_18" from=".U_AUX12 > .pin19" to=".U2 > .pin124" />
      <trace name="U_AUX13_U2_01" from=".U_AUX13 > .pin2" to=".U2 > .pin125" />
      <trace name="U_AUX13_U2_02" from=".U_AUX13 > .pin3" to=".U2 > .pin126" />
      <trace name="U_AUX13_U2_03" from=".U_AUX13 > .pin4" to=".U2 > .pin127" />
      <trace name="U_AUX13_U2_04" from=".U_AUX13 > .pin5" to=".U2 > .pin128" />
      <trace from=".U_AUX13 > .pin6" to=".U3 > .pin3" />
      <trace from=".U_AUX13 > .pin7" to=".U3 > .pin6" />
      <trace from=".U_AUX13 > .pin8" to=".U3 > .pin8" />
      <trace from=".U_AUX13 > .pin9" to=".U3 > .pin11" />
      <trace from=".U_AUX13 > .pin10" to=".U3 > .pin12" />
      <trace from=".U_AUX13 > .pin11" to=".U3 > .pin14" />
      <trace from=".U_AUX13 > .pin12" to=".U3 > .pin38" />
      <trace from=".U_AUX13 > .pin13" to=".U3 > .pin39" />
      <trace from=".U_AUX13 > .pin14" to=".U3 > .pin40" />
      <trace from=".U_AUX13 > .pin15" to=".U3 > .pin41" />
      <trace from=".U_AUX13 > .pin16" to=".U3 > .pin42" />
      <trace from=".U_AUX13 > .pin17" to=".U3 > .pin43" />
      <trace from=".U_AUX13 > .pin18" to=".U3 > .pin44" />
      <trace from=".U_AUX13 > .pin19" to=".U3 > .pin45" />
      <trace from=".U_AUX13 > .pin20" to=".U3 > .pin46" />
      <trace from=".U_AUX14 > .pin2" to=".U3 > .pin47" />
      <trace from=".U_AUX14 > .pin3" to=".U3 > .pin48" />
      <trace from=".U_AUX14 > .pin4" to=".U3 > .pin49" />
      <trace from=".U_AUX14 > .pin5" to=".U3 > .pin50" />
      <trace from=".U_AUX14 > .pin6" to=".U3 > .pin51" />
      <trace from=".U_AUX14 > .pin7" to=".U3 > .pin52" />
      <trace from=".U_AUX14 > .pin8" to=".U3 > .pin53" />
      <trace from=".U_AUX14 > .pin9" to=".U3 > .pin54" />
      <trace from=".U_AUX14 > .pin10" to=".U3 > .pin55" />
      <trace from=".U_AUX14 > .pin11" to=".U3 > .pin56" />
      <trace from=".U_AUX14 > .pin12" to=".U3 > .pin57" />
      <trace from=".U_AUX14 > .pin13" to=".U3 > .pin58" />
      <trace from=".U_AUX14 > .pin14" to=".U3 > .pin59" />
      <trace from=".U_AUX14 > .pin15" to=".U3 > .pin60" />
      <trace name="U_AUX15_U3_01" from=".U_AUX15 > .pin2" to=".U3 > .pin61" />
      <trace name="U_AUX15_U3_02" from=".U_AUX15 > .pin3" to=".U3 > .pin62" />
      <trace name="U_AUX15_U3_03" from=".U_AUX15 > .pin4" to=".U3 > .pin63" />
      <trace name="U_AUX15_U3_04" from=".U_AUX15 > .pin5" to=".U3 > .pin64" />
      <trace from=".U_AUX15 > .pin6" to=".U1 > .pin38" />
      <trace from=".U_AUX15 > .pin7" to=".U2 > .pin55" />
      <trace from=".Q16 > .pin1" to=".U3 > .pin9" />
      <trace from=".Q17 > .pin1" to=".U1 > .pin42" />
      <trace from=".U_AUX18 > .pin2" to=".U3 > .pin53" />
      <trace from=".U_AUX18 > .pin3" to=".U2 > .pin118" />
      <trace from=".U_AUX18 > .pin4" to=".U1 > .pin39" />
      <trace from=".U_AUX18 > .pin5" to=".U3 > .pin56" />
      <trace from=".U_AUX18 > .pin6" to=".U2 > .pin121" />
      <trace from=".U_AUX18 > .pin7" to=".U1 > .pin42" />
      <trace from=".C_BULK5 > .pin1" to="net.V5" />
      <trace from=".C_BULK5 > .pin2" to="net.GND" />
      <trace from=".C_BULK8 > .pin1" to="net.V5" />
      <trace from=".C_BULK8 > .pin2" to="net.GND" />
      <trace from=".C_BULK9 > .pin1" to="net.V5" />
      <trace from=".C_BULK9 > .pin2" to="net.GND" />
      <trace from=".C_BULK10 > .pin1" to="net.V5" />
      <trace from=".C_BULK10 > .pin2" to="net.GND" />
    </board>
  )
}
