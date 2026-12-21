import { HDMI_001_19PCBTP } from "./parts/HDMI_001_19PCBTP"
import { pinLabels } from "./pinLabels"

export default function Example41() {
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

      <chip
        name="J1"
        pcbX={-26.37}
        pcbY={0}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow4_rows1_p2.56mm"
        pinLabels={pinLabels(4)}
      />
      <HDMI_001_19PCBTP
        name="J2"
        pcbX={0}
        pcbY={12.55}
        pcbRotation={180}
        allowOffBoard
      />
      <capacitor
        name="CJ2_1"
        pcbX={-3.735}
        pcbY={5.125}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="RJ2_2"
        pcbX={-0.53}
        pcbY={5.174}
        pcbRotation={180}
        footprint="0201"
        resistance="22R"
      />
      <chip
        name="J3"
        pcbX={-5.81}
        pcbY={-16.4}
        allowOffBoard
        footprint="pinrow3_p2.5mm"
        pinLabels={pinLabels(3)}
      />
      <chip
        name="J4"
        pcbX={7}
        pcbY={-15.09}
        allowOffBoard
        footprint="pinrow4_rows2_p2.56mm"
        pinLabels={pinLabels(4)}
      />
      <chip
        name="U1"
        pcbX={0}
        pcbY={-4}
        footprint="bga64_p0.8mm"
        pinLabels={pinLabels(64)}
      />
      <resistor
        name="R12"
        pcbX={-7.725}
        pcbY={1.418}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C11"
        pcbX={0}
        pcbY={-10.87}
        footprint="0402"
        capacitance="100nF"
      />
      <capacitor
        name="C13"
        pcbX={-7.11}
        pcbY={-4}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R14"
        pcbX={7.33}
        pcbY={-4}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C15"
        pcbX={3.45}
        pcbY={3.025}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R16"
        pcbX={-3.45}
        pcbY={-10.75}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C17"
        pcbX={-7.33}
        pcbY={-7.45}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R18"
        pcbX={7.775}
        pcbY={-0.55}
        footprint="0603"
        resistance="10k"
      />
      <chip
        name="U_AUX1"
        pcbX={13.142}
        pcbY={-4.25}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA1_1"
        pcbX={13.068}
        pcbY={-0.04}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX2"
        pcbX={17.528}
        pcbY={9.355}
        pcbRotation={180}
        footprint="pushbutton_6x6"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA2_1"
        pcbX={19.883}
        pcbY={16.605}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX3"
        pcbX={21.396}
        pcbY={-4.139}
        pcbRotation={270}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA3_1"
        pcbX={17.544}
        pcbY={-3.24}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX4"
        pcbX={-18.4}
        pcbY={13.885}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA4_1"
        pcbX={-15.08}
        pcbY={12.254}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX5"
        pcbX={-14.485}
        pcbY={-4.676}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA5_1"
        pcbX={-13.966}
        pcbY={-8.886}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="U_AUX6"
        pcbX={20.839}
        pcbY={-10.248}
        pcbRotation={180}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA6_1"
        pcbX={24.298}
        pcbY={-14.458}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="RA6_2"
        pcbX={26.853}
        pcbY={-13.326}
        pcbRotation={270}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="CA6_3"
        pcbX={24.001}
        pcbY={-8.117}
        pcbRotation={270}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="U_AUX7"
        pcbX={23.609}
        pcbY={0.969}
        pcbRotation={270}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA7_1"
        pcbX={27.035}
        pcbY={4.598}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="Q8"
        pcbX={-17.312}
        pcbY={-16.241}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA8_1"
        pcbX={-23.327}
        pcbY={-14.351}
        pcbRotation={180}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="Q9"
        pcbX={26.443}
        pcbY={11.437}
        pcbRotation={90}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA9_1"
        pcbX={26.418}
        pcbY={15.537}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="Q10"
        pcbX={-15.087}
        pcbY={0.937}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA10_1"
        pcbX={-18.447}
        pcbY={-3.163}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="R_RAND1"
        pcbX={9.456}
        pcbY={-2.633}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND2"
        pcbX={-10.39}
        pcbY={-1.559}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND3"
        pcbX={-13.082}
        pcbY={-14.948}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND4"
        pcbX={-28.453}
        pcbY={-8.856}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND5"
        pcbX={-18.207}
        pcbY={-8.656}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND6"
        pcbX={28.856}
        pcbY={2.56}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND7"
        pcbX={-22.405}
        pcbY={14.986}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND8"
        pcbX={-17.031}
        pcbY={5.651}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND9"
        pcbX={-11.578}
        pcbY={-12.914}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND10"
        pcbX={-11.001}
        pcbY={0.903}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND11"
        pcbX={-17.514}
        pcbY={-13.318}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND12"
        pcbX={25.046}
        pcbY={-16.321}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND13"
        pcbX={-19.383}
        pcbY={-11.987}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND14"
        pcbX={19.234}
        pcbY={2.318}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND15"
        pcbX={-17.149}
        pcbY={18.751}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND16"
        pcbX={-27.964}
        pcbY={-16.954}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND17"
        pcbX={-28.057}
        pcbY={-18.631}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND18"
        pcbX={-12.577}
        pcbY={10.805}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND19"
        pcbX={-18.794}
        pcbY={-6.891}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND20"
        pcbX={9.668}
        pcbY={-8.373}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND21"
        pcbX={-22.452}
        pcbY={10.843}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND22"
        pcbX={-22.368}
        pcbY={-12.655}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND23"
        pcbX={26.035}
        pcbY={-2.745}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND24"
        pcbX={-20.649}
        pcbY={0.559}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND25"
        pcbX={11.027}
        pcbY={3.42}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND26"
        pcbX={13.273}
        pcbY={-15.817}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND27"
        pcbX={-25.779}
        pcbY={-18.308}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND28"
        pcbX={-23.64}
        pcbY={-17.579}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND29"
        pcbX={28.827}
        pcbY={-0.302}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND30"
        pcbX={-28.659}
        pcbY={15.479}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND31"
        pcbX={27.851}
        pcbY={-6.819}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND32"
        pcbX={24.876}
        pcbY={5.328}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND33"
        pcbX={0.646}
        pcbY={-12.398}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND34"
        pcbX={-20.986}
        pcbY={9.243}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND35"
        pcbX={11.791}
        pcbY={8.55}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND36"
        pcbX={22.363}
        pcbY={-14.835}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND37"
        pcbX={-25.027}
        pcbY={8.686}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND38"
        pcbX={15.994}
        pcbY={-9.716}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND39"
        pcbX={10.128}
        pcbY={14.551}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND40"
        pcbX={15.114}
        pcbY={-18.858}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND41"
        pcbX={29.181}
        pcbY={-12.788}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND42"
        pcbX={-10.369}
        pcbY={12.357}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND43"
        pcbX={9.974}
        pcbY={12.002}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND44"
        pcbX={-7.745}
        pcbY={-12.985}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND45"
        pcbX={-20.741}
        pcbY={-4.084}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND46"
        pcbX={-28.711}
        pcbY={17.337}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND47"
        pcbX={12.464}
        pcbY={-12.769}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND48"
        pcbX={-10.821}
        pcbY={15.808}
        pcbRotation={270}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND49"
        pcbX={-26.756}
        pcbY={16.213}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND50"
        pcbX={-23.128}
        pcbY={13.138}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND51"
        pcbX={-11.794}
        pcbY={8.012}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND52"
        pcbX={-28.338}
        pcbY={-11.683}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND53"
        pcbX={-26.585}
        pcbY={-9.761}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND54"
        pcbX={8.317}
        pcbY={3.074}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND55"
        pcbX={-21.861}
        pcbY={-7.318}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND56"
        pcbX={29.246}
        pcbY={-4.236}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND57"
        pcbX={-6.794}
        pcbY={-9.109}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND58"
        pcbX={-5.811}
        pcbY={0.596}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND59"
        pcbX={27.084}
        pcbY={-9.713}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND60"
        pcbX={11.049}
        pcbY={17.073}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND61"
        pcbX={-15.455}
        pcbY={-11.834}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND62"
        pcbX={-3.686}
        pcbY={-12.51}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND63"
        pcbX={-13.833}
        pcbY={18.691}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND64"
        pcbX={-19.025}
        pcbY={5.056}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND65"
        pcbX={-16.996}
        pcbY={8.444}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND66"
        pcbX={-8.816}
        pcbY={-11.258}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND67"
        pcbX={-24.834}
        pcbY={-16.187}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND68"
        pcbX={13.424}
        pcbY={-18.8}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND69"
        pcbX={-9.94}
        pcbY={8.224}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND70"
        pcbX={7.461}
        pcbY={-10.044}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND71"
        pcbX={16.561}
        pcbY={19.369}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND72"
        pcbX={23.856}
        pcbY={18.288}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND73"
        pcbX={23.819}
        pcbY={-18.42}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND74"
        pcbX={-12.257}
        pcbY={-10.747}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND75"
        pcbX={-9.353}
        pcbY={-8.153}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND76"
        pcbX={0.306}
        pcbY={-16.637}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND77"
        pcbX={10.861}
        pcbY={5.672}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND78"
        pcbX={19.475}
        pcbY={-15.96}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND79"
        pcbX={17.467}
        pcbY={17.323}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND80"
        pcbX={-9.677}
        pcbY={-5.949}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND81"
        pcbX={-14.246}
        pcbY={14.858}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND82"
        pcbX={14.637}
        pcbY={17.563}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND83"
        pcbX={11.897}
        pcbY={-16.054}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND84"
        pcbX={-19.672}
        pcbY={-1.598}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND85"
        pcbX={-23.141}
        pcbY={18.827}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND86"
        pcbX={6.789}
        pcbY={1.505}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND87"
        pcbX={-10.313}
        pcbY={19.033}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND88"
        pcbX={27.064}
        pcbY={-3.651}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND89"
        pcbX={-26.938}
        pcbY={-14.01}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND90"
        pcbX={-0.503}
        pcbY={1.282}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND91"
        pcbX={-21.939}
        pcbY={-17.02}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND92"
        pcbX={-12.441}
        pcbY={16.619}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND93"
        pcbX={15.427}
        pcbY={2.294}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND94"
        pcbX={-0.058}
        pcbY={3.02}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND95"
        pcbX={16.604}
        pcbY={-15.811}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND96"
        pcbX={-10.19}
        pcbY={-10.749}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND97"
        pcbX={16.944}
        pcbY={-12.705}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND98"
        pcbX={27.931}
        pcbY={-17.108}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND99"
        pcbX={-27.249}
        pcbY={12.284}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND100"
        pcbX={-24.659}
        pcbY={10.851}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND101"
        pcbX={-28.707}
        pcbY={10.084}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND102"
        pcbX={-26.944}
        pcbY={13.757}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND103"
        pcbX={-8.134}
        pcbY={-1.049}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND104"
        pcbX={-10.199}
        pcbY={5.588}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND105"
        pcbX={-15.504}
        pcbY={6.696}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND106"
        pcbX={-5.843}
        pcbY={-12.222}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND107"
        pcbX={11.899}
        pcbY={-9.191}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND108"
        pcbX={-12.835}
        pcbY={5.132}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND109"
        pcbX={24.338}
        pcbY={-11.841}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />

      <trace from=".J2 > .pin1" to=".CJ2_1 > .pin1" />
      <trace from=".CJ2_1 > .pin2" to="net.GND" />
      <trace from=".J2 > .pin2" to=".RJ2_2 > .pin1" />
      <trace from=".RJ2_2 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin5" to=".C15 > .pin1" />
      <trace from=".C15 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin6" to=".R16 > .pin1" />
      <trace from=".R16 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin7" to=".C17 > .pin1" />
      <trace from=".C17 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin8" to=".R18 > .pin1" />
      <trace from=".R18 > .pin2" to="net.GND" />
      <trace from=".U_AUX1 > .pin1" to=".RA1_1 > .pin1" />
      <trace from=".RA1_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX2 > .pin1" to=".CA2_1 > .pin1" />
      <trace from=".CA2_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX3 > .pin1" to=".RA3_1 > .pin1" />
      <trace from=".RA3_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX4 > .pin1" to=".CA4_1 > .pin1" />
      <trace from=".CA4_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX5 > .pin1" to=".RA5_1 > .pin1" />
      <trace from=".RA5_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX6 > .pin1" to=".CA6_1 > .pin1" />
      <trace from=".CA6_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX6 > .pin2" to=".RA6_2 > .pin1" />
      <trace from=".RA6_2 > .pin2" to="net.GND" />
      <trace from=".U_AUX6 > .pin3" to=".CA6_3 > .pin1" />
      <trace from=".CA6_3 > .pin2" to="net.GND" />
      <trace from=".U_AUX7 > .pin1" to=".RA7_1 > .pin1" />
      <trace from=".RA7_1 > .pin2" to="net.GND" />
      <trace from=".Q8 > .pin1" to=".CA8_1 > .pin1" />
      <trace from=".CA8_1 > .pin2" to="net.GND" />
      <trace from=".Q9 > .pin1" to=".RA9_1 > .pin1" />
      <trace from=".RA9_1 > .pin2" to="net.GND" />
      <trace from=".Q10 > .pin1" to=".CA10_1 > .pin1" />
      <trace from=".CA10_1 > .pin2" to="net.GND" />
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
      <trace from=".C_RAND80 > .pin1" to="net.V5" />
      <trace from=".C_RAND80 > .pin2" to="net.GND" />
      <trace from=".R_RAND81 > .pin1" to="net.V5" />
      <trace from=".R_RAND81 > .pin2" to="net.GND" />
      <trace from=".C_RAND82 > .pin1" to="net.V5" />
      <trace from=".C_RAND82 > .pin2" to="net.GND" />
      <trace from=".R_RAND83 > .pin1" to="net.V5" />
      <trace from=".R_RAND83 > .pin2" to="net.GND" />
      <trace from=".C_RAND84 > .pin1" to="net.V5" />
      <trace from=".C_RAND84 > .pin2" to="net.GND" />
      <trace from=".R_RAND85 > .pin1" to="net.V5" />
      <trace from=".R_RAND85 > .pin2" to="net.GND" />
      <trace from=".C_RAND86 > .pin1" to="net.V5" />
      <trace from=".C_RAND86 > .pin2" to="net.GND" />
      <trace from=".R_RAND87 > .pin1" to="net.V5" />
      <trace from=".R_RAND87 > .pin2" to="net.GND" />
      <trace from=".C_RAND88 > .pin1" to="net.V5" />
      <trace from=".C_RAND88 > .pin2" to="net.GND" />
      <trace from=".R_RAND89 > .pin1" to="net.V5" />
      <trace from=".R_RAND89 > .pin2" to="net.GND" />
      <trace from=".C_RAND90 > .pin1" to="net.V5" />
      <trace from=".C_RAND90 > .pin2" to="net.GND" />
      <trace from=".R_RAND91 > .pin1" to="net.V5" />
      <trace from=".R_RAND91 > .pin2" to="net.GND" />
      <trace from=".C_RAND92 > .pin1" to="net.V5" />
      <trace from=".C_RAND92 > .pin2" to="net.GND" />
      <trace from=".R_RAND93 > .pin1" to="net.V5" />
      <trace from=".R_RAND93 > .pin2" to="net.GND" />
      <trace from=".C_RAND94 > .pin1" to="net.V5" />
      <trace from=".C_RAND94 > .pin2" to="net.GND" />
      <trace from=".R_RAND95 > .pin1" to="net.V5" />
      <trace from=".R_RAND95 > .pin2" to="net.GND" />
      <trace from=".C_RAND96 > .pin1" to="net.V5" />
      <trace from=".C_RAND96 > .pin2" to="net.GND" />
      <trace from=".R_RAND97 > .pin1" to="net.V5" />
      <trace from=".R_RAND97 > .pin2" to="net.GND" />
      <trace from=".C_RAND98 > .pin1" to="net.V5" />
      <trace from=".C_RAND98 > .pin2" to="net.GND" />
      <trace from=".R_RAND99 > .pin1" to="net.V5" />
      <trace from=".R_RAND99 > .pin2" to="net.GND" />
      <trace from=".C_RAND100 > .pin1" to="net.V5" />
      <trace from=".C_RAND100 > .pin2" to="net.GND" />
      <trace from=".R_RAND101 > .pin1" to="net.V5" />
      <trace from=".R_RAND101 > .pin2" to="net.GND" />
      <trace from=".C_RAND102 > .pin1" to="net.V5" />
      <trace from=".C_RAND102 > .pin2" to="net.GND" />
      <trace from=".R_RAND103 > .pin1" to="net.V5" />
      <trace from=".R_RAND103 > .pin2" to="net.GND" />
      <trace from=".C_RAND104 > .pin1" to="net.V5" />
      <trace from=".C_RAND104 > .pin2" to="net.GND" />
      <trace from=".R_RAND105 > .pin1" to="net.V5" />
      <trace from=".R_RAND105 > .pin2" to="net.GND" />
      <trace from=".C_RAND106 > .pin1" to="net.V5" />
      <trace from=".C_RAND106 > .pin2" to="net.GND" />
      <trace from=".R_RAND107 > .pin1" to="net.V5" />
      <trace from=".R_RAND107 > .pin2" to="net.GND" />
      <trace from=".C_RAND108 > .pin1" to="net.V5" />
      <trace from=".C_RAND108 > .pin2" to="net.GND" />
      <trace from=".R_RAND109 > .pin1" to="net.V5" />
      <trace from=".R_RAND109 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin1" to="net.V5" />
      <trace from=".J1 > .pin4" to="net.GND" />
      <trace from=".J1 > .pin2" to=".U1 > .pin9" />
      <trace from=".J1 > .pin3" to=".U1 > .pin10" />
      <trace from=".J2 > .pin18" to="net.V5" />
      <trace from=".J2 > .pin17" to="net.GND" />
      <trace from=".J2 > .pin20" to="net.GND" />
      <trace from=".J2 > .pin21" to="net.GND" />
      <trace from=".J2 > .pin22" to="net.GND" />
      <trace from=".J2 > .pin23" to="net.GND" />
      <trace name="J2_U1_01" from=".J2 > .pin1" to=".U1 > .pin11" />
      <trace name="J2_U1_02" from=".J2 > .pin2" to=".U1 > .pin12" />
      <trace name="J2_U1_03" from=".J2 > .pin3" to=".U1 > .pin13" />
      <trace name="J2_U1_04" from=".J2 > .pin4" to=".U1 > .pin14" />
      <trace name="J2_U1_05" from=".J2 > .pin5" to=".U1 > .pin15" />
      <trace name="J2_U1_06" from=".J2 > .pin6" to=".U1 > .pin16" />
      <trace name="J2_U1_07" from=".J2 > .pin7" to=".U1 > .pin17" />
      <trace name="J2_U1_08" from=".J2 > .pin8" to=".U1 > .pin18" />
      <trace name="J2_U1_09" from=".J2 > .pin9" to=".U1 > .pin19" />
      <trace name="J2_U1_10" from=".J2 > .pin10" to=".U1 > .pin20" />
      <trace name="J2_U1_11" from=".J2 > .pin11" to=".U1 > .pin21" />
      <trace name="J2_U1_12" from=".J2 > .pin12" to=".U1 > .pin22" />
      <trace name="J2_U1_13" from=".J2 > .pin13" to=".U1 > .pin23" />
      <trace name="J2_U1_14" from=".J2 > .pin14" to=".U1 > .pin24" />
      <trace name="J2_U1_15" from=".J2 > .pin15" to=".U1 > .pin25" />
      <trace name="J2_U1_16" from=".J2 > .pin16" to=".U1 > .pin26" />
      <trace name="J2_U1_17" from=".J2 > .pin19" to=".U1 > .pin27" />
      <trace from=".J3 > .pin1" to="net.V5" />
      <trace from=".J3 > .pin2" to="net.GND" />
      <trace from=".J3 > .pin3" to="net.GND" />
      <trace from=".J4 > .pin1" to="net.V5" />
      <trace from=".J4 > .pin4" to="net.GND" />
      <trace from=".J4 > .pin2" to=".U1 > .pin28" />
      <trace from=".J4 > .pin3" to=".U1 > .pin29" />
      <trace from=".U1 > .pin30" to="net.SDA" />
      <trace from=".U1 > .pin31" to="net.SCL" />
      <trace from=".U_AUX1 > .pin1" to="net.V5" />
      <trace from=".U_AUX1 > .pin20" to="net.GND" />
      <trace from=".U_AUX2 > .pin1" to="net.V5" />
      <trace from=".U_AUX2 > .pin4" to="net.GND" />
      <trace from=".U_AUX3 > .pin1" to="net.V5" />
      <trace from=".U_AUX3 > .pin20" to="net.GND" />
      <trace from=".U_AUX4 > .pin1" to="net.V5" />
      <trace from=".U_AUX4 > .pin20" to="net.GND" />
      <trace from=".U_AUX5 > .pin1" to="net.V5" />
      <trace from=".U_AUX5 > .pin20" to="net.GND" />
      <trace from=".U_AUX6 > .pin1" to="net.V5" />
      <trace from=".U_AUX6 > .pin20" to="net.GND" />
      <trace from=".U_AUX7 > .pin1" to="net.V5" />
      <trace from=".U_AUX7 > .pin20" to="net.GND" />
      <trace from=".Q8 > .pin2" to="net.V5" />
      <trace from=".Q8 > .pin3" to="net.GND" />
      <trace from=".Q9 > .pin2" to="net.V5" />
      <trace from=".Q9 > .pin3" to="net.GND" />
      <trace from=".Q10 > .pin2" to="net.V5" />
      <trace from=".Q10 > .pin3" to="net.GND" />
      <trace from=".U_AUX1 > .pin2" to=".U1 > .pin32" />
      <trace from=".U_AUX1 > .pin3" to=".U1 > .pin33" />
      <trace from=".U_AUX1 > .pin4" to=".U1 > .pin34" />
      <trace from=".U_AUX1 > .pin5" to=".U1 > .pin35" />
      <trace from=".U_AUX1 > .pin6" to=".U1 > .pin36" />
      <trace from=".U_AUX1 > .pin7" to=".U1 > .pin37" />
      <trace from=".U_AUX1 > .pin8" to=".U1 > .pin38" />
      <trace from=".U_AUX1 > .pin9" to=".U1 > .pin39" />
      <trace from=".U_AUX1 > .pin10" to=".U1 > .pin40" />
      <trace from=".U_AUX1 > .pin11" to=".U1 > .pin41" />
      <trace from=".U_AUX1 > .pin12" to=".U1 > .pin42" />
      <trace from=".U_AUX1 > .pin13" to=".U1 > .pin43" />
      <trace from=".U_AUX1 > .pin14" to=".U1 > .pin44" />
      <trace from=".U_AUX1 > .pin15" to=".U1 > .pin45" />
      <trace from=".U_AUX1 > .pin16" to=".U1 > .pin46" />
      <trace from=".U_AUX1 > .pin17" to=".U1 > .pin47" />
      <trace from=".U_AUX1 > .pin18" to=".U1 > .pin48" />
      <trace from=".U_AUX1 > .pin19" to=".U1 > .pin49" />
      <trace from=".U_AUX2 > .pin2" to=".U1 > .pin50" />
      <trace from=".U_AUX2 > .pin3" to=".U1 > .pin51" />
      <trace from=".U_AUX3 > .pin2" to=".U1 > .pin52" />
      <trace from=".U_AUX3 > .pin3" to=".U1 > .pin53" />
      <trace from=".U_AUX3 > .pin4" to=".U1 > .pin54" />
      <trace from=".U_AUX3 > .pin5" to=".U1 > .pin55" />
      <trace from=".U_AUX3 > .pin6" to=".U1 > .pin56" />
      <trace from=".U_AUX3 > .pin7" to=".U1 > .pin57" />
      <trace from=".U_AUX3 > .pin8" to=".U1 > .pin58" />
      <trace from=".U_AUX3 > .pin9" to=".U1 > .pin59" />
      <trace from=".U_AUX3 > .pin10" to=".U1 > .pin60" />
      <trace from=".U_AUX3 > .pin11" to=".U1 > .pin61" />
      <trace from=".U_AUX3 > .pin12" to=".U1 > .pin62" />
      <trace from=".U_AUX3 > .pin13" to=".U1 > .pin63" />
      <trace from=".U_AUX3 > .pin14" to=".U1 > .pin64" />
      <trace from=".U_AUX3 > .pin15" to=".U1 > .pin33" />
      <trace from=".U_AUX3 > .pin16" to=".U1 > .pin34" />
      <trace from=".U_AUX3 > .pin17" to=".U1 > .pin35" />
      <trace from=".U_AUX3 > .pin18" to=".U1 > .pin36" />
      <trace from=".U_AUX3 > .pin19" to=".U1 > .pin37" />
      <trace from=".U_AUX4 > .pin2" to=".U1 > .pin14" />
      <trace from=".U_AUX4 > .pin3" to=".U1 > .pin15" />
      <trace from=".U_AUX4 > .pin4" to=".U1 > .pin16" />
      <trace from=".U_AUX4 > .pin5" to=".U1 > .pin17" />
      <trace from=".U_AUX4 > .pin6" to=".U1 > .pin18" />
      <trace from=".U_AUX4 > .pin7" to=".U1 > .pin19" />
      <trace from=".U_AUX4 > .pin8" to=".U1 > .pin20" />
      <trace from=".U_AUX4 > .pin9" to=".U1 > .pin21" />
      <trace from=".U_AUX4 > .pin10" to=".U1 > .pin59" />
      <trace from=".U_AUX4 > .pin11" to=".U1 > .pin60" />
      <trace from=".U_AUX4 > .pin12" to=".U1 > .pin61" />
      <trace from=".U_AUX4 > .pin13" to=".U1 > .pin62" />
      <trace from=".U_AUX4 > .pin14" to=".U1 > .pin63" />
      <trace from=".U_AUX4 > .pin15" to=".U1 > .pin64" />
      <trace from=".U_AUX4 > .pin16" to=".U1 > .pin1" />
      <trace from=".U_AUX4 > .pin17" to=".U1 > .pin2" />
      <trace from=".U_AUX4 > .pin18" to=".U1 > .pin3" />
      <trace from=".U_AUX4 > .pin19" to=".U1 > .pin4" />
      <trace from=".U_AUX5 > .pin2" to=".U1 > .pin15" />
      <trace from=".U_AUX5 > .pin3" to=".U1 > .pin16" />
      <trace from=".U_AUX5 > .pin4" to=".U1 > .pin17" />
      <trace from=".U_AUX5 > .pin5" to=".U1 > .pin18" />
      <trace from=".U_AUX5 > .pin6" to=".U1 > .pin19" />
      <trace from=".U_AUX5 > .pin7" to=".U1 > .pin20" />
      <trace from=".U_AUX5 > .pin8" to=".U1 > .pin21" />
      <trace from=".U_AUX5 > .pin9" to=".U1 > .pin22" />
      <trace from=".U_AUX5 > .pin10" to=".U1 > .pin26" />
      <trace from=".U_AUX5 > .pin11" to=".U1 > .pin27" />
      <trace from=".U_AUX5 > .pin12" to=".U1 > .pin28" />
      <trace from=".U_AUX5 > .pin13" to=".U1 > .pin29" />
      <trace from=".U_AUX5 > .pin14" to=".U1 > .pin30" />
      <trace from=".U_AUX5 > .pin15" to=".U1 > .pin31" />
      <trace from=".U_AUX5 > .pin16" to=".U1 > .pin32" />
      <trace from=".U_AUX5 > .pin17" to=".U1 > .pin33" />
      <trace from=".U_AUX5 > .pin18" to=".U1 > .pin34" />
      <trace from=".U_AUX5 > .pin19" to=".U1 > .pin35" />
      <trace from=".U_AUX6 > .pin2" to=".U1 > .pin16" />
      <trace from=".U_AUX6 > .pin3" to=".U1 > .pin17" />
      <trace from=".U_AUX6 > .pin4" to=".U1 > .pin18" />
      <trace from=".U_AUX6 > .pin5" to=".U1 > .pin19" />
      <trace from=".U_AUX6 > .pin6" to=".U1 > .pin20" />
      <trace from=".U_AUX6 > .pin7" to=".U1 > .pin21" />
      <trace from=".U_AUX6 > .pin8" to=".U1 > .pin22" />
      <trace from=".U_AUX6 > .pin9" to=".U1 > .pin23" />
      <trace from=".U_AUX6 > .pin10" to=".U1 > .pin57" />
      <trace from=".U_AUX6 > .pin11" to=".U1 > .pin58" />
      <trace from=".U_AUX6 > .pin12" to=".U1 > .pin59" />
      <trace from=".U_AUX6 > .pin13" to=".U1 > .pin60" />
      <trace from=".U_AUX6 > .pin14" to=".U1 > .pin61" />
      <trace from=".U_AUX6 > .pin15" to=".U1 > .pin62" />
      <trace from=".U_AUX6 > .pin16" to=".U1 > .pin63" />
      <trace from=".U_AUX6 > .pin17" to=".U1 > .pin64" />
      <trace from=".U_AUX6 > .pin18" to=".U1 > .pin1" />
      <trace from=".U_AUX6 > .pin19" to=".U1 > .pin2" />
      <trace from=".U_AUX7 > .pin2" to=".U1 > .pin17" />
      <trace from=".U_AUX7 > .pin3" to=".U1 > .pin18" />
      <trace from=".U_AUX7 > .pin4" to=".U1 > .pin19" />
      <trace from=".U_AUX7 > .pin5" to=".U1 > .pin20" />
      <trace from=".U_AUX7 > .pin6" to=".U1 > .pin21" />
      <trace from=".U_AUX7 > .pin7" to=".U1 > .pin22" />
      <trace from=".U_AUX7 > .pin8" to=".U1 > .pin23" />
      <trace from=".U_AUX7 > .pin9" to=".U1 > .pin24" />
      <trace from=".U_AUX7 > .pin10" to=".U1 > .pin24" />
      <trace from=".U_AUX7 > .pin11" to=".U1 > .pin25" />
      <trace from=".U_AUX7 > .pin12" to=".U1 > .pin26" />
      <trace from=".U_AUX7 > .pin13" to=".U1 > .pin27" />
      <trace from=".U_AUX7 > .pin14" to=".U1 > .pin28" />
      <trace from=".U_AUX7 > .pin15" to=".U1 > .pin29" />
      <trace from=".U_AUX7 > .pin16" to=".U1 > .pin30" />
      <trace from=".U_AUX7 > .pin17" to=".U1 > .pin31" />
      <trace from=".U_AUX7 > .pin18" to=".U1 > .pin32" />
      <trace from=".U_AUX7 > .pin19" to=".U1 > .pin33" />
      <trace from=".Q8 > .pin1" to=".U1 > .pin26" />
      <trace from=".Q9 > .pin1" to=".U1 > .pin27" />
      <trace from=".Q10 > .pin1" to=".U1 > .pin3" />
    </board>
  )
}
