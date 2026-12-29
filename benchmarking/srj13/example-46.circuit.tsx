import { RK09K1110077 } from "./parts/RK09K1110077"
import { pinLabels } from "./pinLabels"

export default function Example46() {
  return (
    <board
      width={60}
      height={40}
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
        ]}
      />

      <chip
        name="J1"
        pcbX={26.37}
        pcbY={0}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow8_rows1_p2.56mm"
        pinLabels={pinLabels(8)}
      />
      <chip
        name="J2"
        pcbX={0}
        pcbY={16.37}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow4_rows1_p2.56mm"
        pinLabels={pinLabels(4)}
      />
      <RK09K1110077
        name="J3"
        pcbX={-5.81}
        pcbY={-17.2}
        pcbRotation={270}
        allowOffBoard
      />
      <chip
        name="J4"
        pcbX={7.55}
        pcbY={-15.09}
        allowOffBoard
        footprint="pinrow4_rows2_p2.56mm"
        pinLabels={pinLabels(4)}
      />
      <chip
        name="U1"
        pcbX={0}
        pcbY={0}
        footprint="bga64_p0.8mm"
        pinLabels={pinLabels(64)}
      />
      <resistor
        name="R110"
        pcbX={-2.025}
        pcbY={8.469}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <resistor
        name="R114"
        pcbX={1.935}
        pcbY={8.469}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C117"
        pcbX={-4.875}
        pcbY={8.915}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R118"
        pcbX={7.41}
        pcbY={5.195}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C11"
        pcbX={-7.33}
        pcbY={0}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R12"
        pcbX={7.775}
        pcbY={0}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C13"
        pcbX={3.45}
        pcbY={-6.75}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R14"
        pcbX={-7.33}
        pcbY={-3.45}
        footprint="0402"
        resistance="10k"
      />
      <chip
        name="Q1"
        pcbX={12.884}
        pcbY={4.363}
        pcbRotation={90}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA1_1"
        pcbX={12.909}
        pcbY={8.463}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX2"
        pcbX={-19.104}
        pcbY={-4.244}
        pcbRotation={180}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <capacitor
        name="CA2_1"
        pcbX={-15.725}
        pcbY={2.016}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX3"
        pcbX={-19.116}
        pcbY={13.69}
        pcbRotation={270}
        footprint="pushbutton_6x6"
        pinLabels={pinLabels(4)}
      />
      <resistor
        name="RA3_1"
        pcbX={-27.836}
        pcbY={17.515}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="Q4"
        pcbX={-20.521}
        pcbY={3.667}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA4_1"
        pcbX={-17.311}
        pcbY={2.135}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="Q5"
        pcbX={-26.163}
        pcbY={0.529}
        pcbRotation={90}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA5_1"
        pcbX={-25.743}
        pcbY={-3.571}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="Q6"
        pcbX={-23.013}
        pcbY={-13.332}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA6_1"
        pcbX={-20.765}
        pcbY={-18.322}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="Q7"
        pcbX={12.554}
        pcbY={-4.498}
        pcbRotation={270}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA7_1"
        pcbX={16.296}
        pcbY={-3.698}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX8"
        pcbX={-14.579}
        pcbY={6.452}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA8_1"
        pcbX={-20.259}
        pcbY={8.441}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX9"
        pcbX={15.242}
        pcbY={11.938}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA9_1"
        pcbX={15.316}
        pcbY={16.148}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <resistor
        name="R_RAND1"
        pcbX={-8.968}
        pcbY={14.368}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND2"
        pcbX={16.015}
        pcbY={-16.333}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND3"
        pcbX={7.21}
        pcbY={8.023}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND4"
        pcbX={29.106}
        pcbY={14.665}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND5"
        pcbX={-28.188}
        pcbY={-19.433}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND6"
        pcbX={-9.625}
        pcbY={3.276}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND7"
        pcbX={-10.774}
        pcbY={6.408}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND8"
        pcbX={-7.342}
        pcbY={5.603}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND9"
        pcbX={-25.382}
        pcbY={-7.745}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND10"
        pcbX={-19.203}
        pcbY={-16.238}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND11"
        pcbX={24.225}
        pcbY={16.292}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND12"
        pcbX={10.197}
        pcbY={15.687}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND13"
        pcbX={-19.078}
        pcbY={-11.041}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND14"
        pcbX={-11.396}
        pcbY={-2.44}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND15"
        pcbX={17.471}
        pcbY={1.743}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND16"
        pcbX={20.921}
        pcbY={2.817}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND17"
        pcbX={-3.081}
        pcbY={11.092}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND18"
        pcbX={-13.841}
        pcbY={2.859}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND19"
        pcbX={27.334}
        pcbY={17.242}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND20"
        pcbX={-11.763}
        pcbY={15.205}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND21"
        pcbX={22.523}
        pcbY={17.907}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND22"
        pcbX={-12.904}
        pcbY={-0.112}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND23"
        pcbX={-8.197}
        pcbY={9.447}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND24"
        pcbX={-13.792}
        pcbY={-2.018}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND25"
        pcbX={17.856}
        pcbY={-15.18}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND26"
        pcbX={5.964}
        pcbY={8.604}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND27"
        pcbX={14.478}
        pcbY={0.439}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND28"
        pcbX={-23.878}
        pcbY={-18.502}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND29"
        pcbX={-26.181}
        pcbY={5.885}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND30"
        pcbX={21.229}
        pcbY={11.018}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND31"
        pcbX={-14.361}
        pcbY={-3.391}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND32"
        pcbX={-12.654}
        pcbY={-10.448}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND33"
        pcbX={8.712}
        pcbY={-2.8}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND34"
        pcbX={11.546}
        pcbY={14.222}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND35"
        pcbX={17.457}
        pcbY={4.568}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND36"
        pcbX={16.482}
        pcbY={-12.168}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND37"
        pcbX={19.089}
        pcbY={17.186}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND38"
        pcbX={22.743}
        pcbY={-15.668}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND39"
        pcbX={25.453}
        pcbY={12.97}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND40"
        pcbX={-16.788}
        pcbY={-11.779}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND41"
        pcbX={-5.537}
        pcbY={2.397}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND42"
        pcbX={-18.981}
        pcbY={-13.367}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND43"
        pcbX={-16.719}
        pcbY={-18.662}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND44"
        pcbX={-8.882}
        pcbY={12.138}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND45"
        pcbX={-27.163}
        pcbY={11.872}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND46"
        pcbX={0.122}
        pcbY={8.123}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND47"
        pcbX={-26.499}
        pcbY={14.784}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND48"
        pcbX={1.081}
        pcbY={-15.67}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND49"
        pcbX={-28.483}
        pcbY={8.021}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND50"
        pcbX={-27.755}
        pcbY={-18.206}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND51"
        pcbX={8.891}
        pcbY={-7.034}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND52"
        pcbX={1.663}
        pcbY={-18.647}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND53"
        pcbX={12.957}
        pcbY={-17.227}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND54"
        pcbX={3.532}
        pcbY={7.544}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND55"
        pcbX={12.787}
        pcbY={-8.547}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND56"
        pcbX={21.159}
        pcbY={9.201}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND57"
        pcbX={-10.303}
        pcbY={-5.064}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND58"
        pcbX={19.776}
        pcbY={-19.143}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND59"
        pcbX={19.043}
        pcbY={7.582}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND60"
        pcbX={20.307}
        pcbY={-3.773}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND61"
        pcbX={3.081}
        pcbY={-8.2}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND62"
        pcbX={-1.356}
        pcbY={12.826}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND63"
        pcbX={19.713}
        pcbY={-13.217}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND64"
        pcbX={-0.018}
        pcbY={11.217}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND65"
        pcbX={-13.874}
        pcbY={-18.372}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND66"
        pcbX={10.141}
        pcbY={12.507}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND67"
        pcbX={25.475}
        pcbY={-18.313}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND68"
        pcbX={27.013}
        pcbY={-18.455}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND69"
        pcbX={17.116}
        pcbY={-7.221}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND70"
        pcbX={12.399}
        pcbY={-13.002}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND71"
        pcbX={28.224}
        pcbY={-14.782}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND72"
        pcbX={-14.077}
        pcbY={-10.089}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND73"
        pcbX={-13.093}
        pcbY={-7.466}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND74"
        pcbX={-15.834}
        pcbY={-16.727}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND75"
        pcbX={21.475}
        pcbY={-11.852}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND76"
        pcbX={-11.306}
        pcbY={1.067}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND77"
        pcbX={-24.135}
        pcbY={-5.625}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND78"
        pcbX={20.179}
        pcbY={0.243}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND79"
        pcbX={-9.387}
        pcbY={17.021}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />

      <trace from=".U1 > .pin10" to=".R110 > .pin1" />
      <trace from=".R110 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin14" to=".R114 > .pin1" />
      <trace from=".R114 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin17" to=".C117 > .pin1" />
      <trace from=".C117 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin18" to=".R118 > .pin1" />
      <trace from=".R118 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".RA1_1 > .pin1" />
      <trace from=".RA1_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX2 > .pin1" to=".CA2_1 > .pin1" />
      <trace from=".CA2_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX3 > .pin1" to=".RA3_1 > .pin1" />
      <trace from=".RA3_1 > .pin2" to="net.GND" />
      <trace from=".Q4 > .pin1" to=".CA4_1 > .pin1" />
      <trace from=".CA4_1 > .pin2" to="net.GND" />
      <trace from=".Q5 > .pin1" to=".RA5_1 > .pin1" />
      <trace from=".RA5_1 > .pin2" to="net.GND" />
      <trace from=".Q6 > .pin1" to=".CA6_1 > .pin1" />
      <trace from=".CA6_1 > .pin2" to="net.GND" />
      <trace from=".Q7 > .pin1" to=".RA7_1 > .pin1" />
      <trace from=".RA7_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX8 > .pin1" to=".CA8_1 > .pin1" />
      <trace from=".CA8_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX9 > .pin1" to=".RA9_1 > .pin1" />
      <trace from=".RA9_1 > .pin2" to="net.GND" />
      <trace from=".R_RAND1 > .pin1" to="net.V5" />
      <trace from=".R_RAND1 > .pin2" to="net.GND" />
      <trace from=".C_RAND2 > .pin1" to="net.V5" />
      <trace from=".C_RAND2 > .pin2" to="net.GND" />
      <trace from=".R_RAND3 > .pin1" to="net.V5" />
      <trace from=".R_RAND3 > .pin2" to="net.GND" />
      <trace from=".C_RAND4 > .pin1" to="net.V5" />
      <trace from=".C_RAND4 > .pin2" to="net.GND" />
      <trace from=".R_RAND5 > .pin1" to="net.V5" />
      <trace from=".R_RAND5 > .pin2" to="net.GND" />
      <trace from=".C_RAND6 > .pin1" to="net.V5" />
      <trace from=".C_RAND6 > .pin2" to="net.GND" />
      <trace from=".R_RAND7 > .pin1" to="net.V5" />
      <trace from=".R_RAND7 > .pin2" to="net.GND" />
      <trace from=".C_RAND8 > .pin1" to="net.V5" />
      <trace from=".C_RAND8 > .pin2" to="net.GND" />
      <trace from=".R_RAND9 > .pin1" to="net.V5" />
      <trace from=".R_RAND9 > .pin2" to="net.GND" />
      <trace from=".C_RAND10 > .pin1" to="net.V5" />
      <trace from=".C_RAND10 > .pin2" to="net.GND" />
      <trace from=".R_RAND11 > .pin1" to="net.V5" />
      <trace from=".R_RAND11 > .pin2" to="net.GND" />
      <trace from=".C_RAND12 > .pin1" to="net.V5" />
      <trace from=".C_RAND12 > .pin2" to="net.GND" />
      <trace from=".R_RAND13 > .pin1" to="net.V5" />
      <trace from=".R_RAND13 > .pin2" to="net.GND" />
      <trace from=".C_RAND14 > .pin1" to="net.V5" />
      <trace from=".C_RAND14 > .pin2" to="net.GND" />
      <trace from=".R_RAND15 > .pin1" to="net.V5" />
      <trace from=".R_RAND15 > .pin2" to="net.GND" />
      <trace from=".C_RAND16 > .pin1" to="net.V5" />
      <trace from=".C_RAND16 > .pin2" to="net.GND" />
      <trace from=".R_RAND17 > .pin1" to="net.V5" />
      <trace from=".R_RAND17 > .pin2" to="net.GND" />
      <trace from=".C_RAND18 > .pin1" to="net.V5" />
      <trace from=".C_RAND18 > .pin2" to="net.GND" />
      <trace from=".R_RAND19 > .pin1" to="net.V5" />
      <trace from=".R_RAND19 > .pin2" to="net.GND" />
      <trace from=".C_RAND20 > .pin1" to="net.V5" />
      <trace from=".C_RAND20 > .pin2" to="net.GND" />
      <trace from=".R_RAND21 > .pin1" to="net.V5" />
      <trace from=".R_RAND21 > .pin2" to="net.GND" />
      <trace from=".C_RAND22 > .pin1" to="net.V5" />
      <trace from=".C_RAND22 > .pin2" to="net.GND" />
      <trace from=".R_RAND23 > .pin1" to="net.V5" />
      <trace from=".R_RAND23 > .pin2" to="net.GND" />
      <trace from=".C_RAND24 > .pin1" to="net.V5" />
      <trace from=".C_RAND24 > .pin2" to="net.GND" />
      <trace from=".R_RAND25 > .pin1" to="net.V5" />
      <trace from=".R_RAND25 > .pin2" to="net.GND" />
      <trace from=".C_RAND26 > .pin1" to="net.V5" />
      <trace from=".C_RAND26 > .pin2" to="net.GND" />
      <trace from=".R_RAND27 > .pin1" to="net.V5" />
      <trace from=".R_RAND27 > .pin2" to="net.GND" />
      <trace from=".C_RAND28 > .pin1" to="net.V5" />
      <trace from=".C_RAND28 > .pin2" to="net.GND" />
      <trace from=".R_RAND29 > .pin1" to="net.V5" />
      <trace from=".R_RAND29 > .pin2" to="net.GND" />
      <trace from=".C_RAND30 > .pin1" to="net.V5" />
      <trace from=".C_RAND30 > .pin2" to="net.GND" />
      <trace from=".R_RAND31 > .pin1" to="net.V5" />
      <trace from=".R_RAND31 > .pin2" to="net.GND" />
      <trace from=".C_RAND32 > .pin1" to="net.V5" />
      <trace from=".C_RAND32 > .pin2" to="net.GND" />
      <trace from=".R_RAND33 > .pin1" to="net.V5" />
      <trace from=".R_RAND33 > .pin2" to="net.GND" />
      <trace from=".C_RAND34 > .pin1" to="net.V5" />
      <trace from=".C_RAND34 > .pin2" to="net.GND" />
      <trace from=".R_RAND35 > .pin1" to="net.V5" />
      <trace from=".R_RAND35 > .pin2" to="net.GND" />
      <trace from=".C_RAND36 > .pin1" to="net.V5" />
      <trace from=".C_RAND36 > .pin2" to="net.GND" />
      <trace from=".R_RAND37 > .pin1" to="net.V5" />
      <trace from=".R_RAND37 > .pin2" to="net.GND" />
      <trace from=".C_RAND38 > .pin1" to="net.V5" />
      <trace from=".C_RAND38 > .pin2" to="net.GND" />
      <trace from=".R_RAND39 > .pin1" to="net.V5" />
      <trace from=".R_RAND39 > .pin2" to="net.GND" />
      <trace from=".C_RAND40 > .pin1" to="net.V5" />
      <trace from=".C_RAND40 > .pin2" to="net.GND" />
      <trace from=".R_RAND41 > .pin1" to="net.V5" />
      <trace from=".R_RAND41 > .pin2" to="net.GND" />
      <trace from=".C_RAND42 > .pin1" to="net.V5" />
      <trace from=".C_RAND42 > .pin2" to="net.GND" />
      <trace from=".R_RAND43 > .pin1" to="net.V5" />
      <trace from=".R_RAND43 > .pin2" to="net.GND" />
      <trace from=".C_RAND44 > .pin1" to="net.V5" />
      <trace from=".C_RAND44 > .pin2" to="net.GND" />
      <trace from=".R_RAND45 > .pin1" to="net.V5" />
      <trace from=".R_RAND45 > .pin2" to="net.GND" />
      <trace from=".C_RAND46 > .pin1" to="net.V5" />
      <trace from=".C_RAND46 > .pin2" to="net.GND" />
      <trace from=".R_RAND47 > .pin1" to="net.V5" />
      <trace from=".R_RAND47 > .pin2" to="net.GND" />
      <trace from=".C_RAND48 > .pin1" to="net.V5" />
      <trace from=".C_RAND48 > .pin2" to="net.GND" />
      <trace from=".R_RAND49 > .pin1" to="net.V5" />
      <trace from=".R_RAND49 > .pin2" to="net.GND" />
      <trace from=".C_RAND50 > .pin1" to="net.V5" />
      <trace from=".C_RAND50 > .pin2" to="net.GND" />
      <trace from=".R_RAND51 > .pin1" to="net.V5" />
      <trace from=".R_RAND51 > .pin2" to="net.GND" />
      <trace from=".C_RAND52 > .pin1" to="net.V5" />
      <trace from=".C_RAND52 > .pin2" to="net.GND" />
      <trace from=".R_RAND53 > .pin1" to="net.V5" />
      <trace from=".R_RAND53 > .pin2" to="net.GND" />
      <trace from=".C_RAND54 > .pin1" to="net.V5" />
      <trace from=".C_RAND54 > .pin2" to="net.GND" />
      <trace from=".R_RAND55 > .pin1" to="net.V5" />
      <trace from=".R_RAND55 > .pin2" to="net.GND" />
      <trace from=".C_RAND56 > .pin1" to="net.V5" />
      <trace from=".C_RAND56 > .pin2" to="net.GND" />
      <trace from=".R_RAND57 > .pin1" to="net.V5" />
      <trace from=".R_RAND57 > .pin2" to="net.GND" />
      <trace from=".C_RAND58 > .pin1" to="net.V5" />
      <trace from=".C_RAND58 > .pin2" to="net.GND" />
      <trace from=".R_RAND59 > .pin1" to="net.V5" />
      <trace from=".R_RAND59 > .pin2" to="net.GND" />
      <trace from=".C_RAND60 > .pin1" to="net.V5" />
      <trace from=".C_RAND60 > .pin2" to="net.GND" />
      <trace from=".R_RAND61 > .pin1" to="net.V5" />
      <trace from=".R_RAND61 > .pin2" to="net.GND" />
      <trace from=".C_RAND62 > .pin1" to="net.V5" />
      <trace from=".C_RAND62 > .pin2" to="net.GND" />
      <trace from=".R_RAND63 > .pin1" to="net.V5" />
      <trace from=".R_RAND63 > .pin2" to="net.GND" />
      <trace from=".C_RAND64 > .pin1" to="net.V5" />
      <trace from=".C_RAND64 > .pin2" to="net.GND" />
      <trace from=".R_RAND65 > .pin1" to="net.V5" />
      <trace from=".R_RAND65 > .pin2" to="net.GND" />
      <trace from=".C_RAND66 > .pin1" to="net.V5" />
      <trace from=".C_RAND66 > .pin2" to="net.GND" />
      <trace from=".R_RAND67 > .pin1" to="net.V5" />
      <trace from=".R_RAND67 > .pin2" to="net.GND" />
      <trace from=".C_RAND68 > .pin1" to="net.V5" />
      <trace from=".C_RAND68 > .pin2" to="net.GND" />
      <trace from=".R_RAND69 > .pin1" to="net.V5" />
      <trace from=".R_RAND69 > .pin2" to="net.GND" />
      <trace from=".C_RAND70 > .pin1" to="net.V5" />
      <trace from=".C_RAND70 > .pin2" to="net.GND" />
      <trace from=".R_RAND71 > .pin1" to="net.V5" />
      <trace from=".R_RAND71 > .pin2" to="net.GND" />
      <trace from=".C_RAND72 > .pin1" to="net.V5" />
      <trace from=".C_RAND72 > .pin2" to="net.GND" />
      <trace from=".R_RAND73 > .pin1" to="net.V5" />
      <trace from=".R_RAND73 > .pin2" to="net.GND" />
      <trace from=".C_RAND74 > .pin1" to="net.V5" />
      <trace from=".C_RAND74 > .pin2" to="net.GND" />
      <trace from=".R_RAND75 > .pin1" to="net.V5" />
      <trace from=".R_RAND75 > .pin2" to="net.GND" />
      <trace from=".C_RAND76 > .pin1" to="net.V5" />
      <trace from=".C_RAND76 > .pin2" to="net.GND" />
      <trace from=".R_RAND77 > .pin1" to="net.V5" />
      <trace from=".R_RAND77 > .pin2" to="net.GND" />
      <trace from=".C_RAND78 > .pin1" to="net.V5" />
      <trace from=".C_RAND78 > .pin2" to="net.GND" />
      <trace from=".R_RAND79 > .pin1" to="net.V5" />
      <trace from=".R_RAND79 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin1" to="net.V5" />
      <trace from=".J1 > .pin8" to="net.GND" />
      <trace name="J1_U1_01" from=".J1 > .pin2" to=".U1 > .pin19" />
      <trace name="J1_U1_02" from=".J1 > .pin3" to=".U1 > .pin20" />
      <trace name="J1_U1_03" from=".J1 > .pin4" to=".U1 > .pin21" />
      <trace name="J1_U1_04" from=".J1 > .pin5" to=".U1 > .pin22" />
      <trace name="J1_U1_05" from=".J1 > .pin6" to=".U1 > .pin23" />
      <trace name="J1_U1_06" from=".J1 > .pin7" to=".U1 > .pin24" />
      <trace from=".J2 > .pin1" to="net.V5" />
      <trace from=".J2 > .pin4" to="net.GND" />
      <trace from=".J2 > .pin2" to=".U1 > .pin5" />
      <trace from=".J2 > .pin3" to=".U1 > .pin6" />
      <trace from=".J3 > .pin1" to="net.V5" />
      <trace from=".J3 > .pin3" to="net.GND" />
      <trace from=".J3 > .pin4" to="net.GND" />
      <trace from=".J3 > .pin5" to="net.GND" />
      <trace from=".J3 > .pin2" to=".U1 > .pin7" />
      <trace from=".J4 > .pin1" to="net.V5" />
      <trace from=".J4 > .pin4" to="net.GND" />
      <trace from=".J4 > .pin2" to=".U1 > .pin8" />
      <trace from=".J4 > .pin3" to=".U1 > .pin9" />
      <trace from=".U_AUX2 > .pin2" to="net.SDA" />
      <trace from=".U_AUX2 > .pin3" to="net.SCL" />
      <trace from=".U1 > .pin11" to="net.SDA" />
      <trace from=".U1 > .pin12" to="net.SCL" />
      <trace from=".Q1 > .pin2" to="net.V5" />
      <trace from=".Q1 > .pin3" to="net.GND" />
      <trace from=".U_AUX2 > .pin1" to="net.V5" />
      <trace from=".U_AUX2 > .pin8" to="net.GND" />
      <trace from=".U_AUX3 > .pin1" to="net.V5" />
      <trace from=".U_AUX3 > .pin4" to="net.GND" />
      <trace from=".Q4 > .pin2" to="net.V5" />
      <trace from=".Q4 > .pin3" to="net.GND" />
      <trace from=".Q5 > .pin2" to="net.V5" />
      <trace from=".Q5 > .pin3" to="net.GND" />
      <trace from=".Q6 > .pin2" to="net.V5" />
      <trace from=".Q6 > .pin3" to="net.GND" />
      <trace from=".Q7 > .pin2" to="net.V5" />
      <trace from=".Q7 > .pin3" to="net.GND" />
      <trace from=".U_AUX8 > .pin1" to="net.V5" />
      <trace from=".U_AUX8 > .pin20" to="net.GND" />
      <trace from=".U_AUX9 > .pin1" to="net.V5" />
      <trace from=".U_AUX9 > .pin20" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".U1 > .pin13" />
      <trace from=".U_AUX2 > .pin2" to=".U1 > .pin15" />
      <trace from=".U_AUX2 > .pin3" to=".U1 > .pin16" />
      <trace from=".U_AUX2 > .pin4" to=".U1 > .pin25" />
      <trace from=".U_AUX2 > .pin5" to=".U1 > .pin26" />
      <trace from=".U_AUX2 > .pin6" to=".U1 > .pin27" />
      <trace from=".U_AUX2 > .pin7" to=".U1 > .pin28" />
      <trace from=".U_AUX3 > .pin2" to=".U1 > .pin29" />
      <trace from=".U_AUX3 > .pin3" to=".U1 > .pin30" />
      <trace from=".Q4 > .pin1" to=".U1 > .pin31" />
      <trace from=".Q5 > .pin1" to=".U1 > .pin32" />
      <trace from=".Q6 > .pin1" to=".U1 > .pin33" />
      <trace from=".Q7 > .pin1" to=".U1 > .pin34" />
      <trace from=".U_AUX8 > .pin2" to=".U1 > .pin35" />
      <trace from=".U_AUX8 > .pin3" to=".U1 > .pin36" />
      <trace from=".U_AUX8 > .pin4" to=".U1 > .pin37" />
      <trace from=".U_AUX8 > .pin5" to=".U1 > .pin38" />
      <trace from=".U_AUX8 > .pin6" to=".U1 > .pin39" />
      <trace from=".U_AUX8 > .pin7" to=".U1 > .pin40" />
      <trace from=".U_AUX8 > .pin8" to=".U1 > .pin41" />
      <trace from=".U_AUX8 > .pin9" to=".U1 > .pin42" />
      <trace from=".U_AUX8 > .pin10" to=".U1 > .pin43" />
      <trace from=".U_AUX8 > .pin11" to=".U1 > .pin44" />
      <trace from=".U_AUX8 > .pin12" to=".U1 > .pin45" />
      <trace from=".U_AUX8 > .pin13" to=".U1 > .pin46" />
      <trace from=".U_AUX8 > .pin14" to=".U1 > .pin47" />
      <trace from=".U_AUX8 > .pin15" to=".U1 > .pin48" />
      <trace from=".U_AUX8 > .pin16" to=".U1 > .pin49" />
      <trace from=".U_AUX8 > .pin17" to=".U1 > .pin50" />
      <trace from=".U_AUX8 > .pin18" to=".U1 > .pin51" />
      <trace from=".U_AUX8 > .pin19" to=".U1 > .pin52" />
      <trace from=".U_AUX9 > .pin2" to=".U1 > .pin53" />
      <trace from=".U_AUX9 > .pin3" to=".U1 > .pin54" />
      <trace from=".U_AUX9 > .pin4" to=".U1 > .pin55" />
      <trace from=".U_AUX9 > .pin5" to=".U1 > .pin56" />
      <trace from=".U_AUX9 > .pin6" to=".U1 > .pin57" />
      <trace from=".U_AUX9 > .pin7" to=".U1 > .pin58" />
      <trace from=".U_AUX9 > .pin8" to=".U1 > .pin59" />
      <trace from=".U_AUX9 > .pin9" to=".U1 > .pin60" />
      <trace from=".U_AUX9 > .pin10" to=".U1 > .pin61" />
      <trace from=".U_AUX9 > .pin11" to=".U1 > .pin62" />
      <trace from=".U_AUX9 > .pin12" to=".U1 > .pin63" />
      <trace from=".U_AUX9 > .pin13" to=".U1 > .pin64" />
      <trace from=".U_AUX9 > .pin14" to=".U1 > .pin26" />
      <trace from=".U_AUX9 > .pin15" to=".U1 > .pin27" />
      <trace from=".U_AUX9 > .pin16" to=".U1 > .pin28" />
      <trace from=".U_AUX9 > .pin17" to=".U1 > .pin29" />
      <trace from=".U_AUX9 > .pin18" to=".U1 > .pin30" />
      <trace from=".U_AUX9 > .pin19" to=".U1 > .pin31" />
    </board>
  )
}
