import { HDMI_001_19PCBTP } from "./parts/HDMI_001_19PCBTP"
import { pinLabels } from "./pinLabels"

export default function Example50() {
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

      <HDMI_001_19PCBTP
        name="J1"
        pcbX={-22.55}
        pcbY={0}
        pcbRotation={270}
        allowOffBoard
      />
      <capacitor
        name="CJ1_1"
        pcbX={-13.71}
        pcbY={-1.8}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="RJ1_2"
        pcbX={-13.71}
        pcbY={-0.1}
        pcbRotation={270}
        footprint="0402"
        resistance="22R"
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
        pcbY={0}
        footprint="bga64_p0.8mm"
        pinLabels={pinLabels(64)}
      />
      <capacitor
        name="C11"
        pcbX={-6.542}
        pcbY={-8.795}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C13"
        pcbX={5}
        pcbY={-7.761}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R14"
        pcbX={-8.432}
        pcbY={-8.355}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <resistor
        name="R18"
        pcbX={-4.652}
        pcbY={-8.355}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <resistor
        name="R12"
        pcbX={0}
        pcbY={-7.025}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C15"
        pcbX={0}
        pcbY={7.025}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R16"
        pcbX={-7.11}
        pcbY={0}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C17"
        pcbX={7.33}
        pcbY={0}
        footprint="0402"
        capacitance="100nF"
      />
      <chip
        name="Q1"
        pcbX={12.893}
        pcbY={-3.978}
        pcbRotation={90}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA1_1"
        pcbX={12.918}
        pcbY={0.122}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX2"
        pcbX={17.028}
        pcbY={4.892}
        pcbRotation={180}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA2_1"
        pcbX={20.932}
        pcbY={9.102}
        footprint="0603"
        capacitance="1uF"
      />
      <resistor
        name="RA2_2"
        pcbX={21.501}
        pcbY={7.771}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX3"
        pcbX={26.532}
        pcbY={-3.995}
        pcbRotation={270}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA3_1"
        pcbX={22.68}
        pcbY={-3.096}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="U_AUX4"
        pcbX={21.516}
        pcbY={-13.57}
        footprint="pushbutton_6x6"
        pinLabels={pinLabels(4)}
      />
      <capacitor
        name="CA4_1"
        pcbX={27.408}
        pcbY={-17.18}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="U_AUX5"
        pcbX={26.407}
        pcbY={4.506}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA5_1"
        pcbX={26.926}
        pcbY={0.296}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="Q6"
        pcbX={26.06}
        pcbY={13.858}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA6_1"
        pcbX={28.308}
        pcbY={8.868}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="Q7"
        pcbX={17.793}
        pcbY={-2.013}
        pcbRotation={270}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA7_1"
        pcbX={21.109}
        pcbY={1.517}
        footprint="0603"
        resistance="4.7k"
      />
      <capacitor
        name="CA7_2"
        pcbX={16.771}
        pcbY={-5.063}
        pcbRotation={180}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="Q8"
        pcbX={20.618}
        pcbY={16.908}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA8_1"
        pcbX={15.048}
        pcbY={18.798}
        pcbRotation={180}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="Q9"
        pcbX={15.372}
        pcbY={11.845}
        pcbRotation={90}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA9_1"
        pcbX={15.792}
        pcbY={15.945}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <resistor
        name="R_RAND1"
        pcbX={-14.502}
        pcbY={16.347}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND2"
        pcbX={-11.181}
        pcbY={9.245}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND3"
        pcbX={-22.627}
        pcbY={-16.318}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND4"
        pcbX={-18.773}
        pcbY={15.338}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND5"
        pcbX={5.802}
        pcbY={5.05}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND6"
        pcbX={11.45}
        pcbY={3.235}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND7"
        pcbX={7.087}
        pcbY={-6.309}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND8"
        pcbX={29.184}
        pcbY={-17.741}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND9"
        pcbX={-12.811}
        pcbY={-7.8}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND10"
        pcbX={12.588}
        pcbY={-13.565}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND11"
        pcbX={-5.896}
        pcbY={5.238}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND12"
        pcbX={-17.36}
        pcbY={-17.127}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND13"
        pcbX={27.887}
        pcbY={-8.112}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND14"
        pcbX={-17.592}
        pcbY={18.222}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND15"
        pcbX={-22.021}
        pcbY={-14.27}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND16"
        pcbX={-23.544}
        pcbY={13.833}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND17"
        pcbX={-10.628}
        pcbY={3.327}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND18"
        pcbX={1.498}
        pcbY={-14.419}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND19"
        pcbX={-16.497}
        pcbY={-10.185}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND20"
        pcbX={22.029}
        pcbY={-0.862}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND21"
        pcbX={4.68}
        pcbY={7.258}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND22"
        pcbX={-12.567}
        pcbY={3.283}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND23"
        pcbX={-9.472}
        pcbY={11.622}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND24"
        pcbX={-8.168}
        pcbY={5.55}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND25"
        pcbX={-4.085}
        pcbY={11.962}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND26"
        pcbX={-12.069}
        pcbY={6.788}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND27"
        pcbX={8.57}
        pcbY={18.029}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND28"
        pcbX={-6.529}
        pcbY={10.898}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND29"
        pcbX={13.364}
        pcbY={-8.318}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND30"
        pcbX={-15.101}
        pcbY={18.268}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND31"
        pcbX={-0.846}
        pcbY={8.361}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND32"
        pcbX={-24.682}
        pcbY={15.071}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND33"
        pcbX={5.615}
        pcbY={-1.684}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND34"
        pcbX={-28.104}
        pcbY={-15.591}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND35"
        pcbX={-12.676}
        pcbY={14.038}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND36"
        pcbX={-19.763}
        pcbY={-11.535}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND37"
        pcbX={-9.851}
        pcbY={-3.083}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND38"
        pcbX={-0.422}
        pcbY={10.549}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND39"
        pcbX={-4.536}
        pcbY={9.398}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND40"
        pcbX={-25.087}
        pcbY={18.702}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND41"
        pcbX={-16.432}
        pcbY={-14.521}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND42"
        pcbX={-16.175}
        pcbY={-13.092}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND43"
        pcbX={5.934}
        pcbY={12.409}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND44"
        pcbX={11.891}
        pcbY={15.119}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND45"
        pcbX={-10.713}
        pcbY={12.677}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND46"
        pcbX={13.506}
        pcbY={-10.419}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND47"
        pcbX={22.203}
        pcbY={4.716}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND48"
        pcbX={9.652}
        pcbY={-10.106}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND49"
        pcbX={-8.274}
        pcbY={18.624}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND50"
        pcbX={-22.005}
        pcbY={-12.105}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND51"
        pcbX={27.606}
        pcbY={-13.538}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND52"
        pcbX={2.384}
        pcbY={-8.63}
        pcbRotation={270}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND53"
        pcbX={4.528}
        pcbY={11.177}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND54"
        pcbX={-28.073}
        pcbY={12.301}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND55"
        pcbX={0.801}
        pcbY={5.676}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND56"
        pcbX={-23.414}
        pcbY={9.988}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND57"
        pcbX={-13.618}
        pcbY={-10.89}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND58"
        pcbX={-13.426}
        pcbY={11.03}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND59"
        pcbX={-8.877}
        pcbY={-11.153}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND60"
        pcbX={-6.502}
        pcbY={9.428}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND61"
        pcbX={5.55}
        pcbY={-5.299}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND62"
        pcbX={27.502}
        pcbY={-15.363}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND63"
        pcbX={-15.429}
        pcbY={12.369}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND64"
        pcbX={-27.242}
        pcbY={-10.717}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND65"
        pcbX={8.597}
        pcbY={5.084}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND66"
        pcbX={-1.46}
        pcbY={-11.298}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND67"
        pcbX={-14.219}
        pcbY={-17.461}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND68"
        pcbX={-12.726}
        pcbY={-14.235}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND69"
        pcbX={-26.239}
        pcbY={10.899}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND70"
        pcbX={12.472}
        pcbY={7.455}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND71"
        pcbX={-25.759}
        pcbY={-17.086}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND72"
        pcbX={20.505}
        pcbY={12.234}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND73"
        pcbX={-22.857}
        pcbY={18.694}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND74"
        pcbX={-10.694}
        pcbY={17.517}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND75"
        pcbX={0.053}
        pcbY={-14.842}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND76"
        pcbX={-9.417}
        pcbY={5.012}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND77"
        pcbX={-18.234}
        pcbY={-12.949}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND78"
        pcbX={-20.08}
        pcbY={19.371}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND79"
        pcbX={-5.512}
        pcbY={-11.589}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND80"
        pcbX={-22.007}
        pcbY={14.566}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND81"
        pcbX={-11.449}
        pcbY={-3.278}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND82"
        pcbX={8.218}
        pcbY={13.514}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND83"
        pcbX={-2.395}
        pcbY={-7.692}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND84"
        pcbX={6.575}
        pcbY={8.449}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND85"
        pcbX={26.804}
        pcbY={10.144}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND86"
        pcbX={5.2}
        pcbY={-0.198}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND87"
        pcbX={-20.258}
        pcbY={15.549}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND88"
        pcbX={-16.505}
        pcbY={15.516}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND89"
        pcbX={9.195}
        pcbY={8.705}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND90"
        pcbX={-10.494}
        pcbY={-6.032}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND91"
        pcbX={17.788}
        pcbY={-6.745}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND92"
        pcbX={15.198}
        pcbY={-17.791}
        pcbRotation={270}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND93"
        pcbX={9.243}
        pcbY={-4.168}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND94"
        pcbX={12.702}
        pcbY={1.76}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND95"
        pcbX={-12.079}
        pcbY={5.625}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND96"
        pcbX={-11.95}
        pcbY={1.113}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND97"
        pcbX={-14.938}
        pcbY={-11.108}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND98"
        pcbX={-6.249}
        pcbY={7.592}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND99"
        pcbX={-15.153}
        pcbY={-7.037}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND100"
        pcbX={-27.602}
        pcbY={9.63}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND101"
        pcbX={-8.471}
        pcbY={10.248}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND102"
        pcbX={-9.649}
        pcbY={0.435}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND103"
        pcbX={0.348}
        pcbY={-17.536}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND104"
        pcbX={11.664}
        pcbY={13.543}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND105"
        pcbX={24.388}
        pcbY={9.376}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND106"
        pcbX={-9.559}
        pcbY={8.036}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND107"
        pcbX={-3.334}
        pcbY={5.667}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND108"
        pcbX={7.644}
        pcbY={-3.944}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND109"
        pcbX={12.672}
        pcbY={18.607}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND110"
        pcbX={29.054}
        pcbY={14.088}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND111"
        pcbX={6.487}
        pcbY={-9.298}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND112"
        pcbX={-18.033}
        pcbY={11.148}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND113"
        pcbX={-21.075}
        pcbY={-10.001}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND114"
        pcbX={28.682}
        pcbY={-11.692}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND115"
        pcbX={-5.624}
        pcbY={2.034}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND116"
        pcbX={12.417}
        pcbY={-17.622}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND117"
        pcbX={-28.477}
        pcbY={15.934}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND118"
        pcbX={2.507}
        pcbY={8.921}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND119"
        pcbX={-14.238}
        pcbY={8.977}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND120"
        pcbX={21.87}
        pcbY={-5.716}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND121"
        pcbX={-24.905}
        pcbY={-14.528}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND122"
        pcbX={-19.574}
        pcbY={-16.699}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND123"
        pcbX={-20.677}
        pcbY={12.018}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND124"
        pcbX={-6.912}
        pcbY={-7.086}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND125"
        pcbX={12.263}
        pcbY={5.275}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />

      <trace from=".J1 > .pin1" to=".CJ1_1 > .pin1" />
      <trace from=".CJ1_1 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin2" to=".RJ1_2 > .pin1" />
      <trace from=".RJ1_2 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin8" to=".R18 > .pin1" />
      <trace from=".R18 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin5" to=".C15 > .pin1" />
      <trace from=".C15 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin6" to=".R16 > .pin1" />
      <trace from=".R16 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin7" to=".C17 > .pin1" />
      <trace from=".C17 > .pin2" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".RA1_1 > .pin1" />
      <trace from=".RA1_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX2 > .pin1" to=".CA2_1 > .pin1" />
      <trace from=".CA2_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX2 > .pin2" to=".RA2_2 > .pin1" />
      <trace from=".RA2_2 > .pin2" to="net.GND" />
      <trace from=".U_AUX3 > .pin1" to=".RA3_1 > .pin1" />
      <trace from=".RA3_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX4 > .pin1" to=".CA4_1 > .pin1" />
      <trace from=".CA4_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX5 > .pin1" to=".RA5_1 > .pin1" />
      <trace from=".RA5_1 > .pin2" to="net.GND" />
      <trace from=".Q6 > .pin1" to=".CA6_1 > .pin1" />
      <trace from=".CA6_1 > .pin2" to="net.GND" />
      <trace from=".Q7 > .pin1" to=".RA7_1 > .pin1" />
      <trace from=".RA7_1 > .pin2" to="net.GND" />
      <trace from=".Q7 > .pin2" to=".CA7_2 > .pin1" />
      <trace from=".CA7_2 > .pin2" to="net.GND" />
      <trace from=".Q8 > .pin1" to=".CA8_1 > .pin1" />
      <trace from=".CA8_1 > .pin2" to="net.GND" />
      <trace from=".Q9 > .pin1" to=".RA9_1 > .pin1" />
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
      <trace from=".C_RAND110 > .pin1" to="net.V5" />
      <trace from=".C_RAND110 > .pin2" to="net.GND" />
      <trace from=".R_RAND111 > .pin1" to="net.V5" />
      <trace from=".R_RAND111 > .pin2" to="net.GND" />
      <trace from=".C_RAND112 > .pin1" to="net.V5" />
      <trace from=".C_RAND112 > .pin2" to="net.GND" />
      <trace from=".R_RAND113 > .pin1" to="net.V5" />
      <trace from=".R_RAND113 > .pin2" to="net.GND" />
      <trace from=".C_RAND114 > .pin1" to="net.V5" />
      <trace from=".C_RAND114 > .pin2" to="net.GND" />
      <trace from=".R_RAND115 > .pin1" to="net.V5" />
      <trace from=".R_RAND115 > .pin2" to="net.GND" />
      <trace from=".C_RAND116 > .pin1" to="net.V5" />
      <trace from=".C_RAND116 > .pin2" to="net.GND" />
      <trace from=".R_RAND117 > .pin1" to="net.V5" />
      <trace from=".R_RAND117 > .pin2" to="net.GND" />
      <trace from=".C_RAND118 > .pin1" to="net.V5" />
      <trace from=".C_RAND118 > .pin2" to="net.GND" />
      <trace from=".R_RAND119 > .pin1" to="net.V5" />
      <trace from=".R_RAND119 > .pin2" to="net.GND" />
      <trace from=".C_RAND120 > .pin1" to="net.V5" />
      <trace from=".C_RAND120 > .pin2" to="net.GND" />
      <trace from=".R_RAND121 > .pin1" to="net.V5" />
      <trace from=".R_RAND121 > .pin2" to="net.GND" />
      <trace from=".C_RAND122 > .pin1" to="net.V5" />
      <trace from=".C_RAND122 > .pin2" to="net.GND" />
      <trace from=".R_RAND123 > .pin1" to="net.V5" />
      <trace from=".R_RAND123 > .pin2" to="net.GND" />
      <trace from=".C_RAND124 > .pin1" to="net.V5" />
      <trace from=".C_RAND124 > .pin2" to="net.GND" />
      <trace from=".R_RAND125 > .pin1" to="net.V5" />
      <trace from=".R_RAND125 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin18" to="net.V5" />
      <trace from=".J1 > .pin17" to="net.GND" />
      <trace from=".J1 > .pin20" to="net.GND" />
      <trace from=".J1 > .pin21" to="net.GND" />
      <trace from=".J1 > .pin22" to="net.GND" />
      <trace from=".J1 > .pin23" to="net.GND" />
      <trace name="J1_U1_01" from=".J1 > .pin1" to=".U1 > .pin9" />
      <trace name="J1_U1_02" from=".J1 > .pin2" to=".U1 > .pin10" />
      <trace name="J1_U1_03" from=".J1 > .pin3" to=".U1 > .pin11" />
      <trace name="J1_U1_04" from=".J1 > .pin4" to=".U1 > .pin12" />
      <trace name="J1_U1_05" from=".J1 > .pin5" to=".U1 > .pin13" />
      <trace name="J1_U1_06" from=".J1 > .pin6" to=".U1 > .pin14" />
      <trace name="J1_U1_07" from=".J1 > .pin7" to=".U1 > .pin15" />
      <trace name="J1_U1_08" from=".J1 > .pin8" to=".U1 > .pin16" />
      <trace name="J1_U1_09" from=".J1 > .pin9" to=".U1 > .pin17" />
      <trace name="J1_U1_10" from=".J1 > .pin10" to=".U1 > .pin18" />
      <trace name="J1_U1_11" from=".J1 > .pin11" to=".U1 > .pin19" />
      <trace name="J1_U1_12" from=".J1 > .pin12" to=".U1 > .pin20" />
      <trace name="J1_U1_13" from=".J1 > .pin13" to=".U1 > .pin21" />
      <trace name="J1_U1_14" from=".J1 > .pin14" to=".U1 > .pin22" />
      <trace name="J1_U1_15" from=".J1 > .pin15" to=".U1 > .pin23" />
      <trace name="J1_U1_16" from=".J1 > .pin16" to=".U1 > .pin24" />
      <trace name="J1_U1_17" from=".J1 > .pin19" to=".U1 > .pin25" />
      <trace from=".J2 > .pin1" to="net.V5" />
      <trace from=".J2 > .pin4" to="net.GND" />
      <trace from=".J2 > .pin2" to=".U1 > .pin26" />
      <trace from=".J2 > .pin3" to=".U1 > .pin27" />
      <trace from=".J3 > .pin1" to="net.V5" />
      <trace from=".J3 > .pin2" to="net.GND" />
      <trace from=".J3 > .pin3" to="net.GND" />
      <trace from=".J4 > .pin1" to="net.V5" />
      <trace from=".J4 > .pin4" to="net.GND" />
      <trace from=".J4 > .pin2" to=".U1 > .pin28" />
      <trace from=".J4 > .pin3" to=".U1 > .pin29" />
      <trace from=".U1 > .pin30" to="net.SDA" />
      <trace from=".U1 > .pin31" to="net.SCL" />
      <trace from=".Q1 > .pin2" to="net.V5" />
      <trace from=".Q1 > .pin3" to="net.GND" />
      <trace from=".U_AUX2 > .pin1" to="net.V5" />
      <trace from=".U_AUX2 > .pin20" to="net.GND" />
      <trace from=".U_AUX3 > .pin1" to="net.V5" />
      <trace from=".U_AUX3 > .pin20" to="net.GND" />
      <trace from=".U_AUX4 > .pin1" to="net.V5" />
      <trace from=".U_AUX4 > .pin4" to="net.GND" />
      <trace from=".U_AUX5 > .pin1" to="net.V5" />
      <trace from=".U_AUX5 > .pin20" to="net.GND" />
      <trace from=".Q6 > .pin2" to="net.V5" />
      <trace from=".Q6 > .pin3" to="net.GND" />
      <trace from=".Q7 > .pin2" to="net.V5" />
      <trace from=".Q7 > .pin3" to="net.GND" />
      <trace from=".Q8 > .pin2" to="net.V5" />
      <trace from=".Q8 > .pin3" to="net.GND" />
      <trace from=".Q9 > .pin2" to="net.V5" />
      <trace from=".Q9 > .pin3" to="net.GND" />
      <trace from=".Q1 > .pin1" to=".U1 > .pin32" />
      <trace from=".U_AUX2 > .pin2" to=".U1 > .pin33" />
      <trace from=".U_AUX2 > .pin3" to=".U1 > .pin34" />
      <trace from=".U_AUX2 > .pin4" to=".U1 > .pin35" />
      <trace from=".U_AUX2 > .pin5" to=".U1 > .pin36" />
      <trace from=".U_AUX2 > .pin6" to=".U1 > .pin37" />
      <trace from=".U_AUX2 > .pin7" to=".U1 > .pin38" />
      <trace from=".U_AUX2 > .pin8" to=".U1 > .pin39" />
      <trace from=".U_AUX2 > .pin9" to=".U1 > .pin40" />
      <trace from=".U_AUX2 > .pin10" to=".U1 > .pin41" />
      <trace from=".U_AUX2 > .pin11" to=".U1 > .pin42" />
      <trace from=".U_AUX2 > .pin12" to=".U1 > .pin43" />
      <trace from=".U_AUX2 > .pin13" to=".U1 > .pin44" />
      <trace from=".U_AUX2 > .pin14" to=".U1 > .pin45" />
      <trace from=".U_AUX2 > .pin15" to=".U1 > .pin46" />
      <trace from=".U_AUX2 > .pin16" to=".U1 > .pin47" />
      <trace from=".U_AUX2 > .pin17" to=".U1 > .pin48" />
      <trace from=".U_AUX2 > .pin18" to=".U1 > .pin49" />
      <trace from=".U_AUX2 > .pin19" to=".U1 > .pin50" />
      <trace from=".U_AUX3 > .pin2" to=".U1 > .pin51" />
      <trace from=".U_AUX3 > .pin3" to=".U1 > .pin52" />
      <trace from=".U_AUX3 > .pin4" to=".U1 > .pin53" />
      <trace from=".U_AUX3 > .pin5" to=".U1 > .pin54" />
      <trace from=".U_AUX3 > .pin6" to=".U1 > .pin55" />
      <trace from=".U_AUX3 > .pin7" to=".U1 > .pin56" />
      <trace from=".U_AUX3 > .pin8" to=".U1 > .pin57" />
      <trace from=".U_AUX3 > .pin9" to=".U1 > .pin58" />
      <trace from=".U_AUX3 > .pin10" to=".U1 > .pin59" />
      <trace from=".U_AUX3 > .pin11" to=".U1 > .pin60" />
      <trace from=".U_AUX3 > .pin12" to=".U1 > .pin61" />
      <trace from=".U_AUX3 > .pin13" to=".U1 > .pin62" />
      <trace from=".U_AUX3 > .pin14" to=".U1 > .pin63" />
      <trace from=".U_AUX3 > .pin15" to=".U1 > .pin64" />
      <trace from=".U_AUX3 > .pin16" to=".U1 > .pin34" />
      <trace from=".U_AUX3 > .pin17" to=".U1 > .pin35" />
      <trace from=".U_AUX3 > .pin18" to=".U1 > .pin36" />
      <trace from=".U_AUX3 > .pin19" to=".U1 > .pin37" />
      <trace from=".U_AUX4 > .pin2" to=".U1 > .pin14" />
      <trace from=".U_AUX4 > .pin3" to=".U1 > .pin15" />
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
      <trace from=".Q6 > .pin1" to=".U1 > .pin24" />
      <trace from=".Q7 > .pin1" to=".U1 > .pin25" />
      <trace from=".Q8 > .pin1" to=".U1 > .pin26" />
      <trace from=".Q9 > .pin1" to=".U1 > .pin27" />
    </board>
  )
}
