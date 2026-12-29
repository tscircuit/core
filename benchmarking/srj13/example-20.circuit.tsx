import { A_920_E52A2021S10100 } from "./parts/A_920_E52A2021S10100"
import { HDMI_001_19PCBTP } from "./parts/HDMI_001_19PCBTP"
import { IRF540NPBF } from "./parts/IRF540NPBF"
import { IRF640NSTRLPBF } from "./parts/IRF640NSTRLPBF"
import { RK09K1110077 } from "./parts/RK09K1110077"
import { SP3232EEN_L_TR } from "./parts/SP3232EEN_L_TR"
import { TYPE_C_16PIN_2MD_073_ } from "./parts/TYPE_C_16PIN_2MD_073_"
import { pinLabels } from "./pinLabels"

export default function Example20() {
  return (
    <board
      width={106}
      height={86}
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
        connections={["J2_U1_01", "J2_U1_02", "J2_U1_03", "J2_U1_04"]}
      />
      <bus
        name="J2_U2"
        routingPhaseIndex={0}
        connections={["J2_U2_01", "J2_U2_02", "J2_U2_03", "J2_U2_04"]}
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
          "J5_U2_07",
          "J5_U2_08",
          "J5_U2_09",
          "J5_U2_10",
          "J5_U2_11",
          "J5_U2_12",
          "J5_U2_13",
          "J5_U2_14",
          "J5_U2_15",
          "J5_U2_16",
          "J5_U2_17",
        ]}
      />
      <bus
        name="J6_U2"
        routingPhaseIndex={0}
        connections={["J6_U2_01", "J6_U2_02", "J6_U2_03"]}
      />
      <bus
        name="J6_U3"
        routingPhaseIndex={0}
        connections={["J6_U3_01", "J6_U3_02", "J6_U3_03"]}
      />
      <bus
        name="J8_U1"
        routingPhaseIndex={0}
        connections={[
          "J8_U1_01",
          "J8_U1_02",
          "J8_U1_03",
          "J8_U1_04",
          "J8_U1_05",
          "J8_U1_06",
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
        ]}
      />
      <bus
        name="J10_U3"
        routingPhaseIndex={0}
        connections={["J10_U3_01", "J10_U3_02", "J10_U3_03"]}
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
        name="U_AUX9_U2"
        routingPhaseIndex={0}
        connections={[
          "U_AUX9_U2_01",
          "U_AUX9_U2_02",
          "U_AUX9_U2_03",
          "U_AUX9_U2_04",
          "U_AUX9_U2_05",
          "U_AUX9_U2_06",
          "U_AUX9_U2_07",
          "U_AUX9_U2_08",
          "U_AUX9_U2_09",
        ]}
      />
      <bus
        name="U_AUX9_U1"
        routingPhaseIndex={0}
        connections={[
          "U_AUX9_U1_01",
          "U_AUX9_U1_02",
          "U_AUX9_U1_03",
          "U_AUX9_U1_04",
          "U_AUX9_U1_05",
          "U_AUX9_U1_06",
          "U_AUX9_U1_07",
          "U_AUX9_U1_08",
          "U_AUX9_U1_09",
          "U_AUX9_U1_10",
        ]}
      />
      <bus
        name="U_AUX11_U1"
        routingPhaseIndex={0}
        connections={[
          "U_AUX11_U1_01",
          "U_AUX11_U1_02",
          "U_AUX11_U1_03",
          "U_AUX11_U1_04",
          "U_AUX11_U1_05",
          "U_AUX11_U1_06",
          "U_AUX11_U1_07",
          "U_AUX11_U1_08",
          "U_AUX11_U1_09",
          "U_AUX11_U1_10",
          "U_AUX11_U1_11",
          "U_AUX11_U1_12",
          "U_AUX11_U1_13",
          "U_AUX11_U1_14",
          "U_AUX11_U1_15",
          "U_AUX11_U1_16",
          "U_AUX11_U1_17",
          "U_AUX11_U1_18",
          "U_AUX11_U1_19",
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

      <HDMI_001_19PCBTP
        name="J1"
        pcbX={-45.55}
        pcbY={-23.05}
        pcbRotation={270}
        allowOffBoard
      />
      <capacitor
        name="CJ1_1"
        pcbX={-36.265}
        pcbY={-24.85}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="RJ1_2"
        pcbX={-36.265}
        pcbY={-22.55}
        pcbRotation={270}
        footprint="0603"
        resistance="22R"
      />
      <chip
        name="J2"
        pcbX={-49.37}
        pcbY={3.3}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow10_rows1_p2.56mm"
        pinLabels={pinLabels(10)}
      />
      <chip
        name="J3"
        pcbX={-49.4}
        pcbY={26.35}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow3_p2.5mm"
        pinLabels={pinLabels(3)}
      />
      <TYPE_C_16PIN_2MD_073_
        name="J4"
        pcbX={47.65}
        pcbY={-18.67}
        pcbRotation={90}
        allowOffBoard
      />
      <capacitor
        name="CJ4_1"
        pcbX={42.042}
        pcbY={-21.38}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="RJ4_2"
        pcbX={41.49}
        pcbY={-19.562}
        pcbRotation={270}
        footprint="0201"
        resistance="22R"
      />
      <HDMI_001_19PCBTP
        name="J5"
        pcbX={45.55}
        pcbY={-1.17}
        pcbRotation={90}
        allowOffBoard
      />
      <chip
        name="J6"
        pcbX={48.09}
        pcbY={17.5}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow8_rows2_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <SP3232EEN_L_TR
        name="J7"
        pcbX={-32.1}
        pcbY={38.1}
        pcbRotation={180}
        allowOffBoard
      />
      <chip
        name="J8"
        pcbX={-11.16}
        pcbY={39.37}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="J9"
        pcbX={20.94}
        pcbY={39.37}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow12_rows1_p2.56mm"
        pinLabels={pinLabels(12)}
      />
      <A_920_E52A2021S10100
        name="J10"
        pcbX={-21.17}
        pcbY={-38.45}
        allowOffBoard
      />
      <chip
        name="J11"
        pcbX={-9.47}
        pcbY={-38.65}
        allowOffBoard
        footprint="pinrow4_rows2_p2mm"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CJ11_1"
        pcbX={-13.205}
        pcbY={-34.325}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <RK09K1110077
        name="J12"
        pcbX={3.33}
        pcbY={-40.2}
        pcbRotation={270}
        allowOffBoard
      />
      <chip
        name="J13"
        pcbX={19.25}
        pcbY={-38.09}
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
        name="R16"
        pcbX={-21.394}
        pcbY={17.343}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R112"
        pcbX={-13.525}
        pcbY={-5.343}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C113"
        pcbX={-27.655}
        pcbY={12.975}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R114"
        pcbX={-15.69}
        pcbY={17.435}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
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
        pcbX={18.025}
        pcbY={-3.545}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R24"
        pcbX={22.525}
        pcbY={-4.143}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R28"
        pcbX={20.965}
        pcbY={-5.503}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C29"
        pcbX={6.215}
        pcbY={3.975}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R210"
        pcbX={19.427}
        pcbY={15.693}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R212"
        pcbX={18.615}
        pcbY={-5.804}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C213"
        pcbX={6.215}
        pcbY={8.475}
        footprint="0201"
        capacitance="100nF"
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
        pcbX={7.45}
        pcbY={-21}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C33"
        pcbX={-6.785}
        pcbY={-20.419}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C39"
        pcbX={7.005}
        pcbY={-14.025}
        footprint="0402"
        capacitance="100nF"
      />
      <capacitor
        name="C313"
        pcbX={6.785}
        pcbY={-9.525}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C315"
        pcbX={-6.785}
        pcbY={-9.525}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C317"
        pcbX={4.095}
        pcbY={-3.605}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R318"
        pcbX={9.56}
        pcbY={-15.905}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C319"
        pcbX={-8.02}
        pcbY={-6.625}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R320"
        pcbX={6.405}
        pcbY={-6.265}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C11"
        pcbX={-4.47}
        pcbY={6}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R12"
        pcbX={-17.15}
        pcbY={-5.775}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C13"
        pcbX={-12.55}
        pcbY={16.95}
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
        name="C21"
        pcbX={14.85}
        pcbY={15.575}
        footprint="0603"
        capacitance="100nF"
      />
      <chip
        name="Q1"
        pcbX={0.766}
        pcbY={18.808}
        pcbRotation={90}
        footprint="to220"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA1_1"
        pcbX={-6.244}
        pcbY={23.967}
        pcbRotation={270}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA1_2"
        pcbX={-4.749}
        pcbY={25.488}
        pcbRotation={90}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="Q2"
        pcbX={24.619}
        pcbY={-16.748}
        pcbRotation={180}
        footprint="sot223"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA2_1"
        pcbX={27.649}
        pcbY={-9.948}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <IRF540NPBF name="Q3" pcbX={-30.993} pcbY={2.796} pcbRotation={270} />
      <resistor
        name="RA3_1"
        pcbX={-38.113}
        pcbY={7.316}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <IRF640NSTRLPBF name="Q4" pcbX={16.883} pcbY={23.123} />
      <capacitor
        name="CA4_1"
        pcbX={14.453}
        pcbY={29.713}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="RA4_2"
        pcbX={10.468}
        pcbY={30.511}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="C_BULK5"
        pcbX={-19.13}
        pcbY={-20.707}
        pcbRotation={90}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX6"
        pcbX={-34.889}
        pcbY={19.073}
        pcbRotation={180}
        footprint="pushbutton_6x6"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA6_1"
        pcbX={-32.314}
        pcbY={11.823}
        pcbRotation={180}
        footprint="0201"
        capacitance="1uF"
      />
      <capacitor
        name="C_BULK7"
        pcbX={33.249}
        pcbY={23.292}
        pcbRotation={270}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX8"
        pcbX={40.854}
        pcbY={-37.202}
        footprint="tssop16_w4_p0.65mm"
        pinLabels={pinLabels(16)}
      />
      <capacitor
        name="CA8_1"
        pcbX={34.595}
        pcbY={-33.314}
        pcbRotation={180}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX9"
        pcbX={44.902}
        pcbY={34.871}
        pcbRotation={90}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <resistor
        name="RA9_1"
        pcbX={49.261}
        pcbY={39.586}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="Q10"
        pcbX={-26.613}
        pcbY={-8.959}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA10_1"
        pcbX={-29.973}
        pcbY={-13.059}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX11"
        pcbX={-22.99}
        pcbY={26.794}
        pcbRotation={270}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <resistor
        name="RA11_1"
        pcbX={-27.206}
        pcbY={23.341}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="Q12"
        pcbX={-11.211}
        pcbY={22.794}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA12_1"
        pcbX={-14.421}
        pcbY={21.262}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX13"
        pcbX={29.17}
        pcbY={2.624}
        pcbRotation={90}
        footprint="tssop16_w4_p0.65mm"
        pinLabels={pinLabels(16)}
      />
      <resistor
        name="RA13_1"
        pcbX={28.363}
        pcbY={8.099}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX14"
        pcbX={-31.322}
        pcbY={-20.945}
        pcbRotation={180}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <capacitor
        name="CA14_1"
        pcbX={-28.52}
        pcbY={-15.34}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="Q15"
        pcbX={36.774}
        pcbY={-20.641}
        pcbRotation={270}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA15_1"
        pcbX={33.458}
        pcbY={-17.111}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="CA15_2"
        pcbX={37.796}
        pcbY={-23.691}
        pcbRotation={180}
        footprint="0201"
        capacitance="1uF"
      />

      <trace from=".J1 > .pin1" to=".CJ1_1 > .pin1" />
      <trace from=".CJ1_1 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin2" to=".RJ1_2 > .pin1" />
      <trace from=".RJ1_2 > .pin2" to="net.GND" />
      <trace from=".J4 > .pin13" to=".CJ4_1 > .pin1" />
      <trace from=".CJ4_1 > .pin2" to="net.GND" />
      <trace from=".J4 > .pin14" to=".RJ4_2 > .pin1" />
      <trace from=".RJ4_2 > .pin2" to="net.GND" />
      <trace from=".J11 > .pin1" to=".CJ11_1 > .pin1" />
      <trace from=".CJ11_1 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin6" to=".R16 > .pin1" />
      <trace from=".R16 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin12" to=".R112 > .pin1" />
      <trace from=".R112 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin13" to=".C113 > .pin1" />
      <trace from=".C113 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin14" to=".R114 > .pin1" />
      <trace from=".R114 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin3" to=".C23 > .pin1" />
      <trace from=".C23 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin4" to=".R24 > .pin1" />
      <trace from=".R24 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin8" to=".R28 > .pin1" />
      <trace from=".R28 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin9" to=".C29 > .pin1" />
      <trace from=".C29 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin10" to=".R210 > .pin1" />
      <trace from=".R210 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin12" to=".R212 > .pin1" />
      <trace from=".R212 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin13" to=".C213 > .pin1" />
      <trace from=".C213 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin1" to=".C31 > .pin1" />
      <trace from=".C31 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin3" to=".C33 > .pin1" />
      <trace from=".C33 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin9" to=".C39 > .pin1" />
      <trace from=".C39 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin13" to=".C313 > .pin1" />
      <trace from=".C313 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin15" to=".C315 > .pin1" />
      <trace from=".C315 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin17" to=".C317 > .pin1" />
      <trace from=".C317 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin18" to=".R318 > .pin1" />
      <trace from=".R318 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin19" to=".C319 > .pin1" />
      <trace from=".C319 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin20" to=".R320 > .pin1" />
      <trace from=".R320 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin1" to=".C21 > .pin1" />
      <trace from=".C21 > .pin2" to="net.GND" />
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
      <trace from=".U_AUX8 > .pin1" to=".CA8_1 > .pin1" />
      <trace from=".CA8_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX9 > .pin1" to=".RA9_1 > .pin1" />
      <trace from=".RA9_1 > .pin2" to="net.GND" />
      <trace from=".Q10 > .pin1" to=".CA10_1 > .pin1" />
      <trace from=".CA10_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to=".RA11_1 > .pin1" />
      <trace from=".RA11_1 > .pin2" to="net.GND" />
      <trace from=".Q12 > .pin1" to=".CA12_1 > .pin1" />
      <trace from=".CA12_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX13 > .pin1" to=".RA13_1 > .pin1" />
      <trace from=".RA13_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX14 > .pin1" to=".CA14_1 > .pin1" />
      <trace from=".CA14_1 > .pin2" to="net.GND" />
      <trace from=".Q15 > .pin1" to=".RA15_1 > .pin1" />
      <trace from=".RA15_1 > .pin2" to="net.GND" />
      <trace from=".Q15 > .pin2" to=".CA15_2 > .pin1" />
      <trace from=".CA15_2 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin18" to="net.V5" />
      <trace from=".J1 > .pin17" to="net.GND" />
      <trace from=".J1 > .pin20" to="net.GND" />
      <trace from=".J1 > .pin21" to="net.GND" />
      <trace from=".J1 > .pin22" to="net.GND" />
      <trace from=".J1 > .pin23" to="net.GND" />
      <trace name="J1_U1_01" from=".J1 > .pin1" to=".U1 > .pin15" />
      <trace name="J1_U1_02" from=".J1 > .pin2" to=".U1 > .pin16" />
      <trace name="J1_U1_03" from=".J1 > .pin3" to=".U1 > .pin17" />
      <trace name="J1_U1_04" from=".J1 > .pin4" to=".U1 > .pin18" />
      <trace name="J1_U1_05" from=".J1 > .pin5" to=".U1 > .pin19" />
      <trace name="J1_U1_06" from=".J1 > .pin6" to=".U1 > .pin20" />
      <trace name="J1_U1_07" from=".J1 > .pin7" to=".U1 > .pin21" />
      <trace name="J1_U1_08" from=".J1 > .pin8" to=".U1 > .pin22" />
      <trace name="J1_U1_09" from=".J1 > .pin9" to=".U1 > .pin23" />
      <trace name="J1_U1_10" from=".J1 > .pin10" to=".U1 > .pin24" />
      <trace name="J1_U1_11" from=".J1 > .pin11" to=".U1 > .pin25" />
      <trace name="J1_U1_12" from=".J1 > .pin12" to=".U1 > .pin26" />
      <trace name="J1_U1_13" from=".J1 > .pin13" to=".U1 > .pin27" />
      <trace name="J1_U1_14" from=".J1 > .pin14" to=".U1 > .pin28" />
      <trace name="J1_U1_15" from=".J1 > .pin15" to=".U1 > .pin29" />
      <trace name="J1_U1_16" from=".J1 > .pin16" to=".U1 > .pin30" />
      <trace name="J1_U1_17" from=".J1 > .pin19" to=".U1 > .pin31" />
      <trace from=".J2 > .pin1" to="net.V5" />
      <trace from=".J2 > .pin10" to="net.GND" />
      <trace name="J2_U1_01" from=".J2 > .pin2" to=".U1 > .pin7" />
      <trace name="J2_U1_02" from=".J2 > .pin3" to=".U1 > .pin8" />
      <trace name="J2_U1_03" from=".J2 > .pin4" to=".U1 > .pin9" />
      <trace name="J2_U1_04" from=".J2 > .pin5" to=".U1 > .pin10" />
      <trace name="J2_U2_01" from=".J2 > .pin6" to=".U2 > .pin14" />
      <trace name="J2_U2_02" from=".J2 > .pin7" to=".U2 > .pin15" />
      <trace name="J2_U2_03" from=".J2 > .pin8" to=".U2 > .pin16" />
      <trace name="J2_U2_04" from=".J2 > .pin9" to=".U2 > .pin17" />
      <trace from=".J3 > .pin1" to="net.V5" />
      <trace from=".J3 > .pin2" to="net.GND" />
      <trace from=".J3 > .pin3" to="net.GND" />
      <trace from=".J4 > .pin18" to="net.V5" />
      <trace from=".J4 > .pin27" to="net.V5" />
      <trace from=".J4 > .pin13" to="net.GND" />
      <trace from=".J4 > .pin14" to="net.GND" />
      <trace from=".J4 > .pin15" to="net.GND" />
      <trace from=".J4 > .pin16" to="net.GND" />
      <trace from=".J4 > .pin17" to="net.GND" />
      <trace from=".J4 > .pin28" to="net.GND" />
      <trace name="J4_U2_01" from=".J4 > .pin19" to=".U2 > .pin18" />
      <trace name="J4_U2_02" from=".J4 > .pin20" to=".U2 > .pin19" />
      <trace name="J4_U2_03" from=".J4 > .pin21" to=".U2 > .pin20" />
      <trace name="J4_U2_04" from=".J4 > .pin22" to=".U2 > .pin21" />
      <trace name="J4_U2_05" from=".J4 > .pin23" to=".U2 > .pin22" />
      <trace name="J4_U2_06" from=".J4 > .pin24" to=".U2 > .pin23" />
      <trace name="J4_U2_07" from=".J4 > .pin25" to=".U2 > .pin24" />
      <trace name="J4_U2_08" from=".J4 > .pin26" to=".U2 > .pin25" />
      <trace from=".J5 > .pin18" to="net.V5" />
      <trace from=".J5 > .pin17" to="net.GND" />
      <trace from=".J5 > .pin20" to="net.GND" />
      <trace from=".J5 > .pin21" to="net.GND" />
      <trace from=".J5 > .pin22" to="net.GND" />
      <trace from=".J5 > .pin23" to="net.GND" />
      <trace name="J5_U2_01" from=".J5 > .pin1" to=".U2 > .pin26" />
      <trace name="J5_U2_02" from=".J5 > .pin2" to=".U2 > .pin27" />
      <trace name="J5_U2_03" from=".J5 > .pin3" to=".U2 > .pin28" />
      <trace name="J5_U2_04" from=".J5 > .pin4" to=".U2 > .pin29" />
      <trace name="J5_U2_05" from=".J5 > .pin5" to=".U2 > .pin30" />
      <trace name="J5_U2_06" from=".J5 > .pin6" to=".U2 > .pin31" />
      <trace name="J5_U2_07" from=".J5 > .pin7" to=".U2 > .pin32" />
      <trace name="J5_U2_08" from=".J5 > .pin8" to=".U2 > .pin33" />
      <trace name="J5_U2_09" from=".J5 > .pin9" to=".U2 > .pin34" />
      <trace name="J5_U2_10" from=".J5 > .pin10" to=".U2 > .pin35" />
      <trace name="J5_U2_11" from=".J5 > .pin11" to=".U2 > .pin36" />
      <trace name="J5_U2_12" from=".J5 > .pin12" to=".U2 > .pin37" />
      <trace name="J5_U2_13" from=".J5 > .pin13" to=".U2 > .pin38" />
      <trace name="J5_U2_14" from=".J5 > .pin14" to=".U2 > .pin39" />
      <trace name="J5_U2_15" from=".J5 > .pin15" to=".U2 > .pin40" />
      <trace name="J5_U2_16" from=".J5 > .pin16" to=".U2 > .pin41" />
      <trace name="J5_U2_17" from=".J5 > .pin19" to=".U2 > .pin42" />
      <trace from=".J6 > .pin1" to="net.V5" />
      <trace from=".J6 > .pin8" to="net.GND" />
      <trace name="J6_U2_01" from=".J6 > .pin2" to=".U2 > .pin5" />
      <trace name="J6_U2_02" from=".J6 > .pin3" to=".U2 > .pin6" />
      <trace name="J6_U2_03" from=".J6 > .pin4" to=".U2 > .pin7" />
      <trace name="J6_U3_01" from=".J6 > .pin5" to=".U3 > .pin4" />
      <trace name="J6_U3_02" from=".J6 > .pin6" to=".U3 > .pin5" />
      <trace name="J6_U3_03" from=".J6 > .pin7" to=".U3 > .pin6" />
      <trace from=".J7 > .pin16" to="net.V5" />
      <trace from=".J7 > .pin15" to="net.GND" />
      <trace from=".J7 > .pin1" to=".U1 > .pin32" />
      <trace from=".J7 > .pin2" to=".U1 > .pin33" />
      <trace from=".J7 > .pin3" to=".U1 > .pin34" />
      <trace from=".J7 > .pin4" to=".U1 > .pin35" />
      <trace from=".J7 > .pin5" to=".U1 > .pin36" />
      <trace from=".J7 > .pin6" to=".U1 > .pin37" />
      <trace from=".J7 > .pin7" to=".U1 > .pin38" />
      <trace from=".J7 > .pin8" to=".U1 > .pin39" />
      <trace from=".J7 > .pin9" to=".U1 > .pin40" />
      <trace from=".J7 > .pin10" to=".U1 > .pin41" />
      <trace from=".J7 > .pin11" to=".U1 > .pin42" />
      <trace from=".J7 > .pin12" to=".U1 > .pin43" />
      <trace from=".J7 > .pin13" to=".U1 > .pin44" />
      <trace from=".J7 > .pin14" to=".U1 > .pin45" />
      <trace from=".J8 > .pin1" to="net.V5" />
      <trace from=".J8 > .pin8" to="net.GND" />
      <trace name="J8_U1_01" from=".J8 > .pin2" to=".U1 > .pin46" />
      <trace name="J8_U1_02" from=".J8 > .pin3" to=".U1 > .pin47" />
      <trace name="J8_U1_03" from=".J8 > .pin4" to=".U1 > .pin48" />
      <trace name="J8_U1_04" from=".J8 > .pin5" to=".U1 > .pin49" />
      <trace name="J8_U1_05" from=".J8 > .pin6" to=".U1 > .pin50" />
      <trace name="J8_U1_06" from=".J8 > .pin7" to=".U1 > .pin51" />
      <trace from=".J9 > .pin1" to="net.V5" />
      <trace from=".J9 > .pin12" to="net.GND" />
      <trace name="J9_U2_01" from=".J9 > .pin2" to=".U2 > .pin43" />
      <trace name="J9_U2_02" from=".J9 > .pin3" to=".U2 > .pin44" />
      <trace name="J9_U2_03" from=".J9 > .pin4" to=".U2 > .pin45" />
      <trace name="J9_U2_04" from=".J9 > .pin5" to=".U2 > .pin46" />
      <trace name="J9_U2_05" from=".J9 > .pin6" to=".U2 > .pin47" />
      <trace name="J9_U2_06" from=".J9 > .pin7" to=".U2 > .pin48" />
      <trace name="J9_U2_07" from=".J9 > .pin8" to=".U2 > .pin49" />
      <trace name="J9_U2_08" from=".J9 > .pin9" to=".U2 > .pin50" />
      <trace name="J9_U2_09" from=".J9 > .pin10" to=".U2 > .pin51" />
      <trace name="J9_U2_10" from=".J9 > .pin11" to=".U2 > .pin52" />
      <trace from=".J10 > .pin1" to="net.V5" />
      <trace from=".J10 > .pin5" to="net.GND" />
      <trace from=".J10 > .pin6" to="net.GND" />
      <trace from=".J10 > .pin7" to="net.GND" />
      <trace from=".J10 > .pin8" to="net.GND" />
      <trace from=".J10 > .pin9" to="net.GND" />
      <trace name="J10_U3_01" from=".J10 > .pin2" to=".U3 > .pin10" />
      <trace name="J10_U3_02" from=".J10 > .pin3" to=".U3 > .pin11" />
      <trace name="J10_U3_03" from=".J10 > .pin4" to=".U3 > .pin12" />
      <trace from=".J11 > .pin1" to="net.V5" />
      <trace from=".J11 > .pin4" to="net.GND" />
      <trace from=".J11 > .pin2" to=".U3 > .pin7" />
      <trace from=".J11 > .pin3" to=".U3 > .pin8" />
      <trace from=".J12 > .pin1" to="net.V5" />
      <trace from=".J12 > .pin3" to="net.GND" />
      <trace from=".J12 > .pin4" to="net.GND" />
      <trace from=".J12 > .pin5" to="net.GND" />
      <trace from=".J12 > .pin2" to=".U3 > .pin2" />
      <trace from=".J13 > .pin1" to="net.V5" />
      <trace from=".J13 > .pin8" to="net.GND" />
      <trace name="J13_U3_01" from=".J13 > .pin2" to=".U3 > .pin21" />
      <trace name="J13_U3_02" from=".J13 > .pin3" to=".U3 > .pin22" />
      <trace name="J13_U3_03" from=".J13 > .pin4" to=".U3 > .pin23" />
      <trace name="J13_U3_04" from=".J13 > .pin5" to=".U3 > .pin24" />
      <trace name="J13_U3_05" from=".J13 > .pin6" to=".U3 > .pin25" />
      <trace name="J13_U3_06" from=".J13 > .pin7" to=".U3 > .pin26" />
      <trace from=".U1 > .pin52" to="net.SDA" />
      <trace from=".U1 > .pin53" to="net.SCL" />
      <trace from=".U2 > .pin53" to="net.SDA" />
      <trace from=".U2 > .pin54" to="net.SCL" />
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
      <trace from=".U_AUX8 > .pin1" to="net.V5" />
      <trace from=".U_AUX8 > .pin16" to="net.GND" />
      <trace from=".U_AUX9 > .pin1" to="net.V5" />
      <trace from=".U_AUX9 > .pin21" to="net.GND" />
      <trace from=".Q10 > .pin2" to="net.V5" />
      <trace from=".Q10 > .pin3" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to="net.V5" />
      <trace from=".U_AUX11 > .pin21" to="net.GND" />
      <trace from=".Q12 > .pin2" to="net.V5" />
      <trace from=".Q12 > .pin3" to="net.GND" />
      <trace from=".U_AUX13 > .pin1" to="net.V5" />
      <trace from=".U_AUX13 > .pin16" to="net.GND" />
      <trace from=".U_AUX14 > .pin1" to="net.V5" />
      <trace from=".U_AUX14 > .pin21" to="net.GND" />
      <trace from=".Q15 > .pin2" to="net.V5" />
      <trace from=".Q15 > .pin3" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".U2 > .pin2" />
      <trace from=".Q2 > .pin1" to=".U2 > .pin11" />
      <trace from=".Q3 > .pin1" to=".U1 > .pin5" />
      <trace from=".Q4 > .pin1" to=".U2 > .pin55" />
      <trace from=".U_AUX6 > .pin2" to=".U1 > .pin11" />
      <trace from=".U_AUX6 > .pin3" to=".U1 > .pin54" />
      <trace from=".U_AUX8 > .pin2" to=".U3 > .pin14" />
      <trace from=".U_AUX8 > .pin3" to=".U3 > .pin16" />
      <trace from=".U_AUX8 > .pin4" to=".U3 > .pin27" />
      <trace from=".U_AUX8 > .pin5" to=".U3 > .pin28" />
      <trace from=".U_AUX8 > .pin6" to=".U3 > .pin29" />
      <trace from=".U_AUX8 > .pin7" to=".U3 > .pin30" />
      <trace from=".U_AUX8 > .pin8" to=".U3 > .pin31" />
      <trace from=".U_AUX8 > .pin9" to=".U3 > .pin32" />
      <trace from=".U_AUX8 > .pin10" to=".U3 > .pin33" />
      <trace from=".U_AUX8 > .pin11" to=".U3 > .pin34" />
      <trace from=".U_AUX8 > .pin12" to=".U3 > .pin35" />
      <trace from=".U_AUX8 > .pin13" to=".U3 > .pin36" />
      <trace from=".U_AUX8 > .pin14" to=".U3 > .pin37" />
      <trace from=".U_AUX8 > .pin15" to=".U3 > .pin38" />
      <trace name="U_AUX9_U2_01" from=".U_AUX9 > .pin2" to=".U2 > .pin56" />
      <trace name="U_AUX9_U2_02" from=".U_AUX9 > .pin3" to=".U2 > .pin57" />
      <trace name="U_AUX9_U2_03" from=".U_AUX9 > .pin4" to=".U2 > .pin58" />
      <trace name="U_AUX9_U2_04" from=".U_AUX9 > .pin5" to=".U2 > .pin59" />
      <trace name="U_AUX9_U2_05" from=".U_AUX9 > .pin6" to=".U2 > .pin60" />
      <trace name="U_AUX9_U2_06" from=".U_AUX9 > .pin7" to=".U2 > .pin61" />
      <trace name="U_AUX9_U2_07" from=".U_AUX9 > .pin8" to=".U2 > .pin62" />
      <trace name="U_AUX9_U2_08" from=".U_AUX9 > .pin9" to=".U2 > .pin63" />
      <trace name="U_AUX9_U2_09" from=".U_AUX9 > .pin10" to=".U2 > .pin64" />
      <trace name="U_AUX9_U1_01" from=".U_AUX9 > .pin11" to=".U1 > .pin55" />
      <trace name="U_AUX9_U1_02" from=".U_AUX9 > .pin12" to=".U1 > .pin56" />
      <trace name="U_AUX9_U1_03" from=".U_AUX9 > .pin13" to=".U1 > .pin57" />
      <trace name="U_AUX9_U1_04" from=".U_AUX9 > .pin14" to=".U1 > .pin58" />
      <trace name="U_AUX9_U1_05" from=".U_AUX9 > .pin15" to=".U1 > .pin59" />
      <trace name="U_AUX9_U1_06" from=".U_AUX9 > .pin16" to=".U1 > .pin60" />
      <trace name="U_AUX9_U1_07" from=".U_AUX9 > .pin17" to=".U1 > .pin61" />
      <trace name="U_AUX9_U1_08" from=".U_AUX9 > .pin18" to=".U1 > .pin62" />
      <trace name="U_AUX9_U1_09" from=".U_AUX9 > .pin19" to=".U1 > .pin63" />
      <trace name="U_AUX9_U1_10" from=".U_AUX9 > .pin20" to=".U1 > .pin64" />
      <trace from=".Q10 > .pin1" to=".U1 > .pin65" />
      <trace name="U_AUX11_U1_01" from=".U_AUX11 > .pin2" to=".U1 > .pin66" />
      <trace name="U_AUX11_U1_02" from=".U_AUX11 > .pin3" to=".U1 > .pin67" />
      <trace name="U_AUX11_U1_03" from=".U_AUX11 > .pin4" to=".U1 > .pin68" />
      <trace name="U_AUX11_U1_04" from=".U_AUX11 > .pin5" to=".U1 > .pin69" />
      <trace name="U_AUX11_U1_05" from=".U_AUX11 > .pin6" to=".U1 > .pin70" />
      <trace name="U_AUX11_U1_06" from=".U_AUX11 > .pin7" to=".U1 > .pin71" />
      <trace name="U_AUX11_U1_07" from=".U_AUX11 > .pin8" to=".U1 > .pin72" />
      <trace name="U_AUX11_U1_08" from=".U_AUX11 > .pin9" to=".U1 > .pin73" />
      <trace name="U_AUX11_U1_09" from=".U_AUX11 > .pin10" to=".U1 > .pin74" />
      <trace name="U_AUX11_U1_10" from=".U_AUX11 > .pin11" to=".U1 > .pin75" />
      <trace name="U_AUX11_U1_11" from=".U_AUX11 > .pin12" to=".U1 > .pin76" />
      <trace name="U_AUX11_U1_12" from=".U_AUX11 > .pin13" to=".U1 > .pin77" />
      <trace name="U_AUX11_U1_13" from=".U_AUX11 > .pin14" to=".U1 > .pin78" />
      <trace name="U_AUX11_U1_14" from=".U_AUX11 > .pin15" to=".U1 > .pin79" />
      <trace name="U_AUX11_U1_15" from=".U_AUX11 > .pin16" to=".U1 > .pin80" />
      <trace name="U_AUX11_U1_16" from=".U_AUX11 > .pin17" to=".U1 > .pin81" />
      <trace name="U_AUX11_U1_17" from=".U_AUX11 > .pin18" to=".U1 > .pin82" />
      <trace name="U_AUX11_U1_18" from=".U_AUX11 > .pin19" to=".U1 > .pin83" />
      <trace name="U_AUX11_U1_19" from=".U_AUX11 > .pin20" to=".U1 > .pin84" />
      <trace from=".Q12 > .pin1" to=".U1 > .pin85" />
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
      <trace name="U_AUX14_U1_01" from=".U_AUX14 > .pin2" to=".U1 > .pin100" />
      <trace name="U_AUX14_U1_02" from=".U_AUX14 > .pin3" to=".U1 > .pin101" />
      <trace name="U_AUX14_U1_03" from=".U_AUX14 > .pin4" to=".U1 > .pin102" />
      <trace name="U_AUX14_U1_04" from=".U_AUX14 > .pin5" to=".U1 > .pin103" />
      <trace name="U_AUX14_U1_05" from=".U_AUX14 > .pin6" to=".U1 > .pin104" />
      <trace name="U_AUX14_U1_06" from=".U_AUX14 > .pin7" to=".U1 > .pin105" />
      <trace name="U_AUX14_U1_07" from=".U_AUX14 > .pin8" to=".U1 > .pin106" />
      <trace name="U_AUX14_U1_08" from=".U_AUX14 > .pin9" to=".U1 > .pin107" />
      <trace name="U_AUX14_U1_09" from=".U_AUX14 > .pin10" to=".U1 > .pin108" />
      <trace name="U_AUX14_U1_10" from=".U_AUX14 > .pin11" to=".U1 > .pin109" />
      <trace name="U_AUX14_U1_11" from=".U_AUX14 > .pin12" to=".U1 > .pin110" />
      <trace name="U_AUX14_U1_12" from=".U_AUX14 > .pin13" to=".U1 > .pin111" />
      <trace name="U_AUX14_U1_13" from=".U_AUX14 > .pin14" to=".U1 > .pin112" />
      <trace name="U_AUX14_U1_14" from=".U_AUX14 > .pin15" to=".U1 > .pin113" />
      <trace name="U_AUX14_U1_15" from=".U_AUX14 > .pin16" to=".U1 > .pin114" />
      <trace name="U_AUX14_U1_16" from=".U_AUX14 > .pin17" to=".U1 > .pin115" />
      <trace name="U_AUX14_U1_17" from=".U_AUX14 > .pin18" to=".U1 > .pin116" />
      <trace name="U_AUX14_U1_18" from=".U_AUX14 > .pin19" to=".U1 > .pin117" />
      <trace name="U_AUX14_U1_19" from=".U_AUX14 > .pin20" to=".U1 > .pin118" />
      <trace from=".Q15 > .pin1" to=".U1 > .pin119" />
      <trace from=".C_BULK5 > .pin1" to="net.V5" />
      <trace from=".C_BULK5 > .pin2" to="net.GND" />
      <trace from=".C_BULK7 > .pin1" to="net.V5" />
      <trace from=".C_BULK7 > .pin2" to="net.GND" />
    </board>
  )
}
