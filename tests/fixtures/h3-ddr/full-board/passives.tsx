/** Pad centers are footprint-local points in mm, +X right and +Y up. Each
 * footprint uses its native copper side, including the bottom-side parts.
 */
function H3PassiveFootprint({
  layer,
  padOffset,
  width,
  height,
}: {
  layer: "top" | "bottom"
  padOffset: number
  width: number
  height: number
}) {
  return (
    <footprint originalLayer={layer}>
      <smtpad
        portHints={["pin1"]}
        pcbX={-padOffset}
        shape="rect"
        width={width}
        height={height}
        cornerRadius={width / 4}
      />
      <smtpad
        portHints={["pin2"]}
        pcbX={padOffset}
        shape="rect"
        width={width}
        height={height}
        cornerRadius={width / 4}
      />
    </footprint>
  )
}

/** Placements are board-world points in mm, +X right, +Y up, +Z above.
 * The origin is the center of the source board outline.
 */
export function H3Passives() {
  const capacitorTopFootprint = (
    <H3PassiveFootprint
      layer="top"
      padOffset={0.48}
      width={0.56}
      height={0.62}
    />
  )
  const capacitorBottomFootprint = (
    <H3PassiveFootprint
      layer="bottom"
      padOffset={0.48}
      width={0.56}
      height={0.62}
    />
  )
  const resistorTopFootprint = (
    <H3PassiveFootprint
      layer="top"
      padOffset={0.51}
      width={0.54}
      height={0.64}
    />
  )
  const resistorBottomFootprint = (
    <H3PassiveFootprint
      layer="bottom"
      padOffset={0.51}
      width={0.54}
      height={0.64}
    />
  )
  return (
    <>
      <capacitor
        name="C1"
        capacitance="0.1uF"
        pcbX={10.719994}
        pcbY={9.289999}
        pcbRotation={180}
        footprint={capacitorTopFootprint}
      />
      <capacitor
        name="C2"
        capacitance="0.1uF"
        pcbX={8.79}
        pcbY={9.289999}
        pcbRotation={180}
        footprint={capacitorTopFootprint}
      />
      <capacitor
        name="C3"
        capacitance="0.1uF"
        pcbX={10.72}
        pcbY={8.26}
        footprint={capacitorTopFootprint}
      />
      <capacitor
        name="C4"
        capacitance="0.1uF"
        pcbX={8.79}
        pcbY={8.259999}
        pcbRotation={180}
        footprint={capacitorTopFootprint}
      />
      <capacitor
        name="C5"
        capacitance="10uF"
        pcbX={0.48}
        pcbY={-1.99}
        pcbRotation={-90}
        footprint={capacitorTopFootprint}
      />
      <capacitor
        name="C6"
        capacitance="1uF"
        pcbX={12.58}
        pcbY={-3.19}
        pcbRotation={180}
        layer="bottom"
        footprint={capacitorBottomFootprint}
      />
      <capacitor
        name="C7"
        capacitance="0.1uF"
        pcbX={8.58}
        pcbY={3.82}
        pcbRotation={-90}
        layer="bottom"
        footprint={capacitorBottomFootprint}
      />
      <capacitor
        name="C8"
        capacitance="0.1uF"
        pcbX={6.23}
        pcbY={4.71}
        layer="bottom"
        footprint={capacitorBottomFootprint}
      />
      <capacitor
        name="C9"
        capacitance="0.1uF"
        pcbX={3.61}
        pcbY={5.26}
        layer="bottom"
        footprint={capacitorBottomFootprint}
      />
      <capacitor
        name="C10"
        capacitance="0.1uF"
        pcbX={17.66}
        pcbY={-3.15}
        pcbRotation={-90}
        footprint={capacitorTopFootprint}
      />
      <capacitor
        name="C11"
        capacitance="0.1uF"
        pcbX={13.95}
        pcbY={4.74}
        pcbRotation={90}
        layer="bottom"
        footprint={capacitorBottomFootprint}
      />
      <capacitor
        name="C12"
        capacitance="0.1uF"
        pcbX={6.05}
        pcbY={-4.03}
        footprint={capacitorTopFootprint}
      />
      <resistor
        name="R1"
        resistance="100"
        pcbX={9.87}
        pcbY={1.71}
        layer="bottom"
        footprint={resistorBottomFootprint}
      />
      <resistor
        name="R2"
        resistance="2k"
        pcbX={10.719994}
        pcbY={10.489997}
        pcbRotation={180}
        footprint={resistorTopFootprint}
      />
      <resistor
        name="R3"
        resistance="2k"
        pcbX={8.79}
        pcbY={10.489997}
        pcbRotation={180}
        footprint={resistorTopFootprint}
      />
      <resistor
        name="R4"
        resistance="240"
        pcbX={8.79}
        pcbY={7.23}
        pcbRotation={180}
        footprint={resistorTopFootprint}
      />
      <resistor
        name="R5"
        resistance="240"
        pcbX={10.72}
        pcbY={7.23}
        footprint={resistorTopFootprint}
      />
      <resistor
        name="R6"
        resistance="240"
        pcbX={-11.77}
        pcbY={-2.53}
        layer="bottom"
        footprint={resistorBottomFootprint}
      />
    </>
  )
}
