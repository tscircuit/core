import { A_920_E52A2021S10100 } from "./parts/A_920_E52A2021S10100"
import { HDMI_001_19PCBTP } from "./parts/HDMI_001_19PCBTP"
import { IRF540NPBF } from "./parts/IRF540NPBF"
import { IRF640NSTRLPBF } from "./parts/IRF640NSTRLPBF"
import { RK09K1110077 } from "./parts/RK09K1110077"
import { SP3232EEN_L_TR } from "./parts/SP3232EEN_L_TR"
import { TYPE_C_16PIN_2MD_073_ } from "./parts/TYPE_C_16PIN_2MD_073_"
import { pinLabels } from "./pinLabels"

export default function Example29() {
  return (
    <board
      width={108}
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
        name="U_AUX10_U3"
        routingPhaseIndex={0}
        connections={[
          "U_AUX10_U3_01",
          "U_AUX10_U3_02",
          "U_AUX10_U3_03",
          "U_AUX10_U3_04",
          "U_AUX10_U3_05",
          "U_AUX10_U3_06",
          "U_AUX10_U3_07",
          "U_AUX10_U3_08",
          "U_AUX10_U3_09",
          "U_AUX10_U3_10",
          "U_AUX10_U3_11",
          "U_AUX10_U3_12",
          "U_AUX10_U3_13",
          "U_AUX10_U3_14",
          "U_AUX10_U3_15",
          "U_AUX10_U3_16",
          "U_AUX10_U3_17",
          "U_AUX10_U3_18",
        ]}
      />
      <bus
        name="U_AUX12_U3"
        routingPhaseIndex={0}
        connections={[
          "U_AUX12_U3_01",
          "U_AUX12_U3_02",
          "U_AUX12_U3_03",
          "U_AUX12_U3_04",
          "U_AUX12_U3_05",
          "U_AUX12_U3_06",
        ]}
      />
      <bus
        name="U_AUX13_U3"
        routingPhaseIndex={0}
        connections={[
          "U_AUX13_U3_01",
          "U_AUX13_U3_02",
          "U_AUX13_U3_03",
          "U_AUX13_U3_04",
          "U_AUX13_U3_05",
          "U_AUX13_U3_06",
        ]}
      />
      <bus
        name="U_AUX14_U3"
        routingPhaseIndex={0}
        connections={[
          "U_AUX14_U3_01",
          "U_AUX14_U3_02",
          "U_AUX14_U3_03",
          "U_AUX14_U3_04",
          "U_AUX14_U3_05",
          "U_AUX14_U3_06",
          "U_AUX14_U3_07",
          "U_AUX14_U3_08",
          "U_AUX14_U3_09",
          "U_AUX14_U3_10",
          "U_AUX14_U3_11",
          "U_AUX14_U3_12",
        ]}
      />
      <bus
        name="U_AUX16_U3"
        routingPhaseIndex={0}
        connections={[
          "U_AUX16_U3_01",
          "U_AUX16_U3_02",
          "U_AUX16_U3_03",
          "U_AUX16_U3_04",
          "U_AUX16_U3_05",
          "U_AUX16_U3_06",
          "U_AUX16_U3_07",
          "U_AUX16_U3_08",
          "U_AUX16_U3_09",
          "U_AUX16_U3_10",
          "U_AUX16_U3_11",
          "U_AUX16_U3_12",
          "U_AUX16_U3_13",
          "U_AUX16_U3_14",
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
        pcbX={-37.265}
        pcbY={-27.41}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="RJ1_2"
        pcbX={-37.71}
        pcbY={-25.555}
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
      <TYPE_C_16PIN_2MD_073_
        name="J4"
        pcbX={48.65}
        pcbY={-18.67}
        pcbRotation={90}
        allowOffBoard
      />
      <HDMI_001_19PCBTP
        name="J5"
        pcbX={46.55}
        pcbY={-1.17}
        pcbRotation={90}
        allowOffBoard
      />
      <capacitor
        name="CJ5_1"
        pcbX={37.265}
        pcbY={-2.97}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="RJ5_2"
        pcbX={37.71}
        pcbY={-1.115}
        pcbRotation={270}
        footprint="0402"
        resistance="22R"
      />
      <chip
        name="J6"
        pcbX={49.09}
        pcbY={17.5}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow8_rows2_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <SP3232EEN_L_TR
        name="J7"
        pcbX={-29.54}
        pcbY={38.1}
        pcbRotation={180}
        allowOffBoard
      />
      <chip
        name="J8"
        pcbX={-8.6}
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
        footprint="pinrow10_rows1_p2.56mm"
        pinLabels={pinLabels(10)}
      />
      <A_920_E52A2021S10100
        name="J10"
        pcbX={-21.17}
        pcbY={-38.45}
        allowOffBoard
      />
      <capacitor
        name="CJ10_1"
        pcbX={-24.905}
        pcbY={-33.925}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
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
        pcbX={-9.78}
        pcbY={-34.4}
        footprint="0402"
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
        pcbX={-23.82}
        pcbY={-1.82}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <resistor
        name="R18"
        pcbX={-19.02}
        pcbY={-1.6}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R112"
        pcbX={-16.766}
        pcbY={-1.6}
        pcbRotation={270}
        footprint="0201"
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
        pcbX={-11.676}
        pcbY={13.36}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R116"
        pcbX={-11.66}
        pcbY={-3.156}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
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
        pcbX={9.558}
        pcbY={-3.245}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C23"
        pcbX={18.025}
        pcbY={-1.675}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R28"
        pcbX={20.775}
        pcbY={-3.939}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C211"
        pcbX={24.035}
        pcbY={8.37}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R214"
        pcbX={15.868}
        pcbY={14.035}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C217"
        pcbX={13.84}
        pcbY={13.795}
        footprint="0402"
        capacitance="100nF"
      />
      <chip
        name="U3"
        pcbX={0}
        pcbY={-16}
        footprint="qfp128_w14_h14_p0.4mm"
        pinLabels={pinLabels(128)}
      />
      <capacitor
        name="C35"
        pcbX={11.655}
        pcbY={-23.525}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R38"
        pcbX={-6.975}
        pcbY={-4.657}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C39"
        pcbX={12.1}
        pcbY={-18.025}
        footprint="0603"
        capacitance="100nF"
      />
      <capacitor
        name="C313"
        pcbX={11.655}
        pcbY={-13.525}
        footprint="0402"
        capacitance="100nF"
      />
      <capacitor
        name="C315"
        pcbX={-11.655}
        pcbY={-9.025}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <capacitor
        name="C317"
        pcbX={11.435}
        pcbY={-9.025}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R22"
        pcbX={8.09}
        pcbY={6}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R24"
        pcbX={19.45}
        pcbY={13.825}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C31"
        pcbX={0}
        pcbY={-5.05}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R32"
        pcbX={-11.53}
        pcbY={-16}
        footprint="0402"
        resistance="10k"
      />
      <chip
        name="Q1"
        pcbX={21.688}
        pcbY={-15.226}
        pcbRotation={90}
        footprint="to220"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA1_1"
        pcbX={14.678}
        pcbY={-10.067}
        pcbRotation={270}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="CA1_2"
        pcbX={16.698}
        pcbY={-9.287}
        pcbRotation={90}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="Q2"
        pcbX={-17.965}
        pcbY={24.729}
        pcbRotation={180}
        footprint="sot223"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA2_1"
        pcbX={-11.55}
        pcbY={31.529}
        footprint="0603"
        capacitance="1uF"
      />
      <resistor
        name="RA2_2"
        pcbX={-10.539}
        pcbY={28.159}
        pcbRotation={180}
        footprint="0201"
        resistance="4.7k"
      />
      <IRF540NPBF name="Q3" pcbX={-33.967} pcbY={1.053} pcbRotation={270} />
      <resistor
        name="RA3_1"
        pcbX={-40.401}
        pcbY={6.718}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <IRF640NSTRLPBF name="Q4" pcbX={13.989} pcbY={22.016} />
      <capacitor
        name="CA4_1"
        pcbX={11.559}
        pcbY={28.726}
        footprint="0201"
        capacitance="1uF"
      />
      <resistor
        name="RA4_2"
        pcbX={7.574}
        pcbY={29.434}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="C_BULK5"
        pcbX={-20.92}
        pcbY={-9.595}
        pcbRotation={90}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX6"
        pcbX={28.073}
        pcbY={0.767}
        pcbRotation={180}
        footprint="pushbutton_6x6"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA6_1"
        pcbX={30.648}
        pcbY={-6.483}
        pcbRotation={180}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX7"
        pcbX={-20.386}
        pcbY={-20.086}
        pcbRotation={270}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA7_1"
        pcbX={-14.352}
        pcbY={-18.371}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="Q8"
        pcbX={-30.889}
        pcbY={18.524}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA8_1"
        pcbX={-36.459}
        pcbY={20.414}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="RA8_2"
        pcbX={-30.469}
        pcbY={15.259}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="C_BULK9"
        pcbX={32.001}
        pcbY={21.616}
        pcbRotation={90}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX10"
        pcbX={31.56}
        pcbY={-23.938}
        pcbRotation={180}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA10_1"
        pcbX={27.656}
        pcbY={-28.148}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX11"
        pcbX={-27.659}
        pcbY={25.528}
        pcbRotation={270}
        footprint="qfn20_w5_h5_p0.65mm_pl0.6mm_thermalpad2x2"
        pinLabels={{ ...pinLabels(20), pin21: "thermalpad" }}
      />
      <resistor
        name="RA11_1"
        pcbX={-32.016}
        pcbY={22.194}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX12"
        pcbX={39.108}
        pcbY={-33.888}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <capacitor
        name="CA12_1"
        pcbX={33.124}
        pcbY={-35.648}
        pcbRotation={180}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX13"
        pcbX={46.106}
        pcbY={35.716}
        pcbRotation={90}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA13_1"
        pcbX={45.096}
        pcbY={40.916}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX14"
        pcbX={-2.852}
        pcbY={11.03}
        pcbRotation={180}
        footprint="soic14_w3.9mm_p1.27mm"
        pinLabels={pinLabels(14)}
      />
      <capacitor
        name="CA14_1"
        pcbX={-1.442}
        pcbY={18.18}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX15"
        pcbX={-3.108}
        pcbY={28.712}
        pcbRotation={270}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA15_1"
        pcbX={-8}
        pcbY={30.702}
        footprint="0201"
        resistance="4.7k"
      />
      <capacitor
        name="CA15_2"
        pcbX={-1.482}
        pcbY={22.793}
        pcbRotation={90}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX16"
        pcbX={-31.499}
        pcbY={-23.795}
        footprint="soic16_w3.9mm_p1.27mm"
        pinLabels={pinLabels(16)}
      />
      <capacitor
        name="CA16_1"
        pcbX={-27.189}
        pcbY={-27.937}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX17"
        pcbX={3.711}
        pcbY={0.712}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA17_1"
        pcbX={4.23}
        pcbY={-3.498}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="Q18"
        pcbX={-34.816}
        pcbY={-9.848}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA18_1"
        pcbX={-31.011}
        pcbY={-13.948}
        footprint="0603"
        capacitance="1uF"
      />
      <resistor
        name="RA18_2"
        pcbX={-30.449}
        pcbY={-12.628}
        footprint="0201"
        resistance="4.7k"
      />
      <capacitor
        name="CA18_3"
        pcbX={-30.931}
        pcbY={-9.659}
        pcbRotation={270}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX19"
        pcbX={31.827}
        pcbY={-16.596}
        pcbRotation={270}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA19_1"
        pcbX={37.861}
        pcbY={-14.881}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX20"
        pcbX={-3.606}
        pcbY={0.748}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <capacitor
        name="CA20_1"
        pcbX={-7.916}
        pcbY={3.315}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX21"
        pcbX={49.267}
        pcbY={-37.546}
        pcbRotation={90}
        footprint="tssop16_w4_p0.65mm"
        pinLabels={pinLabels(16)}
      />
      <resistor
        name="RA21_1"
        pcbX={50.52}
        pcbY={-32.071}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />

      <trace from=".J1 > .pin1" to=".CJ1_1 > .pin1" />
      <trace from=".CJ1_1 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin2" to=".RJ1_2 > .pin1" />
      <trace from=".RJ1_2 > .pin2" to="net.GND" />
      <trace from=".J5 > .pin1" to=".CJ5_1 > .pin1" />
      <trace from=".CJ5_1 > .pin2" to="net.GND" />
      <trace from=".J5 > .pin2" to=".RJ5_2 > .pin1" />
      <trace from=".RJ5_2 > .pin2" to="net.GND" />
      <trace from=".J10 > .pin1" to=".CJ10_1 > .pin1" />
      <trace from=".CJ10_1 > .pin2" to="net.GND" />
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
      <trace from=".U1 > .pin12" to=".R112 > .pin1" />
      <trace from=".R112 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin13" to=".C113 > .pin1" />
      <trace from=".C113 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin15" to=".C115 > .pin1" />
      <trace from=".C115 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin16" to=".R116 > .pin1" />
      <trace from=".R116 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin1" to=".C21 > .pin1" />
      <trace from=".C21 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin3" to=".C23 > .pin1" />
      <trace from=".C23 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin8" to=".R28 > .pin1" />
      <trace from=".R28 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin11" to=".C211 > .pin1" />
      <trace from=".C211 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin14" to=".R214 > .pin1" />
      <trace from=".R214 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin17" to=".C217 > .pin1" />
      <trace from=".C217 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin5" to=".C35 > .pin1" />
      <trace from=".C35 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin8" to=".R38 > .pin1" />
      <trace from=".R38 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin9" to=".C39 > .pin1" />
      <trace from=".C39 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin13" to=".C313 > .pin1" />
      <trace from=".C313 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin15" to=".C315 > .pin1" />
      <trace from=".C315 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin17" to=".C317 > .pin1" />
      <trace from=".C317 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin2" to=".R22 > .pin1" />
      <trace from=".R22 > .pin2" to="net.GND" />
      <trace from=".U2 > .pin4" to=".R24 > .pin1" />
      <trace from=".R24 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin1" to=".C31 > .pin1" />
      <trace from=".C31 > .pin2" to="net.GND" />
      <trace from=".U3 > .pin2" to=".R32 > .pin1" />
      <trace from=".R32 > .pin2" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".RA1_1 > .pin1" />
      <trace from=".RA1_1 > .pin2" to="net.GND" />
      <trace from=".Q1 > .pin2" to=".CA1_2 > .pin1" />
      <trace from=".CA1_2 > .pin2" to="net.GND" />
      <trace from=".Q2 > .pin1" to=".CA2_1 > .pin1" />
      <trace from=".CA2_1 > .pin2" to="net.GND" />
      <trace from=".Q2 > .pin2" to=".RA2_2 > .pin1" />
      <trace from=".RA2_2 > .pin2" to="net.GND" />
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
      <trace from=".Q8 > .pin2" to=".RA8_2 > .pin1" />
      <trace from=".RA8_2 > .pin2" to="net.GND" />
      <trace from=".U_AUX10 > .pin1" to=".CA10_1 > .pin1" />
      <trace from=".CA10_1 > .pin2" to="net.GND" />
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
      <trace from=".U_AUX16 > .pin1" to=".CA16_1 > .pin1" />
      <trace from=".CA16_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX17 > .pin1" to=".RA17_1 > .pin1" />
      <trace from=".RA17_1 > .pin2" to="net.GND" />
      <trace from=".Q18 > .pin1" to=".CA18_1 > .pin1" />
      <trace from=".CA18_1 > .pin2" to="net.GND" />
      <trace from=".Q18 > .pin2" to=".RA18_2 > .pin1" />
      <trace from=".RA18_2 > .pin2" to="net.GND" />
      <trace from=".Q18 > .pin3" to=".CA18_3 > .pin1" />
      <trace from=".CA18_3 > .pin2" to="net.GND" />
      <trace from=".U_AUX19 > .pin1" to=".RA19_1 > .pin1" />
      <trace from=".RA19_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX20 > .pin1" to=".CA20_1 > .pin1" />
      <trace from=".CA20_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX21 > .pin1" to=".RA21_1 > .pin1" />
      <trace from=".RA21_1 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin18" to="net.V5" />
      <trace from=".J1 > .pin17" to="net.GND" />
      <trace from=".J1 > .pin20" to="net.GND" />
      <trace from=".J1 > .pin21" to="net.GND" />
      <trace from=".J1 > .pin22" to="net.GND" />
      <trace from=".J1 > .pin23" to="net.GND" />
      <trace name="J1_U1_01" from=".J1 > .pin1" to=".U1 > .pin17" />
      <trace name="J1_U1_02" from=".J1 > .pin2" to=".U1 > .pin18" />
      <trace name="J1_U1_03" from=".J1 > .pin3" to=".U1 > .pin19" />
      <trace name="J1_U1_04" from=".J1 > .pin4" to=".U1 > .pin20" />
      <trace name="J1_U1_05" from=".J1 > .pin5" to=".U1 > .pin21" />
      <trace name="J1_U1_06" from=".J1 > .pin6" to=".U1 > .pin22" />
      <trace name="J1_U1_07" from=".J1 > .pin7" to=".U1 > .pin23" />
      <trace name="J1_U1_08" from=".J1 > .pin8" to=".U1 > .pin24" />
      <trace name="J1_U1_09" from=".J1 > .pin9" to=".U1 > .pin25" />
      <trace name="J1_U1_10" from=".J1 > .pin10" to=".U1 > .pin26" />
      <trace name="J1_U1_11" from=".J1 > .pin11" to=".U1 > .pin27" />
      <trace name="J1_U1_12" from=".J1 > .pin12" to=".U1 > .pin28" />
      <trace name="J1_U1_13" from=".J1 > .pin13" to=".U1 > .pin29" />
      <trace name="J1_U1_14" from=".J1 > .pin14" to=".U1 > .pin30" />
      <trace name="J1_U1_15" from=".J1 > .pin15" to=".U1 > .pin31" />
      <trace name="J1_U1_16" from=".J1 > .pin16" to=".U1 > .pin32" />
      <trace name="J1_U1_17" from=".J1 > .pin19" to=".U1 > .pin33" />
      <trace from=".J2 > .pin1" to="net.V5" />
      <trace from=".J2 > .pin12" to="net.GND" />
      <trace name="J2_U1_01" from=".J2 > .pin2" to=".U1 > .pin34" />
      <trace name="J2_U1_02" from=".J2 > .pin3" to=".U1 > .pin35" />
      <trace name="J2_U1_03" from=".J2 > .pin4" to=".U1 > .pin36" />
      <trace name="J2_U1_04" from=".J2 > .pin5" to=".U1 > .pin37" />
      <trace name="J2_U1_05" from=".J2 > .pin6" to=".U1 > .pin38" />
      <trace name="J2_U2_01" from=".J2 > .pin7" to=".U2 > .pin18" />
      <trace name="J2_U2_02" from=".J2 > .pin8" to=".U2 > .pin19" />
      <trace name="J2_U2_03" from=".J2 > .pin9" to=".U2 > .pin20" />
      <trace name="J2_U2_04" from=".J2 > .pin10" to=".U2 > .pin21" />
      <trace name="J2_U2_05" from=".J2 > .pin11" to=".U2 > .pin22" />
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
      <trace name="J4_U2_01" from=".J4 > .pin19" to=".U2 > .pin23" />
      <trace name="J4_U2_02" from=".J4 > .pin20" to=".U2 > .pin24" />
      <trace name="J4_U2_03" from=".J4 > .pin21" to=".U2 > .pin25" />
      <trace name="J4_U2_04" from=".J4 > .pin22" to=".U2 > .pin26" />
      <trace name="J4_U2_05" from=".J4 > .pin23" to=".U2 > .pin27" />
      <trace name="J4_U2_06" from=".J4 > .pin24" to=".U2 > .pin28" />
      <trace name="J4_U2_07" from=".J4 > .pin25" to=".U2 > .pin29" />
      <trace name="J4_U2_08" from=".J4 > .pin26" to=".U2 > .pin30" />
      <trace from=".J5 > .pin18" to="net.V5" />
      <trace from=".J5 > .pin17" to="net.GND" />
      <trace from=".J5 > .pin20" to="net.GND" />
      <trace from=".J5 > .pin21" to="net.GND" />
      <trace from=".J5 > .pin22" to="net.GND" />
      <trace from=".J5 > .pin23" to="net.GND" />
      <trace name="J5_U2_01" from=".J5 > .pin1" to=".U2 > .pin31" />
      <trace name="J5_U2_02" from=".J5 > .pin2" to=".U2 > .pin32" />
      <trace name="J5_U2_03" from=".J5 > .pin3" to=".U2 > .pin33" />
      <trace name="J5_U2_04" from=".J5 > .pin4" to=".U2 > .pin34" />
      <trace name="J5_U2_05" from=".J5 > .pin5" to=".U2 > .pin35" />
      <trace name="J5_U2_06" from=".J5 > .pin6" to=".U2 > .pin36" />
      <trace name="J5_U2_07" from=".J5 > .pin7" to=".U2 > .pin37" />
      <trace name="J5_U2_08" from=".J5 > .pin8" to=".U2 > .pin38" />
      <trace name="J5_U2_09" from=".J5 > .pin9" to=".U2 > .pin39" />
      <trace name="J5_U2_10" from=".J5 > .pin10" to=".U2 > .pin40" />
      <trace name="J5_U2_11" from=".J5 > .pin11" to=".U2 > .pin41" />
      <trace name="J5_U2_12" from=".J5 > .pin12" to=".U2 > .pin42" />
      <trace name="J5_U2_13" from=".J5 > .pin13" to=".U2 > .pin43" />
      <trace name="J5_U2_14" from=".J5 > .pin14" to=".U2 > .pin44" />
      <trace name="J5_U2_15" from=".J5 > .pin15" to=".U2 > .pin45" />
      <trace name="J5_U2_16" from=".J5 > .pin16" to=".U2 > .pin46" />
      <trace name="J5_U2_17" from=".J5 > .pin19" to=".U2 > .pin47" />
      <trace from=".J6 > .pin1" to="net.V5" />
      <trace from=".J6 > .pin8" to="net.GND" />
      <trace name="J6_U2_01" from=".J6 > .pin2" to=".U2 > .pin5" />
      <trace name="J6_U2_02" from=".J6 > .pin3" to=".U2 > .pin6" />
      <trace name="J6_U2_03" from=".J6 > .pin4" to=".U2 > .pin7" />
      <trace name="J6_U3_01" from=".J6 > .pin5" to=".U3 > .pin10" />
      <trace name="J6_U3_02" from=".J6 > .pin6" to=".U3 > .pin11" />
      <trace name="J6_U3_03" from=".J6 > .pin7" to=".U3 > .pin12" />
      <trace from=".J7 > .pin16" to="net.V5" />
      <trace from=".J7 > .pin15" to="net.GND" />
      <trace from=".J7 > .pin1" to=".U1 > .pin35" />
      <trace from=".J7 > .pin2" to=".U1 > .pin36" />
      <trace from=".J7 > .pin3" to=".U1 > .pin37" />
      <trace from=".J7 > .pin4" to=".U1 > .pin38" />
      <trace from=".J7 > .pin5" to=".U1 > .pin39" />
      <trace from=".J7 > .pin6" to=".U1 > .pin40" />
      <trace from=".J7 > .pin7" to=".U1 > .pin41" />
      <trace from=".J7 > .pin8" to=".U1 > .pin42" />
      <trace from=".J7 > .pin9" to=".U1 > .pin43" />
      <trace from=".J7 > .pin10" to=".U1 > .pin44" />
      <trace from=".J7 > .pin11" to=".U1 > .pin45" />
      <trace from=".J7 > .pin12" to=".U1 > .pin46" />
      <trace from=".J7 > .pin13" to=".U1 > .pin47" />
      <trace from=".J7 > .pin14" to=".U1 > .pin48" />
      <trace from=".J8 > .pin1" to="net.V5" />
      <trace from=".J8 > .pin8" to="net.GND" />
      <trace name="J8_U1_01" from=".J8 > .pin2" to=".U1 > .pin5" />
      <trace name="J8_U1_02" from=".J8 > .pin3" to=".U1 > .pin6" />
      <trace name="J8_U1_03" from=".J8 > .pin4" to=".U1 > .pin7" />
      <trace name="J8_U1_04" from=".J8 > .pin5" to=".U1 > .pin8" />
      <trace name="J8_U1_05" from=".J8 > .pin6" to=".U1 > .pin9" />
      <trace name="J8_U1_06" from=".J8 > .pin7" to=".U1 > .pin10" />
      <trace from=".J9 > .pin1" to="net.V5" />
      <trace from=".J9 > .pin10" to="net.GND" />
      <trace name="J9_U2_01" from=".J9 > .pin2" to=".U2 > .pin9" />
      <trace name="J9_U2_02" from=".J9 > .pin3" to=".U2 > .pin10" />
      <trace name="J9_U2_03" from=".J9 > .pin4" to=".U2 > .pin11" />
      <trace name="J9_U2_04" from=".J9 > .pin5" to=".U2 > .pin12" />
      <trace name="J9_U2_05" from=".J9 > .pin6" to=".U2 > .pin13" />
      <trace name="J9_U2_06" from=".J9 > .pin7" to=".U2 > .pin14" />
      <trace name="J9_U2_07" from=".J9 > .pin8" to=".U2 > .pin15" />
      <trace name="J9_U2_08" from=".J9 > .pin9" to=".U2 > .pin16" />
      <trace from=".J10 > .pin1" to="net.V5" />
      <trace from=".J10 > .pin5" to="net.GND" />
      <trace from=".J10 > .pin6" to="net.GND" />
      <trace from=".J10 > .pin7" to="net.GND" />
      <trace from=".J10 > .pin8" to="net.GND" />
      <trace from=".J10 > .pin9" to="net.GND" />
      <trace name="J10_U3_01" from=".J10 > .pin2" to=".U3 > .pin18" />
      <trace name="J10_U3_02" from=".J10 > .pin3" to=".U3 > .pin19" />
      <trace name="J10_U3_03" from=".J10 > .pin4" to=".U3 > .pin20" />
      <trace from=".J11 > .pin1" to="net.V5" />
      <trace from=".J11 > .pin4" to="net.GND" />
      <trace from=".J11 > .pin2" to=".U3 > .pin3" />
      <trace from=".J11 > .pin3" to=".U3 > .pin4" />
      <trace from=".J12 > .pin1" to="net.V5" />
      <trace from=".J12 > .pin3" to="net.GND" />
      <trace from=".J12 > .pin4" to="net.GND" />
      <trace from=".J12 > .pin5" to="net.GND" />
      <trace from=".J12 > .pin2" to=".U3 > .pin6" />
      <trace from=".J13 > .pin1" to="net.V5" />
      <trace from=".J13 > .pin8" to="net.GND" />
      <trace name="J13_U3_01" from=".J13 > .pin2" to=".U3 > .pin21" />
      <trace name="J13_U3_02" from=".J13 > .pin3" to=".U3 > .pin22" />
      <trace name="J13_U3_03" from=".J13 > .pin4" to=".U3 > .pin23" />
      <trace name="J13_U3_04" from=".J13 > .pin5" to=".U3 > .pin24" />
      <trace name="J13_U3_05" from=".J13 > .pin6" to=".U3 > .pin25" />
      <trace name="J13_U3_06" from=".J13 > .pin7" to=".U3 > .pin26" />
      <trace from=".U_AUX14 > .pin2" to="net.SDA" />
      <trace from=".U_AUX14 > .pin3" to="net.SCL" />
      <trace from=".U_AUX15 > .pin3" to="net.SDA" />
      <trace from=".U_AUX15 > .pin4" to="net.SCL" />
      <trace from=".U_AUX16 > .pin2" to="net.SDA" />
      <trace from=".U_AUX16 > .pin3" to="net.SCL" />
      <trace from=".U_AUX19 > .pin2" to="net.SDA" />
      <trace from=".U_AUX19 > .pin3" to="net.SCL" />
      <trace from=".U1 > .pin1" to="net.SDA" />
      <trace from=".U1 > .pin2" to="net.SCL" />
      <trace from=".U2 > .pin47" to="net.SDA" />
      <trace from=".U2 > .pin48" to="net.SCL" />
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
      <trace from=".Q8 > .pin2" to="net.V5" />
      <trace from=".Q8 > .pin3" to="net.GND" />
      <trace from=".U_AUX10 > .pin1" to="net.V5" />
      <trace from=".U_AUX10 > .pin20" to="net.GND" />
      <trace from=".U_AUX11 > .pin1" to="net.V5" />
      <trace from=".U_AUX11 > .pin21" to="net.GND" />
      <trace from=".U_AUX12 > .pin1" to="net.V5" />
      <trace from=".U_AUX12 > .pin8" to="net.GND" />
      <trace from=".U_AUX13 > .pin1" to="net.V5" />
      <trace from=".U_AUX13 > .pin8" to="net.GND" />
      <trace from=".U_AUX14 > .pin1" to="net.V5" />
      <trace from=".U_AUX14 > .pin14" to="net.GND" />
      <trace from=".U_AUX15 > .pin1" to="net.V5" />
      <trace from=".U_AUX15 > .pin8" to="net.GND" />
      <trace from=".U_AUX16 > .pin1" to="net.V5" />
      <trace from=".U_AUX16 > .pin16" to="net.GND" />
      <trace from=".U_AUX17 > .pin1" to="net.V5" />
      <trace from=".U_AUX17 > .pin20" to="net.GND" />
      <trace from=".Q18 > .pin2" to="net.V5" />
      <trace from=".Q18 > .pin3" to="net.GND" />
      <trace from=".U_AUX19 > .pin1" to="net.V5" />
      <trace from=".U_AUX19 > .pin8" to="net.GND" />
      <trace from=".U_AUX20 > .pin1" to="net.V5" />
      <trace from=".U_AUX20 > .pin8" to="net.GND" />
      <trace from=".U_AUX21 > .pin1" to="net.V5" />
      <trace from=".U_AUX21 > .pin16" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".U3 > .pin7" />
      <trace from=".Q2 > .pin1" to=".U1 > .pin11" />
      <trace from=".Q3 > .pin1" to=".U1 > .pin14" />
      <trace from=".Q4 > .pin1" to=".U3 > .pin14" />
      <trace from=".U_AUX6 > .pin2" to=".U3 > .pin16" />
      <trace from=".U_AUX6 > .pin3" to=".U3 > .pin27" />
      <trace from=".U_AUX7 > .pin2" to=".U3 > .pin28" />
      <trace from=".U_AUX7 > .pin3" to=".U3 > .pin29" />
      <trace from=".U_AUX7 > .pin4" to=".U3 > .pin30" />
      <trace from=".U_AUX7 > .pin5" to=".U3 > .pin31" />
      <trace from=".U_AUX7 > .pin6" to=".U3 > .pin32" />
      <trace from=".U_AUX7 > .pin7" to=".U3 > .pin33" />
      <trace from=".Q8 > .pin1" to=".U3 > .pin34" />
      <trace name="U_AUX10_U3_01" from=".U_AUX10 > .pin2" to=".U3 > .pin35" />
      <trace name="U_AUX10_U3_02" from=".U_AUX10 > .pin3" to=".U3 > .pin36" />
      <trace name="U_AUX10_U3_03" from=".U_AUX10 > .pin4" to=".U3 > .pin37" />
      <trace name="U_AUX10_U3_04" from=".U_AUX10 > .pin5" to=".U3 > .pin38" />
      <trace name="U_AUX10_U3_05" from=".U_AUX10 > .pin6" to=".U3 > .pin39" />
      <trace name="U_AUX10_U3_06" from=".U_AUX10 > .pin7" to=".U3 > .pin40" />
      <trace name="U_AUX10_U3_07" from=".U_AUX10 > .pin8" to=".U3 > .pin41" />
      <trace name="U_AUX10_U3_08" from=".U_AUX10 > .pin9" to=".U3 > .pin42" />
      <trace name="U_AUX10_U3_09" from=".U_AUX10 > .pin10" to=".U3 > .pin43" />
      <trace name="U_AUX10_U3_10" from=".U_AUX10 > .pin11" to=".U3 > .pin44" />
      <trace name="U_AUX10_U3_11" from=".U_AUX10 > .pin12" to=".U3 > .pin45" />
      <trace name="U_AUX10_U3_12" from=".U_AUX10 > .pin13" to=".U3 > .pin46" />
      <trace name="U_AUX10_U3_13" from=".U_AUX10 > .pin14" to=".U3 > .pin47" />
      <trace name="U_AUX10_U3_14" from=".U_AUX10 > .pin15" to=".U3 > .pin48" />
      <trace name="U_AUX10_U3_15" from=".U_AUX10 > .pin16" to=".U3 > .pin49" />
      <trace name="U_AUX10_U3_16" from=".U_AUX10 > .pin17" to=".U3 > .pin50" />
      <trace name="U_AUX10_U3_17" from=".U_AUX10 > .pin18" to=".U3 > .pin51" />
      <trace name="U_AUX10_U3_18" from=".U_AUX10 > .pin19" to=".U3 > .pin52" />
      <trace from=".U_AUX11 > .pin2" to=".U3 > .pin53" />
      <trace from=".U_AUX11 > .pin3" to=".U3 > .pin54" />
      <trace from=".U_AUX11 > .pin4" to=".U3 > .pin55" />
      <trace from=".U_AUX11 > .pin5" to=".U3 > .pin56" />
      <trace from=".U_AUX11 > .pin6" to=".U3 > .pin57" />
      <trace from=".U_AUX11 > .pin7" to=".U3 > .pin58" />
      <trace from=".U_AUX11 > .pin8" to=".U3 > .pin59" />
      <trace from=".U_AUX11 > .pin9" to=".U3 > .pin60" />
      <trace from=".U_AUX11 > .pin10" to=".U3 > .pin61" />
      <trace from=".U_AUX11 > .pin11" to=".U3 > .pin62" />
      <trace from=".U_AUX11 > .pin12" to=".U3 > .pin63" />
      <trace from=".U_AUX11 > .pin13" to=".U3 > .pin64" />
      <trace from=".U_AUX11 > .pin14" to=".U3 > .pin65" />
      <trace from=".U_AUX11 > .pin15" to=".U3 > .pin66" />
      <trace from=".U_AUX11 > .pin16" to=".U3 > .pin67" />
      <trace from=".U_AUX11 > .pin17" to=".U3 > .pin68" />
      <trace from=".U_AUX11 > .pin18" to=".U3 > .pin69" />
      <trace from=".U_AUX11 > .pin19" to=".U3 > .pin70" />
      <trace from=".U_AUX11 > .pin20" to=".U3 > .pin71" />
      <trace name="U_AUX12_U3_01" from=".U_AUX12 > .pin2" to=".U3 > .pin72" />
      <trace name="U_AUX12_U3_02" from=".U_AUX12 > .pin3" to=".U3 > .pin73" />
      <trace name="U_AUX12_U3_03" from=".U_AUX12 > .pin4" to=".U3 > .pin74" />
      <trace name="U_AUX12_U3_04" from=".U_AUX12 > .pin5" to=".U3 > .pin75" />
      <trace name="U_AUX12_U3_05" from=".U_AUX12 > .pin6" to=".U3 > .pin76" />
      <trace name="U_AUX12_U3_06" from=".U_AUX12 > .pin7" to=".U3 > .pin77" />
      <trace name="U_AUX13_U3_01" from=".U_AUX13 > .pin2" to=".U3 > .pin78" />
      <trace name="U_AUX13_U3_02" from=".U_AUX13 > .pin3" to=".U3 > .pin79" />
      <trace name="U_AUX13_U3_03" from=".U_AUX13 > .pin4" to=".U3 > .pin80" />
      <trace name="U_AUX13_U3_04" from=".U_AUX13 > .pin5" to=".U3 > .pin81" />
      <trace name="U_AUX13_U3_05" from=".U_AUX13 > .pin6" to=".U3 > .pin82" />
      <trace name="U_AUX13_U3_06" from=".U_AUX13 > .pin7" to=".U3 > .pin83" />
      <trace name="U_AUX14_U3_01" from=".U_AUX14 > .pin2" to=".U3 > .pin84" />
      <trace name="U_AUX14_U3_02" from=".U_AUX14 > .pin3" to=".U3 > .pin85" />
      <trace name="U_AUX14_U3_03" from=".U_AUX14 > .pin4" to=".U3 > .pin86" />
      <trace name="U_AUX14_U3_04" from=".U_AUX14 > .pin5" to=".U3 > .pin87" />
      <trace name="U_AUX14_U3_05" from=".U_AUX14 > .pin6" to=".U3 > .pin88" />
      <trace name="U_AUX14_U3_06" from=".U_AUX14 > .pin7" to=".U3 > .pin89" />
      <trace name="U_AUX14_U3_07" from=".U_AUX14 > .pin8" to=".U3 > .pin90" />
      <trace name="U_AUX14_U3_08" from=".U_AUX14 > .pin9" to=".U3 > .pin91" />
      <trace name="U_AUX14_U3_09" from=".U_AUX14 > .pin10" to=".U3 > .pin92" />
      <trace name="U_AUX14_U3_10" from=".U_AUX14 > .pin11" to=".U3 > .pin93" />
      <trace name="U_AUX14_U3_11" from=".U_AUX14 > .pin12" to=".U3 > .pin94" />
      <trace name="U_AUX14_U3_12" from=".U_AUX14 > .pin13" to=".U3 > .pin95" />
      <trace from=".U_AUX15 > .pin2" to=".U3 > .pin96" />
      <trace from=".U_AUX15 > .pin3" to=".U3 > .pin97" />
      <trace from=".U_AUX15 > .pin4" to=".U3 > .pin98" />
      <trace from=".U_AUX15 > .pin5" to=".U3 > .pin99" />
      <trace from=".U_AUX15 > .pin6" to=".U3 > .pin100" />
      <trace from=".U_AUX15 > .pin7" to=".U3 > .pin101" />
      <trace name="U_AUX16_U3_01" from=".U_AUX16 > .pin2" to=".U3 > .pin102" />
      <trace name="U_AUX16_U3_02" from=".U_AUX16 > .pin3" to=".U3 > .pin103" />
      <trace name="U_AUX16_U3_03" from=".U_AUX16 > .pin4" to=".U3 > .pin104" />
      <trace name="U_AUX16_U3_04" from=".U_AUX16 > .pin5" to=".U3 > .pin105" />
      <trace name="U_AUX16_U3_05" from=".U_AUX16 > .pin6" to=".U3 > .pin106" />
      <trace name="U_AUX16_U3_06" from=".U_AUX16 > .pin7" to=".U3 > .pin107" />
      <trace name="U_AUX16_U3_07" from=".U_AUX16 > .pin8" to=".U3 > .pin108" />
      <trace name="U_AUX16_U3_08" from=".U_AUX16 > .pin9" to=".U3 > .pin109" />
      <trace name="U_AUX16_U3_09" from=".U_AUX16 > .pin10" to=".U3 > .pin110" />
      <trace name="U_AUX16_U3_10" from=".U_AUX16 > .pin11" to=".U3 > .pin111" />
      <trace name="U_AUX16_U3_11" from=".U_AUX16 > .pin12" to=".U3 > .pin112" />
      <trace name="U_AUX16_U3_12" from=".U_AUX16 > .pin13" to=".U3 > .pin113" />
      <trace name="U_AUX16_U3_13" from=".U_AUX16 > .pin14" to=".U3 > .pin114" />
      <trace name="U_AUX16_U3_14" from=".U_AUX16 > .pin15" to=".U3 > .pin115" />
      <trace from=".U_AUX17 > .pin2" to=".U3 > .pin116" />
      <trace from=".U_AUX17 > .pin3" to=".U3 > .pin117" />
      <trace from=".U_AUX17 > .pin4" to=".U3 > .pin118" />
      <trace from=".U_AUX17 > .pin5" to=".U3 > .pin119" />
      <trace from=".U_AUX17 > .pin6" to=".U3 > .pin120" />
      <trace from=".U_AUX17 > .pin7" to=".U3 > .pin121" />
      <trace from=".U_AUX17 > .pin8" to=".U3 > .pin122" />
      <trace from=".U_AUX17 > .pin9" to=".U3 > .pin123" />
      <trace from=".U_AUX17 > .pin10" to=".U3 > .pin124" />
      <trace from=".U_AUX17 > .pin11" to=".U3 > .pin125" />
      <trace from=".U_AUX17 > .pin12" to=".U3 > .pin126" />
      <trace from=".U_AUX17 > .pin13" to=".U3 > .pin127" />
      <trace from=".U_AUX17 > .pin14" to=".U3 > .pin128" />
      <trace from=".U_AUX17 > .pin15" to=".U3 > .pin26" />
      <trace from=".U_AUX17 > .pin16" to=".U2 > .pin27" />
      <trace from=".U_AUX17 > .pin17" to=".U1 > .pin28" />
      <trace from=".U_AUX17 > .pin18" to=".U3 > .pin29" />
      <trace from=".U_AUX17 > .pin19" to=".U2 > .pin30" />
      <trace from=".Q18 > .pin1" to=".U3 > .pin11" />
      <trace from=".U_AUX19 > .pin2" to=".U2 > .pin38" />
      <trace from=".U_AUX19 > .pin3" to=".U1 > .pin39" />
      <trace from=".U_AUX19 > .pin4" to=".U3 > .pin56" />
      <trace from=".U_AUX19 > .pin5" to=".U2 > .pin41" />
      <trace from=".U_AUX19 > .pin6" to=".U1 > .pin42" />
      <trace from=".U_AUX19 > .pin7" to=".U3 > .pin59" />
      <trace from=".U_AUX20 > .pin2" to=".U2 > .pin28" />
      <trace from=".U_AUX20 > .pin3" to=".U3 > .pin77" />
      <trace from=".U_AUX20 > .pin4" to=".U1 > .pin30" />
      <trace from=".U_AUX20 > .pin5" to=".U2 > .pin31" />
      <trace from=".U_AUX20 > .pin6" to=".U3 > .pin80" />
      <trace from=".U_AUX20 > .pin7" to=".U1 > .pin33" />
      <trace from=".U_AUX21 > .pin2" to=".U2 > .pin29" />
      <trace from=".U_AUX21 > .pin3" to=".U3 > .pin14" />
      <trace from=".U_AUX21 > .pin4" to=".U1 > .pin31" />
      <trace from=".U_AUX21 > .pin5" to=".U2 > .pin32" />
      <trace from=".U_AUX21 > .pin6" to=".U3 > .pin17" />
      <trace from=".U_AUX21 > .pin7" to=".U1 > .pin34" />
      <trace from=".U_AUX21 > .pin8" to=".U2 > .pin35" />
      <trace from=".U_AUX21 > .pin9" to=".U3 > .pin20" />
      <trace from=".U_AUX21 > .pin10" to=".U1 > .pin44" />
      <trace from=".U_AUX21 > .pin11" to=".U2 > .pin45" />
      <trace from=".U_AUX21 > .pin12" to=".U3 > .pin94" />
      <trace from=".U_AUX21 > .pin13" to=".U1 > .pin47" />
      <trace from=".U_AUX21 > .pin14" to=".U2 > .pin48" />
      <trace from=".U_AUX21 > .pin15" to=".U3 > .pin97" />
      <trace from=".C_BULK5 > .pin1" to="net.V5" />
      <trace from=".C_BULK5 > .pin2" to="net.GND" />
      <trace from=".C_BULK9 > .pin1" to="net.V5" />
      <trace from=".C_BULK9 > .pin2" to="net.GND" />
    </board>
  )
}
