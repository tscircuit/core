import type { ChipProps } from "@tscircuit/props"
const potGlb = new URL("./rk09d1130c2p.glb", import.meta.url).href

const pinLabels = {
  pin1: ["pin1"],
  pin2: ["pin2"],
  pin3: ["pin3"],
  pin4: ["EH1"],
  pin5: ["EH2"],
} as const

// Alps RK09D1130C2P: vertical, 10 kB, insulated 6 mm shaft with one flat (4.5 mm
// across, 12 mm long from the tip), LM1 = 25 mm, with collar (Alps drawing).
// Same RK09 pin row and 8.8 mm tab spacing as the former RK09K part.
// Mounting pattern corrected against Alps Drawing 2 and the KiCad library
// Potentiometer_Alps_RK09K_Single_Vertical: 8.8 mm tab centers, 7 mm row offset.
export const RK09D1130C2P = (props: ChipProps<typeof pinLabels>) => {
  return (
    <potentiometer
      maxResistance="10k"
      pinVariant="three_pin"
      pinAttributes={{
        pin4: { doNotConnect: true },
        pin5: { doNotConnect: true },
      }}
      pinLabels={pinLabels}
      symbol={
        <symbol>
          {/* Vertical resistive track; electrical wiper exits to the right.
              The two mechanical tabs remain explicitly unconnected. */}
          <schematictext
            text="{NAME}"
            schX={0.55}
            schY={0.9}
            fontSize={0.22}
            anchor="left"
          />
          <schematictext
            text="10k / RK09D1130C2P"
            schX={0.55}
            schY={0.6}
            fontSize={0.18}
            anchor="left"
          />
          <port
            name="pin5"
            pinNumber={5}
            aliases={["EH2", "EH"]}
            direction="left"
            schX={-1.2}
            schY={-0.45}
            schStemLength={0.2}
          />
          <port
            name="pin4"
            pinNumber={4}
            aliases={["EH1", "EH"]}
            direction="left"
            schX={-1.2}
            schY={0.45}
            schStemLength={0.2}
          />
          <schematicrect
            schX={0}
            schY={0}
            width={0.3}
            height={0.9}
            strokeWidth={0.02}
            color="#880000"
          />
          <schematicpath
            points={[
              { x: 0, y: -0.45 },
              { x: 0, y: -0.7 },
            ]}
            strokeColor="#880000"
          />
          <schematicpath
            points={[
              { x: 0, y: 0.45 },
              { x: 0, y: 0.7 },
            ]}
            strokeColor="#880000"
          />
          <schematicpath
            points={[
              { x: 0.7, y: 0 },
              { x: 0.16, y: 0 },
              { x: 0.3, y: 0.08 },
              { x: 0.16, y: 0 },
              { x: 0.3, y: -0.08 },
            ]}
            strokeColor="#880000"
          />
          <port
            name="pin1"
            pinNumber={1}
            aliases={["1"]}
            direction="down"
            schX={0}
            schY={-0.9}
            schStemLength={0.2}
          />
          <port
            name="pin2"
            pinNumber={2}
            aliases={["2"]}
            direction="right"
            schX={0.9}
            schY={0}
            schStemLength={0.2}
          />
          <port
            name="pin3"
            pinNumber={3}
            aliases={["3"]}
            direction="up"
            schX={0}
            schY={0.9}
            schStemLength={0.2}
          />
        </symbol>
      }
      supplierPartNumbers={{
        jlcpcb: ["C361173"],
      }}
      manufacturerPartNumber="RK09D1130C2P"
      footprint={
        <footprint>
          <platedhole
            portHints={["pin1"]}
            pcbX="-2.499868mm"
            pcbY="-3.09999385mm"
            outerDiameter="1.6999966mm"
            holeDiameter="1.1000232mm"
            shape="circle"
          />
          <platedhole
            portHints={["pin2"]}
            pcbX="0mm"
            pcbY="-3.09999385mm"
            outerDiameter="1.6999966mm"
            holeDiameter="1.1000232mm"
            shape="circle"
          />
          <platedhole
            portHints={["pin3"]}
            pcbX="2.500122mm"
            pcbY="-3.09999385mm"
            outerDiameter="1.6999966mm"
            holeDiameter="1.1000232mm"
            shape="circle"
          />
          <platedhole
            portHints={["pin4"]}
            pcbX="4.4mm"
            pcbY="3.89999215mm"
            holeWidth="1.9mm"
            holeHeight="2.2mm"
            outerWidth="2.5mm"
            outerHeight="3mm"
            shape="pill"
          />
          <platedhole
            portHints={["pin5"]}
            pcbX="-4.4mm"
            pcbY="3.89999215mm"
            holeWidth="1.9mm"
            holeHeight="2.2mm"
            outerWidth="2.5mm"
            outerHeight="3mm"
            shape="pill"
          />
          <silkscreenpath
            route={[
              { x: -4.8999902000000475, y: 9.400158950000105 },
              { x: 4.899990199999934, y: 9.400133550000078 },
            ]}
          />
          <silkscreenpath
            route={[
              { x: 4.899990199999934, y: 9.400133550000078 },
              { x: 4.899990199999934, y: 5.778372950000062 },
            ]}
          />
          <silkscreenpath
            route={[
              { x: 4.899990199999934, y: 2.0218907500002388 },
              { x: 4.899990199999934, y: -2.5998678499997823 },
            ]}
          />
          <silkscreenpath
            route={[
              { x: -4.8999902000000475, y: 9.400133550000078 },
              { x: -4.8999902000000475, y: 5.778372950000062 },
            ]}
          />
          <silkscreenpath
            route={[
              { x: -4.8999902000000475, y: 2.0218907500002388 },
              { x: -4.8999902000000475, y: -2.5998678499997823 },
            ]}
          />
          <silkscreenpath
            route={[
              { x: -4.8999902000000475, y: -2.5998678499997823 },
              { x: -3.498240399999986, y: -2.5998678499997823 },
            ]}
          />
          <silkscreenpath
            route={[
              { x: -1.5817596000001686, y: -2.5998678499997823 },
              { x: -0.9582404000000224, y: -2.5998678499997823 },
            ]}
          />
          <silkscreenpath
            route={[
              { x: 0.9582403999999087, y: -2.5998678499997823 },
              { x: 1.5817596000000549, y: -2.5998678499997823 },
            ]}
          />
          <silkscreenpath
            route={[
              { x: 4.899990199999934, y: -2.5998678499997823 },
              { x: 3.498240399999986, y: -2.5998678499997823 },
            ]}
          />
          <silkscreenpath
            route={[
              { x: -0.2540000000001328, y: 6.877126150000095 },
              { x: -0.2540000000001328, y: 5.353126150000094 },
              { x: 0.2540000000000191, y: 5.353126150000094 },
              { x: 0.2540000000000191, y: 6.877126150000095 },
            ]}
          />
          <silkscreencircle
            pcbX="0mm"
            pcbY="3.89999215mm"
            radius="2.999994mm"
          />
          <silkscreencircle
            pcbX="-3.302mm"
            pcbY="7.89312615mm"
            radius="0.718312mm"
          />
          <silkscreencircle
            pcbX="3.302mm"
            pcbY="7.89312615mm"
            radius="0.718312mm"
          />
          <silkscreencircle
            pcbX="-3.302mm"
            pcbY="-0.99687385mm"
            radius="0.718312mm"
          />
          <silkscreencircle
            pcbX="3.302mm"
            pcbY="-0.99687385mm"
            radius="0.718312mm"
          />
          <silkscreencircle
            pcbX="-4.2899838mm"
            pcbY="-3.31000105mm"
            radius="0.2641854mm"
          />
          <silkscreentext
            text="{NAME}"
            pcbX="3.25mm"
            pcbY="13.2mm"
            anchorAlignment="center"
            fontSize="1mm"
          />
          <courtyardrect pcbX={0} pcbY={2.6} width={12.3} height={14.6} />
        </footprint>
      }
      cadModel={{ modelOriginPosition: { x: 0, y: 0, z: 0 }, glbUrl: potGlb }}
      {...props}
    />
  )
}
