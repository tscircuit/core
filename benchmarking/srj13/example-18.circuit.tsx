import { A_920_E52A2021S10100 } from "./parts/A_920_E52A2021S10100"
import { HDMI_001_19PCBTP } from "./parts/HDMI_001_19PCBTP"
import { IRF540NPBF } from "./parts/IRF540NPBF"
import { IRF640NSTRLPBF } from "./parts/IRF640NSTRLPBF"
import { RK09K1110077 } from "./parts/RK09K1110077"
import { SP3232EEN_L_TR } from "./parts/SP3232EEN_L_TR"
import { TYPE_C_16PIN_2MD_073_ } from "./parts/TYPE_C_16PIN_2MD_073_"
import { pinLabels } from "./pinLabels"

export default function Example18() {
  return (
    <board
      width={104}
      height={84}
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
        ]}
      />
      <bus
        name="J8_U2"
        routingPhaseIndex={0}
        connections={[
          "J8_U2_01",
          "J8_U2_02",
          "J8_U2_03",
          "J8_U2_04",
          "J8_U2_05",
        ]}
      />
      <bus
        name="J10_U3"
        routingPhaseIndex={0}
        connections={["J10_U3_01", "J10_U3_02", "J10_U3_03"]}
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
          "J12_U3_07",
          "J12_U3_08",
          "J12_U3_09",
          "J12_U3_10",
          "J12_U3_11",
          "J12_U3_12",
          "J12_U3_13",
          "J12_U3_14",
          "J12_U3_15",
          "J12_U3_16",
          "J12_U3_17",
        ]}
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
        ]}
      />
      <bus
        name="U_AUX9_U3"
        routingPhaseIndex={0}
        connections={["U_AUX9_U3_01", "U_AUX9_U3_02", "U_AUX9_U3_03"]}
      />

      <HDMI_001_19PCBTP
        name="J1"
        pcbX={-44.55}
        pcbY={-16.65}
        pcbRotation={270}
        allowOffBoard
      />
      <capacitor
        name="CJ1_1"
        pcbX={-36.842}
        pcbY={-19.36}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="RJ1_2"
        pcbX={-35.265}
        pcbY={-17.335}
        pcbRotation={270}
        footprint="0603"
        resistance="22R"
      />
      <chip
        name="J2"
        pcbX={-47.09}
        pcbY={3.3}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow10_rows2_p2.56mm"
        pinLabels={pinLabels(10)}
      />
      <chip
        name="J3"
        pcbX={-48.4}
        pcbY={19.95}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow3_p2.5mm"
        pinLabels={pinLabels(3)}
      />
      <TYPE_C_16PIN_2MD_073_
        name="J4"
        pcbX={46.65}
        pcbY={-26.98}
        pcbRotation={90}
        allowOffBoard
      />
      <capacitor
        name="CJ4_1"
        pcbX={41.042}
        pcbY={-29.69}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="RJ4_2"
        pcbX={40.37}
        pcbY={-27.511}
        pcbRotation={270}
        footprint="0402"
        resistance="22R"
      />
      <chip
        name="J5"
        pcbX={48.37}
        pcbY={-6.29}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="J6"
        pcbX={48.37}
        pcbY={20.69}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <SP3232EEN_L_TR
        name="J7"
        pcbX={-26.16}
        pcbY={37.1}
        pcbRotation={180}
        allowOffBoard
      />
      <chip
        name="J8"
        pcbX={-0.1}
        pcbY={38.37}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow12_rows1_p2.56mm"
        pinLabels={pinLabels(12)}
      />
      <RK09K1110077
        name="J9"
        pcbX={26.06}
        pcbY={39.2}
        pcbRotation={90}
        allowOffBoard
      />
      <A_920_E52A2021S10100
        name="J10"
        pcbX={-23.92}
        pcbY={-37.45}
        allowOffBoard
      />
      <capacitor
        name="CJ10_1"
        pcbX={-27.655}
        pcbY={-32.925}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <chip
        name="J11"
        pcbX={-12.22}
        pcbY={-37.65}
        allowOffBoard
        footprint="pinrow4_rows2_p2mm"
        pinLabels={pinLabels(4)}
      />
      <HDMI_001_19PCBTP name="J12" pcbX={3.33} pcbY={-34.55} allowOffBoard />
      <chip
        name="J13"
        pcbX={22}
        pcbY={-37.09}
        allowOffBoard
        footprint="pinrow8_rows2_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="U1"
        pcbX={-16}
        pcbY={6}
        footprint="bga64_p0.8mm"
        pinLabels={pinLabels(64)}
      />
      <capacitor
        name="C11"
        pcbX={-20.916}
        pcbY={-1.54}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C15"
        pcbX={-23.155}
        pcbY={1.512}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R18"
        pcbX={-18.581}
        pcbY={-0.935}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R110"
        pcbX={-18.025}
        pcbY={12.843}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <chip
        name="U2"
        pcbX={16}
        pcbY={6}
        pcbRotation={90}
        footprint="qfn48_w8_h8_p0.5mm"
        pinLabels={pinLabels(48)}
      />
      <capacitor
        name="C27"
        pcbX={20.104}
        pcbY={-1.24}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R210"
        pcbX={19.452}
        pcbY={13.82}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <chip
        name="U3"
        pcbX={0}
        pcbY={-12}
        footprint="qfp48_w7_h7_p0.5mm"
        pinLabels={pinLabels(48)}
      />
      <capacitor
        name="C31"
        pcbX={7.158}
        pcbY={-21.245}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C33"
        pcbX={-8.7}
        pcbY={-20.035}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C35"
        pcbX={8.035}
        pcbY={-18.895}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R36"
        pcbX={-4.25}
        pcbY={-20.873}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C39"
        pcbX={8.035}
        pcbY={-14.025}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C313"
        pcbX={8.7}
        pcbY={-9.84}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R12"
        pcbX={-14.85}
        pcbY={-0.725}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C13"
        pcbX={-14.85}
        pcbY={12.45}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R14"
        pcbX={-8.97}
        pcbY={6}
        footprint="0402"
        resistance="10k"
      />
      <resistor
        name="R16"
        pcbX={-23.36}
        pcbY={6}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C21"
        pcbX={14.85}
        pcbY={13.39}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R22"
        pcbX={16}
        pcbY={-1.115}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C23"
        pcbX={8.305}
        pcbY={6}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R24"
        pcbX={24.69}
        pcbY={6}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C25"
        pcbX={12.55}
        pcbY={-1.115}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R26"
        pcbX={8.305}
        pcbY={9.45}
        footprint="0402"
        resistance="10k"
      />
      <resistor
        name="R32"
        pcbX={0}
        pcbY={-19.67}
        footprint="0402"
        resistance="10k"
      />
      <resistor
        name="R34"
        pcbX={0}
        pcbY={-4.45}
        footprint="0201"
        resistance="10k"
      />
      <chip
        name="Q1"
        pcbX={-0.073}
        pcbY={19.129}
        pcbRotation={90}
        footprint="to220"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA1_1"
        pcbX={-7.083}
        pcbY={24.288}
        pcbRotation={270}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA1_2"
        pcbX={-5.588}
        pcbY={25.809}
        pcbRotation={90}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="Q2"
        pcbX={-27.277}
        pcbY={-7.937}
        pcbRotation={180}
        footprint="sot223"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA2_1"
        pcbX={-24.247}
        pcbY={-1.137}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <IRF540NPBF name="Q3" pcbX={-27.508} pcbY={14.601} pcbRotation={270} />
      <resistor
        name="RA3_1"
        pcbX={-34.628}
        pcbY={19.121}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <IRF640NSTRLPBF name="Q4" pcbX={26.398} pcbY={-13.128} />
      <capacitor
        name="CA4_1"
        pcbX={23.968}
        pcbY={-6.418}
        footprint="0201"
        capacitance="1uF"
      />
      <resistor
        name="RA4_2"
        pcbX={19.983}
        pcbY={-5.71}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="C_BULK5"
        pcbX={-27.624}
        pcbY={-21.982}
        pcbRotation={90}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX6"
        pcbX={30.947}
        pcbY={18.645}
        pcbRotation={180}
        footprint="pushbutton_6x6"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA6_1"
        pcbX={33.522}
        pcbY={11.395}
        pcbRotation={180}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX7"
        pcbX={31.43}
        pcbY={-26.637}
        pcbRotation={270}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA7_1"
        pcbX={35.282}
        pcbY={-25.738}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="Q8"
        pcbX={-40.587}
        pcbY={31.866}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA8_1"
        pcbX={-46.157}
        pcbY={33.756}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX9"
        pcbX={-0.513}
        pcbY={0.381}
        pcbRotation={90}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <resistor
        name="RA9_1"
        pcbX={3.846}
        pcbY={5.096}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX10"
        pcbX={13.343}
        pcbY={-16.968}
        pcbRotation={180}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA10_1"
        pcbX={9.884}
        pcbY={-21.178}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX11"
        pcbX={-9.09}
        pcbY={18.865}
        pcbRotation={270}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA11_1"
        pcbX={-13.841}
        pcbY={14.975}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="U_AUX12"
        pcbX={13.32}
        pcbY={18.822}
        footprint="tssop16_w4_p0.65mm"
        pinLabels={pinLabels(16)}
      />
      <capacitor
        name="CA12_1"
        pcbX={6.375}
        pcbY={16.099}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX13"
        pcbX={35.959}
        pcbY={4.886}
        pcbRotation={90}
        footprint="pushbutton_6x6"
        pinLabels={pinLabels(4)}
      />
      <resistor
        name="RA13_1"
        pcbX={29.544}
        pcbY={11.136}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="Q14"
        pcbX={-45.602}
        pcbY={-34.891}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA14_1"
        pcbX={-42.242}
        pcbY={-30.791}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX15"
        pcbX={-13.714}
        pcbY={-7.988}
        pcbRotation={270}
        footprint="tssop20_w4_p0.65mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA15_1"
        pcbX={-18.499}
        pcbY={-4.502}
        pcbRotation={90}
        footprint="0201"
        resistance="4.7k"
      />
      <capacitor
        name="CA15_2"
        pcbX={-11.438}
        pcbY={-12.613}
        pcbRotation={180}
        footprint="0201"
        capacitance="1uF"
      />
      <resistor
        name="RA15_3"
        pcbX={-16.829}
        pcbY={-3.563}
        pcbRotation={180}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="Q16"
        pcbX={9.018}
        pcbY={27.715}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA16_1"
        pcbX={14.588}
        pcbY={25.825}
        pcbRotation={180}
        footprint="0402"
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
      <trace from=".J10 > .pin1" to=".CJ10_1 > .pin1" />
      <trace from=".CJ10_1 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin5" to=".C15 > .pin1" />
      <trace from=".C15 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin8" to=".R18 > .pin1" />
      <trace from=".R18 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin10" to=".R110 > .pin1" />
      <trace from=".R110 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin7" to=".C27 > .pin1" />
      <trace from=".C27 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin10" to=".R210 > .pin1" />
      <trace from=".R210 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin1" to=".C31 > .pin1" />
      <trace from=".C31 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin3" to=".C33 > .pin1" />
      <trace from=".C33 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin5" to=".C35 > .pin1" />
      <trace from=".C35 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin6" to=".R36 > .pin1" />
      <trace from=".R36 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin9" to=".C39 > .pin1" />
      <trace from=".C39 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin13" to=".C313 > .pin1" />
      <trace from=".C313 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin6" to=".R16 > .pin1" />
      <trace from=".R16 > .pin2" to="net.GND" />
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
      <trace from=".U3 > .pin2" to=".R32 > .pin1" />
      <trace from=".R32 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin4" to=".R34 > .pin1" />
      <trace from=".R34 > .pin2" to="net.GND" />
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
      <trace from=".U_AUX7 > .pin1" to=".RA7_1 > .pin1" />
      <trace from=".RA7_1 > .pin2" to="net.GND" />
      <trace from=".Q8 > .pin1" to=".CA8_1 > .pin1" />
      <trace from=".CA8_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX9 > .pin1" to=".RA9_1 > .pin1" />
      <trace from=".RA9_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX10 > .pin1" to=".CA10_1 > .pin1" />
      <trace from=".CA10_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to=".RA11_1 > .pin1" />
      <trace from=".RA11_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to=".CA12_1 > .pin1" />
      <trace from=".CA12_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX13 > .pin1" to=".RA13_1 > .pin1" />
      <trace from=".RA13_1 > .pin2" to="net.GND" />
      <trace from=".Q14 > .pin1" to=".CA14_1 > .pin1" />
      <trace from=".CA14_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX15 > .pin1" to=".RA15_1 > .pin1" />
      <trace from=".RA15_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX15 > .pin2" to=".CA15_2 > .pin1" />
      <trace from=".CA15_2 > .pin2" to="net.GND" />
      <trace from=".U_AUX15 > .pin3" to=".RA15_3 > .pin1" />
      <trace from=".RA15_3 > .pin2" to="net.GND" />
      <trace from=".Q16 > .pin1" to=".CA16_1 > .pin1" />
      <trace from=".CA16_1 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin18" to="net.V5" />
      <trace from=".J1 > .pin17" to="net.GND" />
      <trace from=".J1 > .pin20" to="net.GND" />
      <trace from=".J1 > .pin21" to="net.GND" />
      <trace from=".J1 > .pin22" to="net.GND" />
      <trace from=".J1 > .pin23" to="net.GND" />
      <trace name="J1_U1_01" from=".J1 > .pin1" to=".U1 > .pin11" />
      <trace name="J1_U1_02" from=".J1 > .pin2" to=".U1 > .pin12" />
      <trace name="J1_U1_03" from=".J1 > .pin3" to=".U1 > .pin13" />
      <trace name="J1_U1_04" from=".J1 > .pin4" to=".U1 > .pin14" />
      <trace name="J1_U1_05" from=".J1 > .pin5" to=".U1 > .pin15" />
      <trace name="J1_U1_06" from=".J1 > .pin6" to=".U1 > .pin16" />
      <trace name="J1_U1_07" from=".J1 > .pin7" to=".U1 > .pin17" />
      <trace name="J1_U1_08" from=".J1 > .pin8" to=".U1 > .pin18" />
      <trace name="J1_U1_09" from=".J1 > .pin9" to=".U1 > .pin19" />
      <trace name="J1_U1_10" from=".J1 > .pin10" to=".U1 > .pin20" />
      <trace name="J1_U1_11" from=".J1 > .pin11" to=".U1 > .pin21" />
      <trace name="J1_U1_12" from=".J1 > .pin12" to=".U1 > .pin22" />
      <trace name="J1_U1_13" from=".J1 > .pin13" to=".U1 > .pin23" />
      <trace name="J1_U1_14" from=".J1 > .pin14" to=".U1 > .pin24" />
      <trace name="J1_U1_15" from=".J1 > .pin15" to=".U1 > .pin25" />
      <trace name="J1_U1_16" from=".J1 > .pin16" to=".U1 > .pin26" />
      <trace name="J1_U1_17" from=".J1 > .pin19" to=".U1 > .pin27" />
      <trace from=".J2 > .pin1" to="net.V5" />
      <trace from=".J2 > .pin10" to="net.GND" />
      <trace name="J2_U1_01" from=".J2 > .pin2" to=".U1 > .pin28" />
      <trace name="J2_U1_02" from=".J2 > .pin3" to=".U1 > .pin29" />
      <trace name="J2_U1_03" from=".J2 > .pin4" to=".U1 > .pin30" />
      <trace name="J2_U1_04" from=".J2 > .pin5" to=".U1 > .pin31" />
      <trace from=".J2 > .pin6" to=".U2 > .pin11" />
      <trace from=".J2 > .pin7" to=".U2 > .pin12" />
      <trace from=".J2 > .pin8" to=".U2 > .pin13" />
      <trace from=".J2 > .pin9" to=".U2 > .pin14" />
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
      <trace name="J4_U2_01" from=".J4 > .pin19" to=".U2 > .pin15" />
      <trace name="J4_U2_02" from=".J4 > .pin20" to=".U2 > .pin16" />
      <trace name="J4_U2_03" from=".J4 > .pin21" to=".U2 > .pin17" />
      <trace name="J4_U2_04" from=".J4 > .pin22" to=".U2 > .pin18" />
      <trace name="J4_U2_05" from=".J4 > .pin23" to=".U2 > .pin19" />
      <trace name="J4_U2_06" from=".J4 > .pin24" to=".U2 > .pin20" />
      <trace name="J4_U2_07" from=".J4 > .pin25" to=".U2 > .pin21" />
      <trace name="J4_U2_08" from=".J4 > .pin26" to=".U2 > .pin22" />
      <trace from=".J5 > .pin1" to="net.V5" />
      <trace from=".J5 > .pin8" to="net.GND" />
      <trace name="J5_U2_01" from=".J5 > .pin2" to=".U2 > .pin23" />
      <trace name="J5_U2_02" from=".J5 > .pin3" to=".U2 > .pin24" />
      <trace name="J5_U2_03" from=".J5 > .pin4" to=".U2 > .pin25" />
      <trace name="J5_U2_04" from=".J5 > .pin5" to=".U2 > .pin26" />
      <trace name="J5_U2_05" from=".J5 > .pin6" to=".U2 > .pin27" />
      <trace name="J5_U2_06" from=".J5 > .pin7" to=".U2 > .pin28" />
      <trace from=".J6 > .pin1" to="net.V5" />
      <trace from=".J6 > .pin8" to="net.GND" />
      <trace name="J6_U2_01" from=".J6 > .pin2" to=".U2 > .pin29" />
      <trace name="J6_U2_02" from=".J6 > .pin3" to=".U2 > .pin30" />
      <trace name="J6_U2_03" from=".J6 > .pin4" to=".U2 > .pin31" />
      <trace name="J6_U3_01" from=".J6 > .pin5" to=".U3 > .pin10" />
      <trace name="J6_U3_02" from=".J6 > .pin6" to=".U3 > .pin11" />
      <trace name="J6_U3_03" from=".J6 > .pin7" to=".U3 > .pin12" />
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
      <trace from=".J8 > .pin12" to="net.GND" />
      <trace name="J8_U1_01" from=".J8 > .pin2" to=".U1 > .pin46" />
      <trace name="J8_U1_02" from=".J8 > .pin3" to=".U1 > .pin47" />
      <trace name="J8_U1_03" from=".J8 > .pin4" to=".U1 > .pin48" />
      <trace name="J8_U1_04" from=".J8 > .pin5" to=".U1 > .pin49" />
      <trace name="J8_U1_05" from=".J8 > .pin6" to=".U1 > .pin50" />
      <trace name="J8_U2_01" from=".J8 > .pin7" to=".U2 > .pin32" />
      <trace name="J8_U2_02" from=".J8 > .pin8" to=".U2 > .pin33" />
      <trace name="J8_U2_03" from=".J8 > .pin9" to=".U2 > .pin34" />
      <trace name="J8_U2_04" from=".J8 > .pin10" to=".U2 > .pin35" />
      <trace name="J8_U2_05" from=".J8 > .pin11" to=".U2 > .pin36" />
      <trace from=".J9 > .pin1" to="net.V5" />
      <trace from=".J9 > .pin3" to="net.GND" />
      <trace from=".J9 > .pin4" to="net.GND" />
      <trace from=".J9 > .pin5" to="net.GND" />
      <trace from=".J9 > .pin2" to=".U2 > .pin8" />
      <trace from=".J10 > .pin1" to="net.V5" />
      <trace from=".J10 > .pin5" to="net.GND" />
      <trace from=".J10 > .pin6" to="net.GND" />
      <trace from=".J10 > .pin7" to="net.GND" />
      <trace from=".J10 > .pin8" to="net.GND" />
      <trace from=".J10 > .pin9" to="net.GND" />
      <trace name="J10_U3_01" from=".J10 > .pin2" to=".U3 > .pin14" />
      <trace name="J10_U3_02" from=".J10 > .pin3" to=".U3 > .pin15" />
      <trace name="J10_U3_03" from=".J10 > .pin4" to=".U3 > .pin16" />
      <trace from=".J11 > .pin1" to="net.V5" />
      <trace from=".J11 > .pin4" to="net.GND" />
      <trace from=".J11 > .pin2" to=".U3 > .pin7" />
      <trace from=".J11 > .pin3" to=".U3 > .pin8" />
      <trace from=".J12 > .pin18" to="net.V5" />
      <trace from=".J12 > .pin17" to="net.GND" />
      <trace from=".J12 > .pin20" to="net.GND" />
      <trace from=".J12 > .pin21" to="net.GND" />
      <trace from=".J12 > .pin22" to="net.GND" />
      <trace from=".J12 > .pin23" to="net.GND" />
      <trace name="J12_U3_01" from=".J12 > .pin1" to=".U3 > .pin17" />
      <trace name="J12_U3_02" from=".J12 > .pin2" to=".U3 > .pin18" />
      <trace name="J12_U3_03" from=".J12 > .pin3" to=".U3 > .pin19" />
      <trace name="J12_U3_04" from=".J12 > .pin4" to=".U3 > .pin20" />
      <trace name="J12_U3_05" from=".J12 > .pin5" to=".U3 > .pin21" />
      <trace name="J12_U3_06" from=".J12 > .pin6" to=".U3 > .pin22" />
      <trace name="J12_U3_07" from=".J12 > .pin7" to=".U3 > .pin23" />
      <trace name="J12_U3_08" from=".J12 > .pin8" to=".U3 > .pin24" />
      <trace name="J12_U3_09" from=".J12 > .pin9" to=".U3 > .pin25" />
      <trace name="J12_U3_10" from=".J12 > .pin10" to=".U3 > .pin26" />
      <trace name="J12_U3_11" from=".J12 > .pin11" to=".U3 > .pin27" />
      <trace name="J12_U3_12" from=".J12 > .pin12" to=".U3 > .pin28" />
      <trace name="J12_U3_13" from=".J12 > .pin13" to=".U3 > .pin29" />
      <trace name="J12_U3_14" from=".J12 > .pin14" to=".U3 > .pin30" />
      <trace name="J12_U3_15" from=".J12 > .pin15" to=".U3 > .pin31" />
      <trace name="J12_U3_16" from=".J12 > .pin16" to=".U3 > .pin32" />
      <trace name="J12_U3_17" from=".J12 > .pin19" to=".U3 > .pin33" />
      <trace from=".J13 > .pin1" to="net.V5" />
      <trace from=".J13 > .pin8" to="net.GND" />
      <trace from=".J13 > .pin2" to=".U3 > .pin34" />
      <trace from=".J13 > .pin3" to=".U3 > .pin35" />
      <trace from=".J13 > .pin4" to=".U3 > .pin36" />
      <trace from=".J13 > .pin5" to=".U3 > .pin37" />
      <trace from=".J13 > .pin6" to=".U3 > .pin38" />
      <trace from=".J13 > .pin7" to=".U3 > .pin39" />
      <trace from=".U1 > .pin51" to="net.SDA" />
      <trace from=".U1 > .pin52" to="net.SCL" />
      <trace from=".U2 > .pin37" to="net.SDA" />
      <trace from=".U2 > .pin38" to="net.SCL" />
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
      <trace from=".Q8 > .pin2" to="net.V5" />
      <trace from=".Q8 > .pin3" to="net.GND" />
      <trace from=".U_AUX9 > .pin1" to="net.V5" />
      <trace from=".U_AUX9 > .pin21" to="net.GND" />
      <trace from=".U_AUX10 > .pin1" to="net.V5" />
      <trace from=".U_AUX10 > .pin20" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to="net.V5" />
      <trace from=".U_AUX11 > .pin8" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to="net.V5" />
      <trace from=".U_AUX12 > .pin16" to="net.GND" />
      <trace from=".U_AUX13 > .pin1" to="net.V5" />
      <trace from=".U_AUX13 > .pin4" to="net.GND" />
      <trace from=".Q14 > .pin2" to="net.V5" />
      <trace from=".Q14 > .pin3" to="net.GND" />
      <trace from=".U_AUX15 > .pin1" to="net.V5" />
      <trace from=".U_AUX15 > .pin20" to="net.GND" />
      <trace from=".Q16 > .pin2" to="net.V5" />
      <trace from=".Q16 > .pin3" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".U1 > .pin7" />
      <trace from=".Q2 > .pin1" to=".U1 > .pin9" />
      <trace from=".Q3 > .pin1" to=".U1 > .pin53" />
      <trace from=".Q4 > .pin1" to=".U2 > .pin9" />
      <trace from=".U_AUX6 > .pin2" to=".U2 > .pin39" />
      <trace from=".U_AUX6 > .pin3" to=".U2 > .pin40" />
      <trace name="U_AUX7_U3_01" from=".U_AUX7 > .pin2" to=".U3 > .pin40" />
      <trace name="U_AUX7_U3_02" from=".U_AUX7 > .pin3" to=".U3 > .pin41" />
      <trace name="U_AUX7_U3_03" from=".U_AUX7 > .pin4" to=".U3 > .pin42" />
      <trace name="U_AUX7_U3_04" from=".U_AUX7 > .pin5" to=".U3 > .pin43" />
      <trace name="U_AUX7_U3_05" from=".U_AUX7 > .pin6" to=".U3 > .pin44" />
      <trace name="U_AUX7_U3_06" from=".U_AUX7 > .pin7" to=".U3 > .pin45" />
      <trace name="U_AUX7_U3_07" from=".U_AUX7 > .pin8" to=".U3 > .pin46" />
      <trace name="U_AUX7_U3_08" from=".U_AUX7 > .pin9" to=".U3 > .pin47" />
      <trace name="U_AUX7_U3_09" from=".U_AUX7 > .pin10" to=".U3 > .pin48" />
      <trace from=".U_AUX7 > .pin11" to=".U1 > .pin54" />
      <trace from=".U_AUX7 > .pin12" to=".U1 > .pin55" />
      <trace from=".U_AUX7 > .pin13" to=".U1 > .pin56" />
      <trace from=".U_AUX7 > .pin14" to=".U1 > .pin57" />
      <trace from=".U_AUX7 > .pin15" to=".U1 > .pin58" />
      <trace from=".U_AUX7 > .pin16" to=".U1 > .pin59" />
      <trace from=".U_AUX7 > .pin17" to=".U1 > .pin60" />
      <trace from=".U_AUX7 > .pin18" to=".U1 > .pin61" />
      <trace from=".U_AUX7 > .pin19" to=".U1 > .pin62" />
      <trace from=".Q8 > .pin1" to=".U1 > .pin63" />
      <trace from=".U_AUX9 > .pin2" to=".U1 > .pin64" />
      <trace from=".U_AUX9 > .pin3" to=".U2 > .pin41" />
      <trace from=".U_AUX9 > .pin4" to=".U2 > .pin42" />
      <trace from=".U_AUX9 > .pin5" to=".U2 > .pin43" />
      <trace from=".U_AUX9 > .pin6" to=".U2 > .pin44" />
      <trace from=".U_AUX9 > .pin7" to=".U2 > .pin45" />
      <trace from=".U_AUX9 > .pin8" to=".U2 > .pin46" />
      <trace from=".U_AUX9 > .pin9" to=".U2 > .pin47" />
      <trace from=".U_AUX9 > .pin10" to=".U2 > .pin48" />
      <trace from=".U_AUX9 > .pin11" to=".U2 > .pin39" />
      <trace name="U_AUX9_U3_01" from=".U_AUX9 > .pin12" to=".U3 > .pin40" />
      <trace from=".U_AUX9 > .pin13" to=".U1 > .pin25" />
      <trace from=".U_AUX9 > .pin14" to=".U2 > .pin42" />
      <trace name="U_AUX9_U3_02" from=".U_AUX9 > .pin15" to=".U3 > .pin43" />
      <trace from=".U_AUX9 > .pin16" to=".U1 > .pin28" />
      <trace from=".U_AUX9 > .pin17" to=".U2 > .pin45" />
      <trace name="U_AUX9_U3_03" from=".U_AUX9 > .pin18" to=".U3 > .pin46" />
      <trace from=".U_AUX9 > .pin19" to=".U1 > .pin31" />
      <trace from=".U_AUX9 > .pin20" to=".U2 > .pin21" />
      <trace from=".U_AUX10 > .pin2" to=".U3 > .pin45" />
      <trace from=".U_AUX10 > .pin3" to=".U1 > .pin46" />
      <trace from=".U_AUX10 > .pin4" to=".U2 > .pin47" />
      <trace from=".U_AUX10 > .pin5" to=".U3 > .pin48" />
      <trace from=".U_AUX10 > .pin6" to=".U1 > .pin49" />
      <trace from=".U_AUX10 > .pin7" to=".U2 > .pin2" />
      <trace from=".U_AUX10 > .pin8" to=".U3 > .pin3" />
      <trace from=".U_AUX10 > .pin9" to=".U1 > .pin52" />
      <trace from=".U_AUX10 > .pin10" to=".U2 > .pin28" />
      <trace from=".U_AUX10 > .pin11" to=".U3 > .pin29" />
      <trace from=".U_AUX10 > .pin12" to=".U1 > .pin62" />
      <trace from=".U_AUX10 > .pin13" to=".U2 > .pin31" />
      <trace from=".U_AUX10 > .pin14" to=".U3 > .pin32" />
      <trace from=".U_AUX10 > .pin15" to=".U1 > .pin1" />
      <trace from=".U_AUX10 > .pin16" to=".U2 > .pin34" />
      <trace from=".U_AUX10 > .pin17" to=".U3 > .pin35" />
      <trace from=".U_AUX10 > .pin18" to=".U1 > .pin4" />
      <trace from=".U_AUX10 > .pin19" to=".U2 > .pin37" />
      <trace from=".U_AUX11 > .pin2" to=".U2 > .pin46" />
      <trace from=".U_AUX11 > .pin3" to=".U3 > .pin47" />
      <trace from=".U_AUX11 > .pin4" to=".U1 > .pin48" />
      <trace from=".U_AUX11 > .pin5" to=".U2 > .pin1" />
      <trace from=".U_AUX11 > .pin6" to=".U3 > .pin2" />
      <trace from=".U_AUX11 > .pin7" to=".U1 > .pin51" />
      <trace from=".U_AUX12 > .pin2" to=".U3 > .pin47" />
      <trace from=".U_AUX12 > .pin3" to=".U2 > .pin48" />
      <trace from=".U_AUX12 > .pin4" to=".U1 > .pin49" />
      <trace from=".U_AUX12 > .pin5" to=".U3 > .pin2" />
      <trace from=".U_AUX12 > .pin6" to=".U2 > .pin3" />
      <trace from=".U_AUX12 > .pin7" to=".U1 > .pin52" />
      <trace from=".U_AUX12 > .pin8" to=".U3 > .pin5" />
      <trace from=".U_AUX12 > .pin9" to=".U2 > .pin6" />
      <trace from=".U_AUX12 > .pin10" to=".U1 > .pin58" />
      <trace from=".U_AUX12 > .pin11" to=".U3 > .pin43" />
      <trace from=".U_AUX12 > .pin12" to=".U2 > .pin44" />
      <trace from=".U_AUX12 > .pin13" to=".U1 > .pin61" />
      <trace from=".U_AUX12 > .pin14" to=".U3 > .pin46" />
      <trace from=".U_AUX12 > .pin15" to=".U2 > .pin47" />
      <trace from=".U_AUX13 > .pin2" to=".U2 > .pin48" />
      <trace from=".U_AUX13 > .pin3" to=".U1 > .pin49" />
      <trace from=".Q14 > .pin1" to=".U2 > .pin7" />
      <trace from=".U_AUX15 > .pin2" to=".U3 > .pin34" />
      <trace from=".U_AUX15 > .pin3" to=".U1 > .pin51" />
      <trace from=".U_AUX15 > .pin4" to=".U2 > .pin36" />
      <trace from=".U_AUX15 > .pin5" to=".U3 > .pin37" />
      <trace from=".U_AUX15 > .pin6" to=".U1 > .pin54" />
      <trace from=".U_AUX15 > .pin7" to=".U2 > .pin39" />
      <trace from=".U_AUX15 > .pin8" to=".U3 > .pin40" />
      <trace from=".U_AUX15 > .pin9" to=".U1 > .pin57" />
      <trace from=".U_AUX15 > .pin10" to=".U2 > .pin7" />
      <trace from=".U_AUX15 > .pin11" to=".U3 > .pin8" />
      <trace from=".U_AUX15 > .pin12" to=".U1 > .pin25" />
      <trace from=".U_AUX15 > .pin13" to=".U2 > .pin10" />
      <trace from=".U_AUX15 > .pin14" to=".U3 > .pin11" />
      <trace from=".U_AUX15 > .pin15" to=".U1 > .pin28" />
      <trace from=".U_AUX15 > .pin16" to=".U2 > .pin13" />
      <trace from=".U_AUX15 > .pin17" to=".U3 > .pin14" />
      <trace from=".U_AUX15 > .pin18" to=".U1 > .pin31" />
      <trace from=".U_AUX15 > .pin19" to=".U2 > .pin16" />
      <trace from=".Q16 > .pin1" to=".U2 > .pin41" />
      <trace from=".C_BULK5 > .pin1" to="net.V5" />
      <trace from=".C_BULK5 > .pin2" to="net.GND" />
    </board>
  )
}
