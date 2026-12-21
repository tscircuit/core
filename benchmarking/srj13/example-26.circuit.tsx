import { A_920_E52A2021S10100 } from "./parts/A_920_E52A2021S10100"
import { HDMI_001_19PCBTP } from "./parts/HDMI_001_19PCBTP"
import { IRF540NPBF } from "./parts/IRF540NPBF"
import { IRF640NSTRLPBF } from "./parts/IRF640NSTRLPBF"
import { RK09K1110077 } from "./parts/RK09K1110077"
import { SP3232EEN_L_TR } from "./parts/SP3232EEN_L_TR"
import { TYPE_C_16PIN_2MD_073_ } from "./parts/TYPE_C_16PIN_2MD_073_"
import { pinLabels } from "./pinLabels"

export default function Example26() {
  return (
    <board
      width={104}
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
        connections={["J2_U1_01", "J2_U1_02", "J2_U1_03"]}
      />
      <bus
        name="J2_U2"
        routingPhaseIndex={0}
        connections={["J2_U2_01", "J2_U2_02", "J2_U2_03"]}
      />
      <bus
        name="J4_U2"
        routingPhaseIndex={0}
        connections={["J4_U2_01", "J4_U2_02", "J4_U2_03"]}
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
          "J6_U2_06",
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
        name="J11_U3"
        routingPhaseIndex={0}
        connections={[
          "J11_U3_01",
          "J11_U3_02",
          "J11_U3_03",
          "J11_U3_04",
          "J11_U3_05",
          "J11_U3_06",
          "J11_U3_07",
          "J11_U3_08",
          "J11_U3_09",
          "J11_U3_10",
          "J11_U3_11",
          "J11_U3_12",
          "J11_U3_13",
          "J11_U3_14",
          "J11_U3_15",
          "J11_U3_16",
          "J11_U3_17",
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
        ]}
      />

      <HDMI_001_19PCBTP
        name="J1"
        pcbX={-44.55}
        pcbY={-20.49}
        pcbRotation={270}
        allowOffBoard
      />
      <capacitor
        name="CJ1_1"
        pcbX={-35.71}
        pcbY={-22.29}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="RJ1_2"
        pcbX={-35.71}
        pcbY={-20.59}
        pcbRotation={270}
        footprint="0402"
        resistance="22R"
      />
      <chip
        name="J2"
        pcbX={-48.37}
        pcbY={3.3}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="J3"
        pcbX={-48.4}
        pcbY={23.79}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow3_p2.5mm"
        pinLabels={pinLabels(3)}
      />
      <A_920_E52A2021S10100
        name="J4"
        pcbX={47.45}
        pcbY={-23.14}
        pcbRotation={90}
        allowOffBoard
      />
      <chip
        name="J5"
        pcbX={47.09}
        pcbY={-7.04}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow10_rows2_p2.56mm"
        pinLabels={pinLabels(10)}
      />
      <chip
        name="J6"
        pcbX={48.37}
        pcbY={16.1}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <TYPE_C_16PIN_2MD_073_
        name="J7"
        pcbX={-26.06}
        pcbY={37.65}
        pcbRotation={180}
        allowOffBoard
      />
      <capacitor
        name="CJ7_1"
        pcbX={-26.37}
        pcbY={32.4}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="RJ7_2"
        pcbX={-24.43}
        pcbY={31.49}
        pcbRotation={180}
        footprint="0201"
        resistance="22R"
      />
      <SP3232EEN_L_TR
        name="J8"
        pcbX={-11.41}
        pcbY={38.1}
        pcbRotation={180}
        allowOffBoard
      />
      <chip
        name="J9"
        pcbX={14.65}
        pcbY={39.37}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow12_rows1_p2.56mm"
        pinLabels={pinLabels(12)}
      />
      <chip
        name="J10"
        pcbX={-26.22}
        pcbY={-38.65}
        allowOffBoard
        footprint="pinrow4_rows2_p2mm"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CJ10_1"
        pcbX={-27.662}
        pcbY={-33.49}
        footprint="0201"
        capacitance="100nF"
      />
      <HDMI_001_19PCBTP name="J11" pcbX={-10.67} pcbY={-35.55} allowOffBoard />
      <RK09K1110077
        name="J12"
        pcbX={7.18}
        pcbY={-40.2}
        pcbRotation={270}
        allowOffBoard
      />
      <chip
        name="J13"
        pcbX={23.1}
        pcbY={-38.09}
        allowOffBoard
        footprint="pinrow8_rows2_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="U1"
        pcbX={-16}
        pcbY={6}
        footprint="lqfp64_w10_h10_p0.5mm"
        pinLabels={pinLabels(64)}
      />
      <resistor
        name="R14"
        pcbX={-24.985}
        pcbY={-4.235}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R116"
        pcbX={-9.35}
        pcbY={-4.869}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C117"
        pcbX={-22.525}
        pcbY={15.995}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R118"
        pcbX={-10.97}
        pcbY={16.005}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <resistor
        name="R120"
        pcbX={-6.795}
        pcbY={-4.455}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <chip
        name="U2"
        pcbX={16}
        pcbY={6}
        pcbRotation={90}
        footprint="tssop38_w4_p0.5mm"
        pinLabels={pinLabels(38)}
      />
      <resistor
        name="R22"
        pcbX={23.545}
        pcbY={10.773}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C27"
        pcbX={22.975}
        pcbY={1.325}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C29"
        pcbX={7.5}
        pcbY={1.79}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C211"
        pcbX={24.635}
        pcbY={3.881}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <chip
        name="U3"
        pcbX={0}
        pcbY={-12}
        footprint="bga64_p0.8mm"
        pinLabels={pinLabels(64)}
      />
      <capacitor
        name="C31"
        pcbX={7.6}
        pcbY={-18.39}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C35"
        pcbX={6.935}
        pcbY={-16.261}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C311"
        pcbX={-7.43}
        pcbY={-11.4}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C313"
        pcbX={7.6}
        pcbY={-10.83}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C11"
        pcbX={-16}
        pcbY={15.42}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R12"
        pcbX={-16}
        pcbY={-4.125}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C13"
        pcbX={-25.66}
        pcbY={6}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C21"
        pcbX={8.675}
        pcbY={6}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C23"
        pcbX={23.43}
        pcbY={7.15}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R24"
        pcbX={8.675}
        pcbY={9.45}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C25"
        pcbX={16}
        pcbY={14.15}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R32"
        pcbX={0}
        pcbY={-5.43}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C33"
        pcbX={0}
        pcbY={-19.275}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R34"
        pcbX={-6.81}
        pcbY={-14.3}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R36"
        pcbX={3.45}
        pcbY={-4.525}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <chip
        name="Q1"
        pcbX={-0.006}
        pcbY={18.059}
        pcbRotation={90}
        footprint="to220"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA1_1"
        pcbX={-5.521}
        pcbY={24.739}
        pcbRotation={270}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="CA1_2"
        pcbX={-6.896}
        pcbY={23.077}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <resistor
        name="RA1_3"
        pcbX={7.004}
        pcbY={12.9}
        pcbRotation={90}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA1_4"
        pcbX={5.024}
        pcbY={11.131}
        pcbRotation={90}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="Q2"
        pcbX={18.12}
        pcbY={-9.234}
        pcbRotation={180}
        footprint="sot223"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA2_1"
        pcbX={22.978}
        pcbY={-1.544}
        footprint="0201"
        capacitance="1uF"
      />
      <IRF540NPBF name="Q3" pcbX={-18.225} pcbY={-13.484} pcbRotation={270} />
      <resistor
        name="RA3_1"
        pcbX={-23.517}
        pcbY={-8.094}
        footprint="0201"
        resistance="4.7k"
      />
      <IRF640NSTRLPBF name="Q4" pcbX={31.541} pcbY={22.005} />
      <capacitor
        name="CA4_1"
        pcbX={29.111}
        pcbY={28.715}
        footprint="0201"
        capacitance="1uF"
      />
      <resistor
        name="RA4_2"
        pcbX={25.126}
        pcbY={29.423}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="C_BULK5"
        pcbX={31.385}
        pcbY={-22.754}
        pcbRotation={90}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX6"
        pcbX={-31.547}
        pcbY={17.797}
        pcbRotation={180}
        footprint="pushbutton_6x6"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA6_1"
        pcbX={-29.637}
        pcbY={10.547}
        pcbRotation={180}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="Q7"
        pcbX={13.138}
        pcbY={26.366}
        pcbRotation={270}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA7_1"
        pcbX={16.88}
        pcbY={27.166}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX8"
        pcbX={44.522}
        pcbY={-36.438}
        footprint="tssop20_w4_p0.65mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA8_1"
        pcbX={39.937}
        pcbY={-33.489}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <capacitor
        name="C_BULK9"
        pcbX={31.381}
        pcbY={-5.017}
        pcbRotation={90}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX10"
        pcbX={-36.099}
        pcbY={-0.26}
        pcbRotation={180}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA10_1"
        pcbX={-38.446}
        pcbY={-5.36}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="Q11"
        pcbX={-36.54}
        pcbY={26.374}
        pcbRotation={270}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA11_1"
        pcbX={-39.856}
        pcbY={22.844}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX12"
        pcbX={-9.358}
        pcbY={-22.433}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA12_1"
        pcbX={-15.038}
        pcbY={-24.422}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <IRF540NPBF name="Q13" pcbX={-27.397} pcbY={-18.549} pcbRotation={90} />
      <resistor
        name="RA13_1"
        pcbX={-31.04}
        pcbY={-11.239}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX14"
        pcbX={40.413}
        pcbY={35.811}
        pcbRotation={180}
        footprint="tssop16_w4_p0.65mm"
        pinLabels={pinLabels(16)}
      />
      <capacitor
        name="CA14_1"
        pcbX={45.218}
        pcbY={40.836}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="Q15"
        pcbX={13.139}
        pcbY={18.144}
        pcbRotation={270}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA15_1"
        pcbX={9.823}
        pcbY={21.674}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX16"
        pcbX={-22.922}
        pcbY={22.365}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <capacitor
        name="CA16_1"
        pcbX={-16.938}
        pcbY={20.605}
        pcbRotation={180}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX17"
        pcbX={-45.623}
        pcbY={-36.562}
        pcbRotation={90}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <resistor
        name="RA17_1"
        pcbX={-42.821}
        pcbY={-40.387}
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
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin16" to=".R116 > .pin1" />
      <trace from=".R116 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin17" to=".C117 > .pin1" />
      <trace from=".C117 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin18" to=".R118 > .pin1" />
      <trace from=".R118 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin20" to=".R120 > .pin1" />
      <trace from=".R120 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin2" to=".R22 > .pin1" />
      <trace from=".R22 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin7" to=".C27 > .pin1" />
      <trace from=".C27 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin9" to=".C29 > .pin1" />
      <trace from=".C29 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin11" to=".C211 > .pin1" />
      <trace from=".C211 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin1" to=".C31 > .pin1" />
      <trace from=".C31 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin5" to=".C35 > .pin1" />
      <trace from=".C35 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin11" to=".C311 > .pin1" />
      <trace from=".C311 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin13" to=".C313 > .pin1" />
      <trace from=".C313 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin1" to=".C21 > .pin1" />
      <trace from=".C21 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin3" to=".C23 > .pin1" />
      <trace from=".C23 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin4" to=".R24 > .pin1" />
      <trace from=".R24 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin5" to=".C25 > .pin1" />
      <trace from=".C25 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin2" to=".R32 > .pin1" />
      <trace from=".R32 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin3" to=".C33 > .pin1" />
      <trace from=".C33 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin4" to=".R34 > .pin1" />
      <trace from=".R34 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin6" to=".R36 > .pin1" />
      <trace from=".R36 > .pin2" to="net.GND" />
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
      <trace from=".Q7 > .pin1" to=".RA7_1 > .pin1" />
      <trace from=".RA7_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX8 > .pin1" to=".CA8_1 > .pin1" />
      <trace from=".CA8_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX10 > .pin1" to=".CA10_1 > .pin1" />
      <trace from=".CA10_1 > .pin2" to="net.GND" />
      <trace from=".Q11 > .pin1" to=".RA11_1 > .pin1" />
      <trace from=".RA11_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to=".CA12_1 > .pin1" />
      <trace from=".CA12_1 > .pin2" to="net.GND" />
      <trace from=".Q13 > .pin1" to=".RA13_1 > .pin1" />
      <trace from=".RA13_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX14 > .pin1" to=".CA14_1 > .pin1" />
      <trace from=".CA14_1 > .pin2" to="net.GND" />
      <trace from=".Q15 > .pin1" to=".RA15_1 > .pin1" />
      <trace from=".RA15_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX16 > .pin1" to=".CA16_1 > .pin1" />
      <trace from=".CA16_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX17 > .pin1" to=".RA17_1 > .pin1" />
      <trace from=".RA17_1 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin18" to="net.V5" />
      <trace from=".J1 > .pin17" to="net.GND" />
      <trace from=".J1 > .pin20" to="net.GND" />
      <trace from=".J1 > .pin21" to="net.GND" />
      <trace from=".J1 > .pin22" to="net.GND" />
      <trace from=".J1 > .pin23" to="net.GND" />
      <trace name="J1_U1_01" from=".J1 > .pin1" to=".U1 > .pin21" />
      <trace name="J1_U1_02" from=".J1 > .pin2" to=".U1 > .pin22" />
      <trace name="J1_U1_03" from=".J1 > .pin3" to=".U1 > .pin23" />
      <trace name="J1_U1_04" from=".J1 > .pin4" to=".U1 > .pin24" />
      <trace name="J1_U1_05" from=".J1 > .pin5" to=".U1 > .pin25" />
      <trace name="J1_U1_06" from=".J1 > .pin6" to=".U1 > .pin26" />
      <trace name="J1_U1_07" from=".J1 > .pin7" to=".U1 > .pin27" />
      <trace name="J1_U1_08" from=".J1 > .pin8" to=".U1 > .pin28" />
      <trace name="J1_U1_09" from=".J1 > .pin9" to=".U1 > .pin29" />
      <trace name="J1_U1_10" from=".J1 > .pin10" to=".U1 > .pin30" />
      <trace name="J1_U1_11" from=".J1 > .pin11" to=".U1 > .pin31" />
      <trace name="J1_U1_12" from=".J1 > .pin12" to=".U1 > .pin32" />
      <trace name="J1_U1_13" from=".J1 > .pin13" to=".U1 > .pin33" />
      <trace name="J1_U1_14" from=".J1 > .pin14" to=".U1 > .pin34" />
      <trace name="J1_U1_15" from=".J1 > .pin15" to=".U1 > .pin35" />
      <trace name="J1_U1_16" from=".J1 > .pin16" to=".U1 > .pin36" />
      <trace name="J1_U1_17" from=".J1 > .pin19" to=".U1 > .pin37" />
      <trace from=".J2 > .pin1" to="net.V5" />
      <trace from=".J2 > .pin8" to="net.GND" />
      <trace name="J2_U1_01" from=".J2 > .pin2" to=".U1 > .pin5" />
      <trace name="J2_U1_02" from=".J2 > .pin3" to=".U1 > .pin6" />
      <trace name="J2_U1_03" from=".J2 > .pin4" to=".U1 > .pin7" />
      <trace name="J2_U2_01" from=".J2 > .pin5" to=".U2 > .pin12" />
      <trace name="J2_U2_02" from=".J2 > .pin6" to=".U2 > .pin13" />
      <trace name="J2_U2_03" from=".J2 > .pin7" to=".U2 > .pin14" />
      <trace from=".J3 > .pin1" to="net.V5" />
      <trace from=".J3 > .pin2" to="net.GND" />
      <trace from=".J3 > .pin3" to="net.GND" />
      <trace from=".J4 > .pin1" to="net.V5" />
      <trace from=".J4 > .pin5" to="net.GND" />
      <trace from=".J4 > .pin6" to="net.GND" />
      <trace from=".J4 > .pin7" to="net.GND" />
      <trace from=".J4 > .pin8" to="net.GND" />
      <trace from=".J4 > .pin9" to="net.GND" />
      <trace name="J4_U2_01" from=".J4 > .pin2" to=".U2 > .pin15" />
      <trace name="J4_U2_02" from=".J4 > .pin3" to=".U2 > .pin16" />
      <trace name="J4_U2_03" from=".J4 > .pin4" to=".U2 > .pin17" />
      <trace from=".J5 > .pin1" to="net.V5" />
      <trace from=".J5 > .pin10" to="net.GND" />
      <trace from=".J5 > .pin2" to=".U2 > .pin18" />
      <trace from=".J5 > .pin3" to=".U2 > .pin19" />
      <trace from=".J5 > .pin4" to=".U2 > .pin20" />
      <trace from=".J5 > .pin5" to=".U2 > .pin21" />
      <trace from=".J5 > .pin6" to=".U2 > .pin22" />
      <trace from=".J5 > .pin7" to=".U2 > .pin23" />
      <trace from=".J5 > .pin8" to=".U2 > .pin24" />
      <trace from=".J5 > .pin9" to=".U2 > .pin25" />
      <trace from=".J6 > .pin1" to="net.V5" />
      <trace from=".J6 > .pin8" to="net.GND" />
      <trace name="J6_U2_01" from=".J6 > .pin2" to=".U2 > .pin26" />
      <trace name="J6_U2_02" from=".J6 > .pin3" to=".U2 > .pin27" />
      <trace name="J6_U2_03" from=".J6 > .pin4" to=".U2 > .pin28" />
      <trace name="J6_U2_04" from=".J6 > .pin5" to=".U2 > .pin29" />
      <trace name="J6_U2_05" from=".J6 > .pin6" to=".U2 > .pin30" />
      <trace name="J6_U2_06" from=".J6 > .pin7" to=".U2 > .pin31" />
      <trace from=".J7 > .pin18" to="net.V5" />
      <trace from=".J7 > .pin27" to="net.V5" />
      <trace from=".J7 > .pin13" to="net.GND" />
      <trace from=".J7 > .pin14" to="net.GND" />
      <trace from=".J7 > .pin15" to="net.GND" />
      <trace from=".J7 > .pin16" to="net.GND" />
      <trace from=".J7 > .pin17" to="net.GND" />
      <trace from=".J7 > .pin28" to="net.GND" />
      <trace name="J7_U1_01" from=".J7 > .pin19" to=".U1 > .pin8" />
      <trace name="J7_U1_02" from=".J7 > .pin20" to=".U1 > .pin9" />
      <trace name="J7_U1_03" from=".J7 > .pin21" to=".U1 > .pin10" />
      <trace name="J7_U1_04" from=".J7 > .pin22" to=".U1 > .pin11" />
      <trace name="J7_U1_05" from=".J7 > .pin23" to=".U1 > .pin12" />
      <trace name="J7_U1_06" from=".J7 > .pin24" to=".U1 > .pin13" />
      <trace name="J7_U1_07" from=".J7 > .pin25" to=".U1 > .pin14" />
      <trace name="J7_U1_08" from=".J7 > .pin26" to=".U1 > .pin15" />
      <trace from=".J8 > .pin16" to="net.V5" />
      <trace from=".J8 > .pin15" to="net.GND" />
      <trace from=".J8 > .pin1" to=".U1 > .pin38" />
      <trace from=".J8 > .pin2" to=".U1 > .pin39" />
      <trace from=".J8 > .pin3" to=".U1 > .pin40" />
      <trace from=".J8 > .pin4" to=".U1 > .pin41" />
      <trace from=".J8 > .pin5" to=".U1 > .pin42" />
      <trace from=".J8 > .pin6" to=".U1 > .pin43" />
      <trace from=".J8 > .pin7" to=".U1 > .pin44" />
      <trace from=".J8 > .pin8" to=".U1 > .pin45" />
      <trace from=".J8 > .pin9" to=".U1 > .pin46" />
      <trace from=".J8 > .pin10" to=".U1 > .pin47" />
      <trace from=".J8 > .pin11" to=".U1 > .pin48" />
      <trace from=".J8 > .pin12" to=".U1 > .pin49" />
      <trace from=".J8 > .pin13" to=".U1 > .pin50" />
      <trace from=".J8 > .pin14" to=".U1 > .pin51" />
      <trace from=".J9 > .pin1" to="net.V5" />
      <trace from=".J9 > .pin12" to="net.GND" />
      <trace name="J9_U2_01" from=".J9 > .pin2" to=".U2 > .pin29" />
      <trace name="J9_U2_02" from=".J9 > .pin3" to=".U2 > .pin30" />
      <trace name="J9_U2_03" from=".J9 > .pin4" to=".U2 > .pin31" />
      <trace name="J9_U2_04" from=".J9 > .pin5" to=".U2 > .pin32" />
      <trace name="J9_U2_05" from=".J9 > .pin6" to=".U2 > .pin33" />
      <trace name="J9_U2_06" from=".J9 > .pin7" to=".U2 > .pin34" />
      <trace name="J9_U2_07" from=".J9 > .pin8" to=".U2 > .pin35" />
      <trace name="J9_U2_08" from=".J9 > .pin9" to=".U2 > .pin36" />
      <trace name="J9_U2_09" from=".J9 > .pin10" to=".U2 > .pin37" />
      <trace name="J9_U2_10" from=".J9 > .pin11" to=".U2 > .pin38" />
      <trace from=".J10 > .pin1" to="net.V5" />
      <trace from=".J10 > .pin4" to="net.GND" />
      <trace from=".J10 > .pin2" to=".U3 > .pin7" />
      <trace from=".J10 > .pin3" to=".U3 > .pin8" />
      <trace from=".J11 > .pin18" to="net.V5" />
      <trace from=".J11 > .pin17" to="net.GND" />
      <trace from=".J11 > .pin20" to="net.GND" />
      <trace from=".J11 > .pin21" to="net.GND" />
      <trace from=".J11 > .pin22" to="net.GND" />
      <trace from=".J11 > .pin23" to="net.GND" />
      <trace name="J11_U3_01" from=".J11 > .pin1" to=".U3 > .pin14" />
      <trace name="J11_U3_02" from=".J11 > .pin2" to=".U3 > .pin15" />
      <trace name="J11_U3_03" from=".J11 > .pin3" to=".U3 > .pin16" />
      <trace name="J11_U3_04" from=".J11 > .pin4" to=".U3 > .pin17" />
      <trace name="J11_U3_05" from=".J11 > .pin5" to=".U3 > .pin18" />
      <trace name="J11_U3_06" from=".J11 > .pin6" to=".U3 > .pin19" />
      <trace name="J11_U3_07" from=".J11 > .pin7" to=".U3 > .pin20" />
      <trace name="J11_U3_08" from=".J11 > .pin8" to=".U3 > .pin21" />
      <trace name="J11_U3_09" from=".J11 > .pin9" to=".U3 > .pin22" />
      <trace name="J11_U3_10" from=".J11 > .pin10" to=".U3 > .pin23" />
      <trace name="J11_U3_11" from=".J11 > .pin11" to=".U3 > .pin24" />
      <trace name="J11_U3_12" from=".J11 > .pin12" to=".U3 > .pin25" />
      <trace name="J11_U3_13" from=".J11 > .pin13" to=".U3 > .pin26" />
      <trace name="J11_U3_14" from=".J11 > .pin14" to=".U3 > .pin27" />
      <trace name="J11_U3_15" from=".J11 > .pin15" to=".U3 > .pin28" />
      <trace name="J11_U3_16" from=".J11 > .pin16" to=".U3 > .pin29" />
      <trace name="J11_U3_17" from=".J11 > .pin19" to=".U3 > .pin30" />
      <trace from=".J12 > .pin1" to="net.V5" />
      <trace from=".J12 > .pin3" to="net.GND" />
      <trace from=".J12 > .pin4" to="net.GND" />
      <trace from=".J12 > .pin5" to="net.GND" />
      <trace from=".J12 > .pin2" to=".U3 > .pin9" />
      <trace from=".J13 > .pin1" to="net.V5" />
      <trace from=".J13 > .pin8" to="net.GND" />
      <trace from=".J13 > .pin2" to=".U3 > .pin31" />
      <trace from=".J13 > .pin3" to=".U3 > .pin32" />
      <trace from=".J13 > .pin4" to=".U3 > .pin33" />
      <trace from=".J13 > .pin5" to=".U3 > .pin34" />
      <trace from=".J13 > .pin6" to=".U3 > .pin35" />
      <trace from=".J13 > .pin7" to=".U3 > .pin36" />
      <trace from=".U1 > .pin52" to="net.SDA" />
      <trace from=".U1 > .pin53" to="net.SCL" />
      <trace from=".U2 > .pin5" to="net.SDA" />
      <trace from=".U2 > .pin6" to="net.SCL" />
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
      <trace from=".U_AUX8 > .pin20" to="net.GND" />
      <trace from=".U_AUX10 > .pin1" to="net.V5" />
      <trace from=".U_AUX10 > .pin20" to="net.GND" />
      <trace from=".Q11 > .pin2" to="net.V5" />
      <trace from=".Q11 > .pin3" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to="net.V5" />
      <trace from=".U_AUX12 > .pin20" to="net.GND" />
      <trace from=".Q13 > .pin2" to="net.V5" />
      <trace from=".Q13 > .pin3" to="net.GND" />
      <trace from=".U_AUX14 > .pin1" to="net.V5" />
      <trace from=".U_AUX14 > .pin16" to="net.GND" />
      <trace from=".Q15 > .pin2" to="net.V5" />
      <trace from=".Q15 > .pin3" to="net.GND" />
      <trace from=".U_AUX16 > .pin1" to="net.V5" />
      <trace from=".U_AUX16 > .pin8" to="net.GND" />
      <trace from=".U_AUX17 > .pin1" to="net.V5" />
      <trace from=".U_AUX17 > .pin21" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".U1 > .pin19" />
      <trace from=".Q2 > .pin1" to=".U2 > .pin8" />
      <trace from=".Q3 > .pin1" to=".U3 > .pin10" />
      <trace from=".Q4 > .pin1" to=".U2 > .pin10" />
      <trace from=".U_AUX6 > .pin2" to=".U1 > .pin54" />
      <trace from=".U_AUX6 > .pin3" to=".U1 > .pin55" />
      <trace from=".Q7 > .pin1" to=".U1 > .pin56" />
      <trace from=".U_AUX8 > .pin2" to=".U3 > .pin12" />
      <trace from=".U_AUX8 > .pin3" to=".U3 > .pin37" />
      <trace from=".U_AUX8 > .pin4" to=".U3 > .pin38" />
      <trace from=".U_AUX8 > .pin5" to=".U3 > .pin39" />
      <trace from=".U_AUX8 > .pin6" to=".U3 > .pin40" />
      <trace from=".U_AUX8 > .pin7" to=".U3 > .pin41" />
      <trace from=".U_AUX8 > .pin8" to=".U3 > .pin42" />
      <trace from=".U_AUX8 > .pin9" to=".U3 > .pin43" />
      <trace from=".U_AUX8 > .pin10" to=".U3 > .pin44" />
      <trace from=".U_AUX8 > .pin11" to=".U3 > .pin45" />
      <trace from=".U_AUX8 > .pin12" to=".U3 > .pin46" />
      <trace from=".U_AUX8 > .pin13" to=".U3 > .pin47" />
      <trace from=".U_AUX8 > .pin14" to=".U3 > .pin48" />
      <trace from=".U_AUX8 > .pin15" to=".U3 > .pin49" />
      <trace from=".U_AUX8 > .pin16" to=".U3 > .pin50" />
      <trace from=".U_AUX8 > .pin17" to=".U3 > .pin51" />
      <trace from=".U_AUX8 > .pin18" to=".U3 > .pin52" />
      <trace from=".U_AUX8 > .pin19" to=".U3 > .pin53" />
      <trace name="U_AUX10_U1_01" from=".U_AUX10 > .pin2" to=".U1 > .pin57" />
      <trace name="U_AUX10_U1_02" from=".U_AUX10 > .pin3" to=".U1 > .pin58" />
      <trace name="U_AUX10_U1_03" from=".U_AUX10 > .pin4" to=".U1 > .pin59" />
      <trace name="U_AUX10_U1_04" from=".U_AUX10 > .pin5" to=".U1 > .pin60" />
      <trace name="U_AUX10_U1_05" from=".U_AUX10 > .pin6" to=".U1 > .pin61" />
      <trace name="U_AUX10_U1_06" from=".U_AUX10 > .pin7" to=".U1 > .pin62" />
      <trace name="U_AUX10_U1_07" from=".U_AUX10 > .pin8" to=".U1 > .pin63" />
      <trace name="U_AUX10_U1_08" from=".U_AUX10 > .pin9" to=".U1 > .pin64" />
      <trace from=".U_AUX10 > .pin10" to=".U3 > .pin54" />
      <trace from=".U_AUX10 > .pin11" to=".U3 > .pin55" />
      <trace from=".U_AUX10 > .pin12" to=".U3 > .pin56" />
      <trace from=".U_AUX10 > .pin13" to=".U3 > .pin57" />
      <trace from=".U_AUX10 > .pin14" to=".U3 > .pin58" />
      <trace from=".U_AUX10 > .pin15" to=".U3 > .pin59" />
      <trace from=".U_AUX10 > .pin16" to=".U3 > .pin60" />
      <trace from=".U_AUX10 > .pin17" to=".U3 > .pin61" />
      <trace from=".U_AUX10 > .pin18" to=".U3 > .pin62" />
      <trace from=".U_AUX10 > .pin19" to=".U3 > .pin63" />
      <trace from=".Q11 > .pin1" to=".U3 > .pin64" />
      <trace from=".U_AUX12 > .pin2" to=".U2 > .pin11" />
      <trace from=".U_AUX12 > .pin3" to=".U3 > .pin48" />
      <trace from=".U_AUX12 > .pin4" to=".U1 > .pin49" />
      <trace from=".U_AUX12 > .pin5" to=".U2 > .pin32" />
      <trace from=".U_AUX12 > .pin6" to=".U3 > .pin51" />
      <trace from=".U_AUX12 > .pin7" to=".U1 > .pin52" />
      <trace from=".U_AUX12 > .pin8" to=".U2 > .pin15" />
      <trace from=".U_AUX12 > .pin9" to=".U3 > .pin54" />
      <trace from=".U_AUX12 > .pin10" to=".U1 > .pin58" />
      <trace from=".U_AUX12 > .pin11" to=".U2 > .pin21" />
      <trace from=".U_AUX12 > .pin12" to=".U3 > .pin60" />
      <trace from=".U_AUX12 > .pin13" to=".U1 > .pin61" />
      <trace from=".U_AUX12 > .pin14" to=".U2 > .pin4" />
      <trace from=".U_AUX12 > .pin15" to=".U3 > .pin63" />
      <trace from=".U_AUX12 > .pin16" to=".U1 > .pin64" />
      <trace from=".U_AUX12 > .pin17" to=".U2 > .pin25" />
      <trace from=".U_AUX12 > .pin18" to=".U3 > .pin2" />
      <trace from=".U_AUX12 > .pin19" to=".U1 > .pin3" />
      <trace from=".Q13 > .pin1" to=".U1 > .pin6" />
      <trace name="U_AUX14_U1_01" from=".U_AUX14 > .pin2" to=".U1 > .pin49" />
      <trace from=".U_AUX14 > .pin3" to=".U3 > .pin50" />
      <trace from=".U_AUX14 > .pin4" to=".U2 > .pin27" />
      <trace name="U_AUX14_U1_02" from=".U_AUX14 > .pin5" to=".U1 > .pin52" />
      <trace from=".U_AUX14 > .pin6" to=".U3 > .pin53" />
      <trace from=".U_AUX14 > .pin7" to=".U2 > .pin10" />
      <trace name="U_AUX14_U1_03" from=".U_AUX14 > .pin8" to=".U1 > .pin55" />
      <trace from=".U_AUX14 > .pin9" to=".U3 > .pin56" />
      <trace from=".U_AUX14 > .pin10" to=".U2 > .pin36" />
      <trace name="U_AUX14_U1_04" from=".U_AUX14 > .pin11" to=".U1 > .pin57" />
      <trace from=".U_AUX14 > .pin12" to=".U3 > .pin58" />
      <trace from=".U_AUX14 > .pin13" to=".U2 > .pin19" />
      <trace name="U_AUX14_U1_05" from=".U_AUX14 > .pin14" to=".U1 > .pin60" />
      <trace from=".U_AUX14 > .pin15" to=".U3 > .pin61" />
      <trace from=".Q15 > .pin1" to=".U3 > .pin8" />
      <trace from=".U_AUX16 > .pin2" to=".U1 > .pin51" />
      <trace from=".U_AUX16 > .pin3" to=".U2 > .pin16" />
      <trace from=".U_AUX16 > .pin4" to=".U3 > .pin53" />
      <trace from=".U_AUX16 > .pin5" to=".U1 > .pin54" />
      <trace from=".U_AUX16 > .pin6" to=".U2 > .pin37" />
      <trace from=".U_AUX16 > .pin7" to=".U3 > .pin56" />
      <trace from=".U_AUX17 > .pin2" to=".U1 > .pin52" />
      <trace from=".U_AUX17 > .pin3" to=".U2 > .pin17" />
      <trace from=".U_AUX17 > .pin4" to=".U3 > .pin54" />
      <trace from=".U_AUX17 > .pin5" to=".U1 > .pin55" />
      <trace from=".U_AUX17 > .pin6" to=".U2 > .pin38" />
      <trace from=".U_AUX17 > .pin7" to=".U3 > .pin57" />
      <trace from=".U_AUX17 > .pin8" to=".U1 > .pin58" />
      <trace from=".U_AUX17 > .pin9" to=".U2 > .pin21" />
      <trace from=".U_AUX17 > .pin10" to=".U3 > .pin21" />
      <trace from=".U_AUX17 > .pin11" to=".U1 > .pin22" />
      <trace from=".U_AUX17 > .pin12" to=".U2 > .pin29" />
      <trace from=".U_AUX17 > .pin13" to=".U3 > .pin24" />
      <trace from=".U_AUX17 > .pin14" to=".U1 > .pin25" />
      <trace from=".U_AUX17 > .pin15" to=".U2 > .pin12" />
      <trace from=".U_AUX17 > .pin16" to=".U3 > .pin27" />
      <trace from=".U_AUX17 > .pin17" to=".U1 > .pin28" />
      <trace from=".U_AUX17 > .pin18" to=".U2 > .pin33" />
      <trace from=".U_AUX17 > .pin19" to=".U3 > .pin30" />
      <trace from=".U_AUX17 > .pin20" to=".U1 > .pin52" />
      <trace from=".C_BULK5 > .pin1" to="net.V5" />
      <trace from=".C_BULK5 > .pin2" to="net.GND" />
      <trace from=".C_BULK9 > .pin1" to="net.V5" />
      <trace from=".C_BULK9 > .pin2" to="net.GND" />
    </board>
  )
}
