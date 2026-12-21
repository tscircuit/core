import { TYPE_C_16PIN_2MD_073_ } from "./parts/TYPE_C_16PIN_2MD_073_"
import { pinLabels } from "./pinLabels"

export default function Example48() {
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
        ]}
      />
      <bus
        name="U_AUX3_U1"
        routingPhaseIndex={0}
        connections={[
          "U_AUX3_U1_01",
          "U_AUX3_U1_02",
          "U_AUX3_U1_03",
          "U_AUX3_U1_04",
          "U_AUX3_U1_05",
          "U_AUX3_U1_06",
        ]}
      />

      <chip
        name="J1"
        pcbX={26.37}
        pcbY={0}
        pcbRotation={-90}
        allowOffBoard
        footprint="pinrow4_rows1_p2.56mm"
        pinLabels={pinLabels(4)}
      />
      <chip
        name="J2"
        pcbX={0}
        pcbY={16.4}
        pcbRotation={180}
        allowOffBoard
        footprint="pinrow3_p2.5mm"
        pinLabels={pinLabels(3)}
      />
      <TYPE_C_16PIN_2MD_073_
        name="J3"
        pcbX={-5.81}
        pcbY={-14.65}
        allowOffBoard
      />
      <capacitor
        name="CJ3_1"
        pcbX={-6.12}
        pcbY={-9.4}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="RJ3_2"
        pcbX={-4.815}
        pcbY={-8.005}
        pcbRotation={180}
        footprint="0603"
        resistance="22R"
      />
      <chip
        name="J4"
        pcbX={7.2}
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
        name="C13"
        pcbX={5.665}
        pcbY={-7.814}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C15"
        pcbX={-7.624}
        pcbY={-4.835}
        footprint="0201"
        capacitance="100nF"
      />
      <capacitor
        name="C11"
        pcbX={0}
        pcbY={-6.87}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R12"
        pcbX={0}
        pcbY={7.025}
        footprint="0603"
        resistance="10k"
      />
      <resistor
        name="R14"
        pcbX={-7.33}
        pcbY={0}
        footprint="0402"
        resistance="10k"
      />
      <resistor
        name="R16"
        pcbX={7.11}
        pcbY={0}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C17"
        pcbX={-7.33}
        pcbY={3.45}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R18"
        pcbX={7.775}
        pcbY={3.45}
        footprint="0603"
        resistance="10k"
      />
      <chip
        name="U_AUX1"
        pcbX={12.839}
        pcbY={0.469}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA1_1"
        pcbX={12.32}
        pcbY={4.679}
        pcbRotation={180}
        footprint="0402"
        resistance="4.7k"
      />
      <capacitor
        name="C_BULK2"
        pcbX={-18.992}
        pcbY={0.381}
        pcbRotation={180}
        footprint="radial_capacitor"
        capacitance="47uF"
      />
      <chip
        name="U_AUX3"
        pcbX={-14.33}
        pcbY={13.459}
        pcbRotation={270}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <resistor
        name="RA3_1"
        pcbX={-19.081}
        pcbY={17.349}
        footprint="0402"
        resistance="4.7k"
      />
      <chip
        name="U_AUX4"
        pcbX={18.007}
        pcbY={14.217}
        footprint="soic8_w3.9mm_p1.27mm"
        pinLabels={pinLabels(8)}
      />
      <capacitor
        name="CA4_1"
        pcbX={25.122}
        pcbY={11.292}
        pcbRotation={180}
        footprint="0603"
        capacitance="1uF"
      />
      <chip
        name="U_AUX5"
        pcbX={-20.522}
        pcbY={-12.73}
        pcbRotation={90}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <resistor
        name="RA5_1"
        pcbX={-20.448}
        pcbY={-16.94}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="Q6"
        pcbX={23.688}
        pcbY={-13.312}
        pcbRotation={180}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA6_1"
        pcbX={27.048}
        pcbY={-17.412}
        footprint="0402"
        capacitance="1uF"
      />
      <chip
        name="Q7"
        pcbX={-23.289}
        pcbY={9.232}
        pcbRotation={270}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA7_1"
        pcbX={-19.547}
        pcbY={10.032}
        footprint="0201"
        resistance="4.7k"
      />
      <chip
        name="Q8"
        pcbX={26.059}
        pcbY={16.739}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <capacitor
        name="CA8_1"
        pcbX={22.849}
        pcbY={18.271}
        pcbRotation={90}
        footprint="0201"
        capacitance="1uF"
      />
      <chip
        name="Q9"
        pcbX={-25.857}
        pcbY={-15.545}
        pcbRotation={90}
        footprint="sot23"
        pinLabels={pinLabels(3)}
      />
      <resistor
        name="RA9_1"
        pcbX={-25.882}
        pcbY={-11.445}
        pcbRotation={180}
        footprint="0603"
        resistance="4.7k"
      />
      <chip
        name="U_AUX10"
        pcbX={-22.871}
        pcbY={16.937}
        pcbRotation={180}
        footprint="qfn20_w4_h4_p0.5mm_pl0.6mm"
        pinLabels={pinLabels(20)}
      />
      <capacitor
        name="CA10_1"
        pcbX={-26.33}
        pcbY={12.727}
        footprint="0402"
        capacitance="1uF"
      />
      <resistor
        name="R_RAND1"
        pcbX={18.161}
        pcbY={-15.516}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND2"
        pcbX={23.401}
        pcbY={12.662}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND3"
        pcbX={12.077}
        pcbY={-9.065}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND4"
        pcbX={18.957}
        pcbY={1.566}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND5"
        pcbX={20.34}
        pcbY={-15.287}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND6"
        pcbX={-6.982}
        pcbY={10.203}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND7"
        pcbX={11.119}
        pcbY={-6.508}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND8"
        pcbX={22.852}
        pcbY={0.964}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND9"
        pcbX={-27.461}
        pcbY={9.895}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND10"
        pcbX={17.711}
        pcbY={4.722}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND11"
        pcbX={-27.095}
        pcbY={-3.828}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND12"
        pcbX={-6.72}
        pcbY={-2.33}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND13"
        pcbX={18.42}
        pcbY={-17.876}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND14"
        pcbX={-17.511}
        pcbY={-16.816}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND15"
        pcbX={19.684}
        pcbY={-7.266}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND16"
        pcbX={6.369}
        pcbY={-4.317}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND17"
        pcbX={2.959}
        pcbY={-6.354}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND18"
        pcbX={14.631}
        pcbY={-11.301}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND19"
        pcbX={-7.454}
        pcbY={2.213}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND20"
        pcbX={-17.546}
        pcbY={-7.957}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND21"
        pcbX={-28.756}
        pcbY={5.175}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND22"
        pcbX={-21.502}
        pcbY={-8.609}
        pcbRotation={270}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND23"
        pcbX={-4.085}
        pcbY={5.455}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND24"
        pcbX={-8.385}
        pcbY={7.162}
        pcbRotation={270}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND25"
        pcbX={8.247}
        pcbY={12.147}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND26"
        pcbX={7.797}
        pcbY={-10.128}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND27"
        pcbX={16.298}
        pcbY={1.674}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND28"
        pcbX={10.122}
        pcbY={17.296}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND29"
        pcbX={-14.573}
        pcbY={-9.032}
        pcbRotation={90}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND30"
        pcbX={9.256}
        pcbY={-8.236}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND31"
        pcbX={21.487}
        pcbY={-3.166}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND32"
        pcbX={27.035}
        pcbY={-8.176}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND33"
        pcbX={11.366}
        pcbY={15.001}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND34"
        pcbX={-9.847}
        pcbY={-8.557}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND35"
        pcbX={6.37}
        pcbY={13.24}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND36"
        pcbX={18.137}
        pcbY={7.293}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND37"
        pcbX={1.23}
        pcbY={-12.777}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND38"
        pcbX={-10.525}
        pcbY={18.216}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND39"
        pcbX={19.72}
        pcbY={8.576}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND40"
        pcbX={8.167}
        pcbY={-5.918}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND41"
        pcbX={13.203}
        pcbY={18.354}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND42"
        pcbX={15.515}
        pcbY={7.003}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND43"
        pcbX={-9.903}
        pcbY={-5.802}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND44"
        pcbX={-27.17}
        pcbY={17.431}
        pcbRotation={270}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND45"
        pcbX={-7.034}
        pcbY={12.973}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND46"
        pcbX={-9.342}
        pcbY={13.73}
        pcbRotation={270}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND47"
        pcbX={6.524}
        pcbY={14.896}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND48"
        pcbX={12.466}
        pcbY={7.806}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND49"
        pcbX={10.237}
        pcbY={6.486}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND50"
        pcbX={-16.25}
        pcbY={-11.597}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND51"
        pcbX={28.846}
        pcbY={10.95}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND52"
        pcbX={10.333}
        pcbY={8.287}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND53"
        pcbX={24.674}
        pcbY={-17.507}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND54"
        pcbX={4.02}
        pcbY={7.358}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND55"
        pcbX={-13.225}
        pcbY={-11.386}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND56"
        pcbX={-2.625}
        pcbY={9.868}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND57"
        pcbX={-28.451}
        pcbY={13.543}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND58"
        pcbX={12.652}
        pcbY={-15.412}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND59"
        pcbX={-18.178}
        pcbY={8.884}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND60"
        pcbX={16.536}
        pcbY={4.335}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND61"
        pcbX={-0.83}
        pcbY={12.121}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND62"
        pcbX={24.501}
        pcbY={7.617}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND63"
        pcbX={27.83}
        pcbY={-13.729}
        pcbRotation={180}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND64"
        pcbX={13.113}
        pcbY={-11.595}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND65"
        pcbX={14.559}
        pcbY={-8.81}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND66"
        pcbX={-26.459}
        pcbY={-1.314}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND67"
        pcbX={-10.171}
        pcbY={7.407}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND68"
        pcbX={-9.571}
        pcbY={-7.19}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND69"
        pcbX={-14.264}
        pcbY={-6.642}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND70"
        pcbX={-5.664}
        pcbY={7.743}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND71"
        pcbX={17.78}
        pcbY={-9.525}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND72"
        pcbX={-5.431}
        pcbY={12.428}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND73"
        pcbX={-26.961}
        pcbY={1.698}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND74"
        pcbX={-9.317}
        pcbY={16.608}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND75"
        pcbX={14.026}
        pcbY={-5.711}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND76"
        pcbX={-5.649}
        pcbY={-6.595}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND77"
        pcbX={23.372}
        pcbY={-7.594}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND78"
        pcbX={-24.148}
        pcbY={-7.586}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND79"
        pcbX={24.541}
        pcbY={-9.693}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND80"
        pcbX={11.168}
        pcbY={12.889}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND81"
        pcbX={16.111}
        pcbY={-2.543}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND82"
        pcbX={12.215}
        pcbY={-4.235}
        pcbRotation={270}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND83"
        pcbX={7.044}
        pcbY={5.942}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND84"
        pcbX={-12.827}
        pcbY={8.228}
        pcbRotation={90}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND85"
        pcbX={19.494}
        pcbY={-2.53}
        pcbRotation={180}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND86"
        pcbX={-1.043}
        pcbY={-5.366}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND87"
        pcbX={20.587}
        pcbY={1.809}
        pcbRotation={270}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND88"
        pcbX={1.668}
        pcbY={-18.449}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND89"
        pcbX={19.529}
        pcbY={-12.637}
        pcbRotation={90}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND90"
        pcbX={8.494}
        pcbY={18.007}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND91"
        pcbX={-27.861}
        pcbY={-8.269}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND92"
        pcbX={13.605}
        pcbY={11.648}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND93"
        pcbX={6.705}
        pcbY={18.854}
        pcbRotation={180}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND94"
        pcbX={2.167}
        pcbY={-10.025}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND95"
        pcbX={-6.313}
        pcbY={14.821}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND96"
        pcbX={-14.821}
        pcbY={-14.897}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND97"
        pcbX={-10.402}
        pcbY={0.751}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND98"
        pcbX={-8.929}
        pcbY={-2.536}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND99"
        pcbX={19.27}
        pcbY={-5.249}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND100"
        pcbX={13.582}
        pcbY={14.377}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND101"
        pcbX={-11.615}
        pcbY={-2.824}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND102"
        pcbX={-29.307}
        pcbY={-11.862}
        pcbRotation={90}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND103"
        pcbX={-13.199}
        pcbY={-16.945}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND104"
        pcbX={-2.311}
        pcbY={6.045}
        pcbRotation={270}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND105"
        pcbX={-19.206}
        pcbY={-9.455}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND106"
        pcbX={5.458}
        pcbY={-6.286}
        pcbRotation={180}
        footprint="0201"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND107"
        pcbX={16.259}
        pcbY={-14.357}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND108"
        pcbX={27.468}
        pcbY={-11.025}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND109"
        pcbX={28.993}
        pcbY={-11.13}
        pcbRotation={270}
        footprint="0603"
        resistance="10k"
      />
      <capacitor
        name="C_RAND110"
        pcbX={4.951}
        pcbY={-10.039}
        pcbRotation={180}
        footprint="0603"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND111"
        pcbX={-15.532}
        pcbY={-17.605}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND112"
        pcbX={21.597}
        pcbY={-1.232}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND113"
        pcbX={-20.088}
        pcbY={11.855}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND114"
        pcbX={3.05}
        pcbY={11.475}
        pcbRotation={90}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND115"
        pcbX={27.295}
        pcbY={12.897}
        pcbRotation={270}
        footprint="0402"
        resistance="10k"
      />
      <capacitor
        name="C_RAND116"
        pcbX={16.526}
        pcbY={-5.092}
        pcbRotation={180}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND117"
        pcbX={14.089}
        pcbY={4.556}
        pcbRotation={90}
        footprint="0201"
        resistance="10k"
      />
      <capacitor
        name="C_RAND118"
        pcbX={-0.02}
        pcbY={-8.891}
        footprint="0402"
        capacitance="100nF"
      />
      <resistor
        name="R_RAND119"
        pcbX={18.952}
        pcbY={9.858}
        footprint="0201"
        resistance="10k"
      />

      <trace from=".J3 > .pin13" to=".CJ3_1 > .pin1" />
      <trace from=".CJ3_1 > .pin2" to="net.GND" />
      <trace from=".J3 > .pin14" to=".RJ3_2 > .pin1" />
      <trace from=".RJ3_2 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin3" to=".C13 > .pin1" />
      <trace from=".C13 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin5" to=".C15 > .pin1" />
      <trace from=".C15 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin1" to=".C11 > .pin1" />
      <trace from=".C11 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin2" to=".R12 > .pin1" />
      <trace from=".R12 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin4" to=".R14 > .pin1" />
      <trace from=".R14 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin6" to=".R16 > .pin1" />
      <trace from=".R16 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin7" to=".C17 > .pin1" />
      <trace from=".C17 > .pin2" to="net.GND" />
      <trace from=".U1 > .pin8" to=".R18 > .pin1" />
      <trace from=".R18 > .pin2" to="net.GND" />
      <trace from=".U_AUX1 > .pin1" to=".RA1_1 > .pin1" />
      <trace from=".RA1_1 > .pin2" to="net.GND" />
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
      <trace from=".Q8 > .pin1" to=".CA8_1 > .pin1" />
      <trace from=".CA8_1 > .pin2" to="net.GND" />
      <trace from=".Q9 > .pin1" to=".RA9_1 > .pin1" />
      <trace from=".RA9_1 > .pin2" to="net.GND" />
      <trace from=".U_AUX10 > .pin1" to=".CA10_1 > .pin1" />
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
      <trace from=".J1 > .pin1" to="net.V5" />
      <trace from=".J1 > .pin4" to="net.GND" />
      <trace from=".J1 > .pin2" to=".U1 > .pin9" />
      <trace from=".J1 > .pin3" to=".U1 > .pin10" />
      <trace from=".J2 > .pin1" to="net.V5" />
      <trace from=".J2 > .pin2" to="net.GND" />
      <trace from=".J2 > .pin3" to="net.GND" />
      <trace from=".J3 > .pin18" to="net.V5" />
      <trace from=".J3 > .pin27" to="net.V5" />
      <trace from=".J3 > .pin13" to="net.GND" />
      <trace from=".J3 > .pin14" to="net.GND" />
      <trace from=".J3 > .pin15" to="net.GND" />
      <trace from=".J3 > .pin16" to="net.GND" />
      <trace from=".J3 > .pin17" to="net.GND" />
      <trace from=".J3 > .pin28" to="net.GND" />
      <trace name="J3_U1_01" from=".J3 > .pin19" to=".U1 > .pin11" />
      <trace name="J3_U1_02" from=".J3 > .pin20" to=".U1 > .pin12" />
      <trace name="J3_U1_03" from=".J3 > .pin21" to=".U1 > .pin13" />
      <trace name="J3_U1_04" from=".J3 > .pin22" to=".U1 > .pin14" />
      <trace name="J3_U1_05" from=".J3 > .pin23" to=".U1 > .pin15" />
      <trace name="J3_U1_06" from=".J3 > .pin24" to=".U1 > .pin16" />
      <trace name="J3_U1_07" from=".J3 > .pin25" to=".U1 > .pin17" />
      <trace name="J3_U1_08" from=".J3 > .pin26" to=".U1 > .pin18" />
      <trace from=".J4 > .pin1" to="net.V5" />
      <trace from=".J4 > .pin4" to="net.GND" />
      <trace from=".J4 > .pin2" to=".U1 > .pin19" />
      <trace from=".J4 > .pin3" to=".U1 > .pin20" />
      <trace from=".U_AUX3 > .pin2" to="net.SDA" />
      <trace from=".U_AUX3 > .pin3" to="net.SCL" />
      <trace from=".U_AUX4 > .pin2" to="net.SDA" />
      <trace from=".U_AUX4 > .pin3" to="net.SCL" />
      <trace from=".U1 > .pin21" to="net.SDA" />
      <trace from=".U1 > .pin22" to="net.SCL" />
      <trace from=".U_AUX1 > .pin1" to="net.V5" />
      <trace from=".U_AUX1 > .pin20" to="net.GND" />
      <trace from=".U_AUX3 > .pin1" to="net.V5" />
      <trace from=".U_AUX3 > .pin8" to="net.GND" />
      <trace from=".U_AUX4 > .pin1" to="net.V5" />
      <trace from=".U_AUX4 > .pin8" to="net.GND" />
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
      <trace from=".U_AUX10 > .pin1" to="net.V5" />
      <trace from=".U_AUX10 > .pin20" to="net.GND" />
      <trace from=".U_AUX1 > .pin2" to=".U1 > .pin23" />
      <trace from=".U_AUX1 > .pin3" to=".U1 > .pin24" />
      <trace from=".U_AUX1 > .pin4" to=".U1 > .pin25" />
      <trace from=".U_AUX1 > .pin5" to=".U1 > .pin26" />
      <trace from=".U_AUX1 > .pin6" to=".U1 > .pin27" />
      <trace from=".U_AUX1 > .pin7" to=".U1 > .pin28" />
      <trace from=".U_AUX1 > .pin8" to=".U1 > .pin29" />
      <trace from=".U_AUX1 > .pin9" to=".U1 > .pin30" />
      <trace from=".U_AUX1 > .pin10" to=".U1 > .pin31" />
      <trace from=".U_AUX1 > .pin11" to=".U1 > .pin32" />
      <trace from=".U_AUX1 > .pin12" to=".U1 > .pin33" />
      <trace from=".U_AUX1 > .pin13" to=".U1 > .pin34" />
      <trace from=".U_AUX1 > .pin14" to=".U1 > .pin35" />
      <trace from=".U_AUX1 > .pin15" to=".U1 > .pin36" />
      <trace from=".U_AUX1 > .pin16" to=".U1 > .pin37" />
      <trace from=".U_AUX1 > .pin17" to=".U1 > .pin38" />
      <trace from=".U_AUX1 > .pin18" to=".U1 > .pin39" />
      <trace from=".U_AUX1 > .pin19" to=".U1 > .pin40" />
      <trace name="U_AUX3_U1_01" from=".U_AUX3 > .pin2" to=".U1 > .pin41" />
      <trace name="U_AUX3_U1_02" from=".U_AUX3 > .pin3" to=".U1 > .pin42" />
      <trace name="U_AUX3_U1_03" from=".U_AUX3 > .pin4" to=".U1 > .pin43" />
      <trace name="U_AUX3_U1_04" from=".U_AUX3 > .pin5" to=".U1 > .pin44" />
      <trace name="U_AUX3_U1_05" from=".U_AUX3 > .pin6" to=".U1 > .pin45" />
      <trace name="U_AUX3_U1_06" from=".U_AUX3 > .pin7" to=".U1 > .pin46" />
      <trace from=".U_AUX4 > .pin2" to=".U1 > .pin47" />
      <trace from=".U_AUX4 > .pin3" to=".U1 > .pin48" />
      <trace from=".U_AUX4 > .pin4" to=".U1 > .pin49" />
      <trace from=".U_AUX4 > .pin5" to=".U1 > .pin50" />
      <trace from=".U_AUX4 > .pin6" to=".U1 > .pin51" />
      <trace from=".U_AUX4 > .pin7" to=".U1 > .pin52" />
      <trace from=".U_AUX5 > .pin2" to=".U1 > .pin53" />
      <trace from=".U_AUX5 > .pin3" to=".U1 > .pin54" />
      <trace from=".U_AUX5 > .pin4" to=".U1 > .pin55" />
      <trace from=".U_AUX5 > .pin5" to=".U1 > .pin56" />
      <trace from=".U_AUX5 > .pin6" to=".U1 > .pin57" />
      <trace from=".U_AUX5 > .pin7" to=".U1 > .pin58" />
      <trace from=".U_AUX5 > .pin8" to=".U1 > .pin59" />
      <trace from=".U_AUX5 > .pin9" to=".U1 > .pin60" />
      <trace from=".U_AUX5 > .pin10" to=".U1 > .pin61" />
      <trace from=".U_AUX5 > .pin11" to=".U1 > .pin62" />
      <trace from=".U_AUX5 > .pin12" to=".U1 > .pin63" />
      <trace from=".U_AUX5 > .pin13" to=".U1 > .pin64" />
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
      <trace from=".U_AUX10 > .pin2" to=".U1 > .pin45" />
      <trace from=".U_AUX10 > .pin3" to=".U1 > .pin46" />
      <trace from=".U_AUX10 > .pin4" to=".U1 > .pin47" />
      <trace from=".U_AUX10 > .pin5" to=".U1 > .pin48" />
      <trace from=".U_AUX10 > .pin6" to=".U1 > .pin49" />
      <trace from=".U_AUX10 > .pin7" to=".U1 > .pin50" />
      <trace from=".U_AUX10 > .pin8" to=".U1 > .pin51" />
      <trace from=".U_AUX10 > .pin9" to=".U1 > .pin52" />
      <trace from=".U_AUX10 > .pin10" to=".U1 > .pin60" />
      <trace from=".U_AUX10 > .pin11" to=".U1 > .pin61" />
      <trace from=".U_AUX10 > .pin12" to=".U1 > .pin62" />
      <trace from=".U_AUX10 > .pin13" to=".U1 > .pin63" />
      <trace from=".U_AUX10 > .pin14" to=".U1 > .pin64" />
      <trace from=".U_AUX10 > .pin15" to=".U1 > .pin1" />
      <trace from=".U_AUX10 > .pin16" to=".U1 > .pin2" />
      <trace from=".U_AUX10 > .pin17" to=".U1 > .pin3" />
      <trace from=".U_AUX10 > .pin18" to=".U1 > .pin4" />
      <trace from=".U_AUX10 > .pin19" to=".U1 > .pin5" />
      <trace from=".C_BULK2 > .pin1" to="net.V5" />
      <trace from=".C_BULK2 > .pin2" to="net.GND" />
    </board>
  )
}
