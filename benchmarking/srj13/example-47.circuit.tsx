import { HDMI_001_19PCBTP } from "./parts/HDMI_001_19PCBTP"
import { SP3232EEN_L_TR } from "./parts/SP3232EEN_L_TR"
import { pinLabels } from "./pinLabels"

export default function Example47() {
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
        name="J3_U1"
        routingPhaseIndex={0}
        connections={[
          "J3_U1_01",
          "J3_U1_02",
          "J3_U1_03",
          "J3_U1_04",
          "J3_U1_05",
          "J3_U1_06",
          "J3_U1_07",
          "J3_U1_08",
          "J3_U1_09",
          "J3_U1_10",
          "J3_U1_11",
          "J3_U1_12",
          "J3_U1_13",
          "J3_U1_14",
          "J3_U1_15",
          "J3_U1_16",
          "J3_U1_17",
        ]}
      />

      <chip
        name="J1"
        pcbX={-25.09}
        pcbY={0}
        pcbRotation={90}
        allowOffBoard
        footprint="pinrow4_rows2_p2.56mm"
        pinLabels={pinLabels(4)}
      />
      <SP3232EEN_L_TR
        name="J2"
        pcbX={25.1}
        pcbY={0}
        pcbRotation={-90}
        allowOffBoard
      />
      <HDMI_001_19PCBTP
        name="J3"
        pcbX={-7.09}
        pcbY={12.55}
        pcbRotation={180}
        allowOffBoard
      />
      <capacitor
        name="CJ3_1"
        pcbX={-8.532}
        pcbY={4.29}
        footprint="0201"
        capacitance="100nF"
      />
      <chip
        name="J4"
        pcbX={10.3}
        pcbY={16.37}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow3_rows1_p2.56mm"
        pinLabels={pinLabels(3)}
      />
      <chip
        name="U1"
        pcbX={0}
        pcbY={-4}
        footprint="bga64_p0.8mm"
        pinLabels={pinLabels(64)}
      />
      <capacitor
        name="C11"
        pcbX={-5.445}
        pcbY={-11.92}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R12"
        pcbX={-7.568}
        pcbY={1.418}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C13"
        pcbX={1.935}
        pcbY={-11.895}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <capacitor
        name="C15"
        pcbX={-8.8}
        pcbY={-9.501}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R18"
        pcbX={-2.89}
        pcbY={-12.8}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <resistor
        name="R112"
        pcbX={0.045}
        pcbY={-12.135}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <resistor
        name="R14"
        pcbX={0}
        pcbY={2.87}
        footprint="0402"
        resistance="10k"
      />
      <resistor
        name="R16"
        pcbX={-7.11}
        pcbY={-4}
        footprint="0201"
        resistance="10k"
      />
      <chip
        name="U_AUX1"
        pcbX={-14.607}
        pcbY={-13.28}
        pcbRotation={90}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA1_1"
        pcbX={-15.617}
        pcbY={-8.08}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="Q2"
        pcbX={22.056}
        pcbY={13.684}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA2_1"
        pcbX={25.861}
        pcbY={17.784}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX3"
        pcbX={21.974}
        pcbY={-13.25}
        pcbRotation={270}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA3_1"
        pcbX={15.94}
        pcbY={-11.535}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="Q4"
        pcbX={-23.003}
        pcbY={-15.964}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA4_1"
        pcbX={-16.988}
        pcbY={-17.854}
        pcbRotation={180}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX5"
        pcbX={-22.741}
        pcbY={14.36}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA5_1"
        pcbX={-22.222}
        pcbY={10.15}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <resistor
        name="R_RAND1"
        pcbX={16.05}
        pcbY={7.155}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND2"
        pcbX={10.093}
        pcbY={1.218}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND3"
        pcbX={-3.873}
        pcbY={1.826}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND4"
        pcbX={12.075}
        pcbY={11.415}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND5"
        pcbX={-18.754}
        pcbY={0.826}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND6"
        pcbX={19.435}
        pcbY={5.237}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND7"
        pcbX={7.242}
        pcbY={4.51}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND8"
        pcbX={18.295}
        pcbY={12.093}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND9"
        pcbX={13.116}
        pcbY={9.973}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND10"
        pcbX={2.503}
        pcbY={-18.513}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND11"
        pcbX={-21.436}
        pcbY={8.292}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND12"
        pcbX={10.312}
        pcbY={7.794}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND13"
        pcbX={26.783}
        pcbY={-7.059}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND14"
        pcbX={15.342}
        pcbY={-15.703}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND15"
        pcbX={11.314}
        pcbY={-7.598}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND16"
        pcbX={-13.321}
        pcbY={-4.071}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND17"
        pcbX={-28.986}
        pcbY={-7.029}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND18"
        pcbX={7.994}
        pcbY={-4.579}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND19"
        pcbX={11.857}
        pcbY={3.553}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND20"
        pcbX={13.112}
        pcbY={8.044}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND21"
        pcbX={7.806}
        pcbY={-11.644}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND22"
        pcbX={1.632}
        pcbY={-14.54}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND23"
        pcbX={19.008}
        pcbY={-0.616}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND24"
        pcbX={16.399}
        pcbY={-2.563}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND25"
        pcbX={16.327}
        pcbY={-14.452}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND26"
        pcbX={9.18}
        pcbY={9.541}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND27"
        pcbX={-17.75}
        pcbY={9.669}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND28"
        pcbX={-4.688}
        pcbY={-13.638}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND29"
        pcbX={5.441}
        pcbY={-15.239}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND30"
        pcbX={-17.679}
        pcbY={16.575}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND31"
        pcbX={-11.942}
        pcbY={-18.632}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND32"
        pcbX={-26.534}
        pcbY={-8.311}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND33"
        pcbX={14.704}
        pcbY={11.17}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND34"
        pcbX={9.753}
        pcbY={-17.143}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND35"
        pcbX={-18.88}
        pcbY={-9.146}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND36"
        pcbX={-12.818}
        pcbY={4.597}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND37"
        pcbX={26.401}
        pcbY={11.591}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND38"
        pcbX={3.904}
        pcbY={-13.081}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND39"
        pcbX={26.353}
        pcbY={14.665}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND40"
        pcbX={13.589}
        pcbY={5.95}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND41"
        pcbX={-24.354}
        pcbY={-9.77}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND42"
        pcbX={-19.408}
        pcbY={-13.513}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND43"
        pcbX={-28.527}
        pcbY={13.577}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND44"
        pcbX={24.759}
        pcbY={7.099}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND45"
        pcbX={17.369}
        pcbY={1.03}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND46"
        pcbX={-28.861}
        pcbY={11.741}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND47"
        pcbX={-19.265}
        pcbY={5.066}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND48"
        pcbX={-26.6}
        pcbY={-12.55}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND49"
        pcbX={-26.512}
        pcbY={-17.253}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND50"
        pcbX={3.865}
        pcbY={12.11}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND51"
        pcbX={-18.893}
        pcbY={-5.857}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND52"
        pcbX={-20.99}
        pcbY={-11.052}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND53"
        pcbX={14.796}
        pcbY={-9.255}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND54"
        pcbX={-5.537}
        pcbY={-16.149}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND55"
        pcbX={-27.906}
        pcbY={17.737}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND56"
        pcbX={-23.563}
        pcbY={-12.879}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND57"
        pcbX={-11.316}
        pcbY={3.302}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND58"
        pcbX={19.958}
        pcbY={10.598}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND59"
        pcbX={8.254}
        pcbY={-9.486}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND60"
        pcbX={13.884}
        pcbY={-1.135}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND61"
        pcbX={22.543}
        pcbY={19.301}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND62"
        pcbX={22.739}
        pcbY={17.736}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND63"
        pcbX={-0.289}
        pcbY={-17.788}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND64"
        pcbX={-19.466}
        pcbY={11.707}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND65"
        pcbX={7.287}
        pcbY={-14.595}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND66"
        pcbX={14.157}
        pcbY={-18.615}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND67"
        pcbX={20.818}
        pcbY={-8.622}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND68"
        pcbX={28.47}
        pcbY={12.807}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND69"
        pcbX={2.718}
        pcbY={16.705}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND70"
        pcbX={-9.421}
        pcbY={-13.443}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND71"
        pcbX={-16.555}
        pcbY={0.947}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND72"
        pcbX={-12.683}
        pcbY={0.499}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND73"
        pcbX={-22.314}
        pcbY={-8.239}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND74"
        pcbX={15.235}
        pcbY={2.223}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND75"
        pcbX={6.621}
        pcbY={8.433}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND76"
        pcbX={-2.208}
        pcbY={4.691}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND77"
        pcbX={-18.016}
        pcbY={-2.866}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND78"
        pcbX={20.802}
        pcbY={8.497}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND79"
        pcbX={2.121}
        pcbY={-16.793}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND80"
        pcbX={-14.654}
        pcbY={4.972}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND81"
        pcbX={-27.102}
        pcbY={5.423}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND82"
        pcbX={-27.7}
        pcbY={7.16}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND83"
        pcbX={6.965}
        pcbY={2.608}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND84"
        pcbX={11.278}
        pcbY={-13}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND85"
        pcbX={5.621}
        pcbY={7.777}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND86"
        pcbX={-22.493}
        pcbY={-6.304}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND87"
        pcbX={-21.102}
        pcbY={17.872}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND88"
        pcbX={23.555}
        pcbY={-7.441}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND89"
        pcbX={-26.368}
        pcbY={12.005}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND90"
        pcbX={-16.628}
        pcbY={6.362}
        pcbRotation={270}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND91"
        pcbX={19.706}
        pcbY={-5.192}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND92"
        pcbX={-19.089}
        pcbY={7.146}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND93"
        pcbX={-17.847}
        pcbY={13.244}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND94"
        pcbX={9.731}
        pcbY={-12.958}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND95"
        pcbX={-3.267}
        pcbY={4.809}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND96"
        pcbX={16.841}
        pcbY={-18.082}
        pcbRotation={270}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND97"
        pcbX={-8.855}
        pcbY={-11.602}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND98"
        pcbX={-2.104}
        pcbY={-15.229}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND99"
        pcbX={26.328}
        pcbY={-9.188}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND100"
        pcbX={-19.211}
        pcbY={18.738}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND101"
        pcbX={-7.267}
        pcbY={-1.929}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND102"
        pcbX={25.59}
        pcbY={9.303}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND103"
        pcbX={10.311}
        pcbY={-3.441}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND104"
        pcbX={21.665}
        pcbY={-17.541}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND105"
        pcbX={16.664}
        pcbY={10.43}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND106"
        pcbX={23.369}
        pcbY={9.32}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND107"
        pcbX={-25.111}
        pcbY={18.915}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND108"
        pcbX={-3.593}
        pcbY={-18.39}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND109"
        pcbX={8.299}
        pcbY={6.712}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND110"
        pcbX={-6.955}
        pcbY={-6.345}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND111"
        pcbX={-17.233}
        pcbY={14.9}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND112"
        pcbX={13.087}
        pcbY={-15.639}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND113"
        pcbX={2.534}
        pcbY={4.144}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND114"
        pcbX={-24.966}
        pcbY={-19.48}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND115"
        pcbX={-16.285}
        pcbY={-4.362}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND116"
        pcbX={-28.46}
        pcbY={-5.358}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND117"
        pcbX={27.641}
        pcbY={6.393}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND118"
        pcbX={27.574}
        pcbY={-17.18}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND119"
        pcbX={3.177}
        pcbY={6.041}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND120"
        pcbX={-8.838}
        pcbY={0.614}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND121"
        pcbX={5.287}
        pcbY={-18.46}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND122"
        pcbX={13.179}
        pcbY={-6.442}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND123"
        pcbX={-10.443}
        pcbY={-2.255}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND124"
        pcbX={17.933}
        pcbY={-0.886}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND125"
        pcbX={24.334}
        pcbY={-17.853}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND126"
        pcbX={-19.464}
        pcbY={2.939}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND127"
        pcbX={6.202}
        pcbY={-7.813}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND128"
        pcbX={-28.041}
        pcbY={19.157}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND129"
        pcbX={-12.835}
        pcbY={-8.65}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND130"
        pcbX={0.005}
        pcbY={5.198}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND131"
        pcbX={-5.392}
        pcbY={-8.802}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND132"
        pcbX={26.193}
        pcbY={-12.324}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND133"
        pcbX={2.373}
        pcbY={-9.822}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND134"
        pcbX={-19.012}
        pcbY={14.866}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND135"
        pcbX={29.072}
        pcbY={18.347}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND136"
        pcbX={9.639}
        pcbY={12.443}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND137"
        pcbX={14.306}
        pcbY={3.947}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND138"
        pcbX={-8.008}
        pcbY={2.78}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND139"
        pcbX={15.223}
        pcbY={-6.459}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND140"
        pcbX={7.201}
        pcbY={-0.597}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND141"
        pcbX={-20.296}
        pcbY={-7.104}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND142"
        pcbX={14.802}
        pcbY={-2.704}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND143"
        pcbX={17.797}
        pcbY={8.347}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND144"
        pcbX={-12.974}
        pcbY={-2.791}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND145"
        pcbX={13.438}
        pcbY={1.483}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND146"
        pcbX={2.571}
        pcbY={2.593}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND147"
        pcbX={7.894}
        pcbY={-17.339}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND148"
        pcbX={-16.266}
        pcbY={12.726}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND149"
        pcbX={4.327}
        pcbY={3.775}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND150"
        pcbX={-28.447}
        pcbY={-13.859}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND151"
        pcbX={19.315}
        pcbY={-3.075}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND152"
        pcbX={-26.526}
        pcbY={-5.657}
        pcbRotation={270}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND153"
        pcbX={9.257}
        pcbY={-7.359}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND154"
        pcbX={-1.744}
        pcbY={-17.433}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND155"
        pcbX={5.943}
        pcbY={-12.837}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND156"
        pcbX={20.035}
        pcbY={17.946}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND157"
        pcbX={-14.588}
        pcbY={-17.854}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND158"
        pcbX={4.146}
        pcbY={-10.417}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND159"
        pcbX={3.223}
        pcbY={14.081}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND160"
        pcbX={-0.847}
        pcbY={-10.14}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND161"
        pcbX={-17.285}
        pcbY={17.968}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND162"
        pcbX={-28.073}
        pcbY={-11.196}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND163"
        pcbX={18.523}
        pcbY={13.916}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND164"
        pcbX={-26.719}
        pcbY={9.145}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND165"
        pcbX={-10.604}
        pcbY={-5.319}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />

      <trace from=".J3 > .pin1" to=".CJ3_1 > .pin1" />
      <trace from=".CJ3_1 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin5" to=".C15 > .pin1" />
      <trace from=".C15 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin8" to=".R18 > .pin1" />
      <trace from=".R18 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin12" to=".R112 > .pin1" />
      <trace from=".R112 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin6" to=".R16 > .pin1" />
      <trace from=".R16 > .pin2" to="net.GND" />
      <trace from=".U_AUX1 > .pin1" to=".RA1_1 > .pin1" />
      <trace from=".RA1_1 > .pin2" to="net.GND" />
      <trace from=".Q2 > .pin1" to=".CA2_1 > .pin1" />
      <trace from=".CA2_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX3 > .pin1" to=".RA3_1 > .pin1" />
      <trace from=".RA3_1 > .pin2" to="net.GND" />
      <trace from=".Q4 > .pin1" to=".CA4_1 > .pin1" />
      <trace from=".CA4_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX5 > .pin1" to=".RA5_1 > .pin1" />
      <trace from=".RA5_1 > .pin2" to="net.GND" />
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
      <trace from=".C_RAND126 > .pin1" to="net.V5" />
      <trace from=".C_RAND126 > .pin2" to="net.GND" />
      <trace from=".R_RAND127 > .pin1" to="net.V5" />
      <trace from=".R_RAND127 > .pin2" to="net.GND" />
      <trace from=".C_RAND128 > .pin1" to="net.V5" />
      <trace from=".C_RAND128 > .pin2" to="net.GND" />
      <trace from=".R_RAND129 > .pin1" to="net.V5" />
      <trace from=".R_RAND129 > .pin2" to="net.GND" />
      <trace from=".C_RAND130 > .pin1" to="net.V5" />
      <trace from=".C_RAND130 > .pin2" to="net.GND" />
      <trace from=".R_RAND131 > .pin1" to="net.V5" />
      <trace from=".R_RAND131 > .pin2" to="net.GND" />
      <trace from=".C_RAND132 > .pin1" to="net.V5" />
      <trace from=".C_RAND132 > .pin2" to="net.GND" />
      <trace from=".R_RAND133 > .pin1" to="net.V5" />
      <trace from=".R_RAND133 > .pin2" to="net.GND" />
      <trace from=".C_RAND134 > .pin1" to="net.V5" />
      <trace from=".C_RAND134 > .pin2" to="net.GND" />
      <trace from=".R_RAND135 > .pin1" to="net.V5" />
      <trace from=".R_RAND135 > .pin2" to="net.GND" />
      <trace from=".C_RAND136 > .pin1" to="net.V5" />
      <trace from=".C_RAND136 > .pin2" to="net.GND" />
      <trace from=".R_RAND137 > .pin1" to="net.V5" />
      <trace from=".R_RAND137 > .pin2" to="net.GND" />
      <trace from=".C_RAND138 > .pin1" to="net.V5" />
      <trace from=".C_RAND138 > .pin2" to="net.GND" />
      <trace from=".R_RAND139 > .pin1" to="net.V5" />
      <trace from=".R_RAND139 > .pin2" to="net.GND" />
      <trace from=".C_RAND140 > .pin1" to="net.V5" />
      <trace from=".C_RAND140 > .pin2" to="net.GND" />
      <trace from=".R_RAND141 > .pin1" to="net.V5" />
      <trace from=".R_RAND141 > .pin2" to="net.GND" />
      <trace from=".C_RAND142 > .pin1" to="net.V5" />
      <trace from=".C_RAND142 > .pin2" to="net.GND" />
      <trace from=".R_RAND143 > .pin1" to="net.V5" />
      <trace from=".R_RAND143 > .pin2" to="net.GND" />
      <trace from=".C_RAND144 > .pin1" to="net.V5" />
      <trace from=".C_RAND144 > .pin2" to="net.GND" />
      <trace from=".R_RAND145 > .pin1" to="net.V5" />
      <trace from=".R_RAND145 > .pin2" to="net.GND" />
      <trace from=".C_RAND146 > .pin1" to="net.V5" />
      <trace from=".C_RAND146 > .pin2" to="net.GND" />
      <trace from=".R_RAND147 > .pin1" to="net.V5" />
      <trace from=".R_RAND147 > .pin2" to="net.GND" />
      <trace from=".C_RAND148 > .pin1" to="net.V5" />
      <trace from=".C_RAND148 > .pin2" to="net.GND" />
      <trace from=".R_RAND149 > .pin1" to="net.V5" />
      <trace from=".R_RAND149 > .pin2" to="net.GND" />
      <trace from=".C_RAND150 > .pin1" to="net.V5" />
      <trace from=".C_RAND150 > .pin2" to="net.GND" />
      <trace from=".R_RAND151 > .pin1" to="net.V5" />
      <trace from=".R_RAND151 > .pin2" to="net.GND" />
      <trace from=".C_RAND152 > .pin1" to="net.V5" />
      <trace from=".C_RAND152 > .pin2" to="net.GND" />
      <trace from=".R_RAND153 > .pin1" to="net.V5" />
      <trace from=".R_RAND153 > .pin2" to="net.GND" />
      <trace from=".C_RAND154 > .pin1" to="net.V5" />
      <trace from=".C_RAND154 > .pin2" to="net.GND" />
      <trace from=".R_RAND155 > .pin1" to="net.V5" />
      <trace from=".R_RAND155 > .pin2" to="net.GND" />
      <trace from=".C_RAND156 > .pin1" to="net.V5" />
      <trace from=".C_RAND156 > .pin2" to="net.GND" />
      <trace from=".R_RAND157 > .pin1" to="net.V5" />
      <trace from=".R_RAND157 > .pin2" to="net.GND" />
      <trace from=".C_RAND158 > .pin1" to="net.V5" />
      <trace from=".C_RAND158 > .pin2" to="net.GND" />
      <trace from=".R_RAND159 > .pin1" to="net.V5" />
      <trace from=".R_RAND159 > .pin2" to="net.GND" />
      <trace from=".C_RAND160 > .pin1" to="net.V5" />
      <trace from=".C_RAND160 > .pin2" to="net.GND" />
      <trace from=".R_RAND161 > .pin1" to="net.V5" />
      <trace from=".R_RAND161 > .pin2" to="net.GND" />
      <trace from=".C_RAND162 > .pin1" to="net.V5" />
      <trace from=".C_RAND162 > .pin2" to="net.GND" />
      <trace from=".R_RAND163 > .pin1" to="net.V5" />
      <trace from=".R_RAND163 > .pin2" to="net.GND" />
      <trace from=".C_RAND164 > .pin1" to="net.V5" />
      <trace from=".C_RAND164 > .pin2" to="net.GND" />
      <trace from=".R_RAND165 > .pin1" to="net.V5" />
      <trace from=".R_RAND165 > .pin2" to="net.GND" />
      <trace from=".J1 > .pin1" to="net.V5" />
      <trace from=".J1 > .pin4" to="net.GND" />
      <trace from=".J1 > .pin2" to=".U1 > .pin9" />
      <trace from=".J1 > .pin3" to=".U1 > .pin10" />
      <trace from=".J2 > .pin16" to="net.V5" />
      <trace from=".J2 > .pin15" to="net.GND" />
      <trace from=".J2 > .pin1" to=".U1 > .pin13" />
      <trace from=".J2 > .pin2" to=".U1 > .pin14" />
      <trace from=".J2 > .pin3" to=".U1 > .pin15" />
      <trace from=".J2 > .pin4" to=".U1 > .pin16" />
      <trace from=".J2 > .pin5" to=".U1 > .pin17" />
      <trace from=".J2 > .pin6" to=".U1 > .pin18" />
      <trace from=".J2 > .pin7" to=".U1 > .pin19" />
      <trace from=".J2 > .pin8" to=".U1 > .pin20" />
      <trace from=".J2 > .pin9" to=".U1 > .pin21" />
      <trace from=".J2 > .pin10" to=".U1 > .pin22" />
      <trace from=".J2 > .pin11" to=".U1 > .pin23" />
      <trace from=".J2 > .pin12" to=".U1 > .pin24" />
      <trace from=".J2 > .pin13" to=".U1 > .pin25" />
      <trace from=".J2 > .pin14" to=".U1 > .pin26" />
      <trace from=".J3 > .pin18" to="net.V5" />
      <trace from=".J3 > .pin17" to="net.GND" />
      <trace from=".J3 > .pin20" to="net.GND" />
      <trace from=".J3 > .pin21" to="net.GND" />
      <trace from=".J3 > .pin22" to="net.GND" />
      <trace from=".J3 > .pin23" to="net.GND" />
      <trace name="J3_U1_01" from=".J3 > .pin1" to=".U1 > .pin27" />
      <trace name="J3_U1_02" from=".J3 > .pin2" to=".U1 > .pin28" />
      <trace name="J3_U1_03" from=".J3 > .pin3" to=".U1 > .pin29" />
      <trace name="J3_U1_04" from=".J3 > .pin4" to=".U1 > .pin30" />
      <trace name="J3_U1_05" from=".J3 > .pin5" to=".U1 > .pin31" />
      <trace name="J3_U1_06" from=".J3 > .pin6" to=".U1 > .pin32" />
      <trace name="J3_U1_07" from=".J3 > .pin7" to=".U1 > .pin33" />
      <trace name="J3_U1_08" from=".J3 > .pin8" to=".U1 > .pin34" />
      <trace name="J3_U1_09" from=".J3 > .pin9" to=".U1 > .pin35" />
      <trace name="J3_U1_10" from=".J3 > .pin10" to=".U1 > .pin36" />
      <trace name="J3_U1_11" from=".J3 > .pin11" to=".U1 > .pin37" />
      <trace name="J3_U1_12" from=".J3 > .pin12" to=".U1 > .pin38" />
      <trace name="J3_U1_13" from=".J3 > .pin13" to=".U1 > .pin39" />
      <trace name="J3_U1_14" from=".J3 > .pin14" to=".U1 > .pin40" />
      <trace name="J3_U1_15" from=".J3 > .pin15" to=".U1 > .pin41" />
      <trace name="J3_U1_16" from=".J3 > .pin16" to=".U1 > .pin42" />
      <trace name="J3_U1_17" from=".J3 > .pin19" to=".U1 > .pin43" />
      <trace from=".J4 > .pin1" to="net.V5" />
      <trace from=".J4 > .pin3" to="net.GND" />
      <trace from=".J4 > .pin2" to=".U1 > .pin7" />
      <trace from=".U_AUX1 > .pin2" to="net.SDA" />
      <trace from=".U_AUX1 > .pin3" to="net.SCL" />
      <trace from=".U_AUX3 > .pin2" to="net.SDA" />
      <trace from=".U_AUX3 > .pin3" to="net.SCL" />
      <trace from=".U1 > .pin44" to="net.SDA" />
      <trace from=".U1 > .pin45" to="net.SCL" />
      <trace from=".U_AUX1 > .pin1" to="net.V5" />
      <trace from=".U_AUX1 > .pin8" to="net.GND" />
      <trace from=".Q2 > .pin2" to="net.V5" />
      <trace from=".Q2 > .pin3" to="net.GND" />
      <trace from=".U_AUX3 > .pin1" to="net.V5" />
      <trace from=".U_AUX3 > .pin8" to="net.GND" />
      <trace from=".Q4 > .pin2" to="net.V5" />
      <trace from=".Q4 > .pin3" to="net.GND" />
      <trace from=".U_AUX5 > .pin1" to="net.V5" />
      <trace from=".U_AUX5 > .pin20" to="net.GND" />
      <trace from=".U_AUX1 > .pin2" to=".U1 > .pin11" />
      <trace from=".U_AUX1 > .pin3" to=".U1 > .pin46" />
      <trace from=".U_AUX1 > .pin4" to=".U1 > .pin47" />
      <trace from=".U_AUX1 > .pin5" to=".U1 > .pin48" />
      <trace from=".U_AUX1 > .pin6" to=".U1 > .pin49" />
      <trace from=".U_AUX1 > .pin7" to=".U1 > .pin50" />
      <trace from=".Q2 > .pin1" to=".U1 > .pin51" />
      <trace from=".U_AUX3 > .pin2" to=".U1 > .pin52" />
      <trace from=".U_AUX3 > .pin3" to=".U1 > .pin53" />
      <trace from=".U_AUX3 > .pin4" to=".U1 > .pin54" />
      <trace from=".U_AUX3 > .pin5" to=".U1 > .pin55" />
      <trace from=".U_AUX3 > .pin6" to=".U1 > .pin56" />
      <trace from=".U_AUX3 > .pin7" to=".U1 > .pin57" />
      <trace from=".Q4 > .pin1" to=".U1 > .pin58" />
      <trace from=".U_AUX5 > .pin2" to=".U1 > .pin59" />
      <trace from=".U_AUX5 > .pin3" to=".U1 > .pin60" />
      <trace from=".U_AUX5 > .pin4" to=".U1 > .pin61" />
      <trace from=".U_AUX5 > .pin5" to=".U1 > .pin62" />
      <trace from=".U_AUX5 > .pin6" to=".U1 > .pin63" />
      <trace from=".U_AUX5 > .pin7" to=".U1 > .pin64" />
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
    </board>
  )
}
