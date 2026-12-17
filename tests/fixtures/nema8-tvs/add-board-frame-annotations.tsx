import type { Board } from "lib/components/normal-components/Board/Board"

/** Test-only annotations in right-handed board mm: +X right, +Y up, +Z above.
 * All coordinates are points. Core renders each face's text with its native flip.
 */
export function addTvsBoardFrameAnnotations(board: Board) {
  const annotations = [
    <silkscreentext
      text="TOP / control"
      layer="top"
      pcbX={0}
      pcbY={-7}
      fontSize={0.75}
    />,
    <silkscreentext
      text="BOTTOM / reported case"
      layer="bottom"
      pcbX={0}
      pcbY={7}
      fontSize={0.65}
    />,
    <silkscreentext
      text="CATHODE STRIPE"
      layer="top"
      pcbX={5.4}
      pcbY={-5.3}
      fontSize={0.4}
    />,
    <silkscreentext
      text="MUST FACE PIN 1 / VM"
      layer="top"
      pcbX={5.4}
      pcbY={-6}
      fontSize={0.4}
    />,
    <silkscreentext
      text="CATHODE STRIPE"
      layer="bottom"
      pcbX={-5.5}
      pcbY={1.4}
      fontSize={0.4}
    />,
    <silkscreentext
      text="MUST FACE PIN 1 / VM"
      layer="bottom"
      pcbX={-5.5}
      pcbY={0.7}
      fontSize={0.4}
    />,
    <silkscreentext
      text="1 VM"
      layer="top"
      pcbX={1.86916}
      pcbY={-5.7}
      fontSize={0.6}
    />,
    <silkscreentext
      text="2 GND"
      layer="top"
      pcbX={-2.46916}
      pcbY={-5.7}
      fontSize={0.6}
    />,
    <silkscreentext
      text="1 VM"
      layer="bottom"
      pcbX={-2.46916}
      pcbY={1.6}
      fontSize={0.6}
    />,
    <silkscreentext
      text="2 GND"
      layer="bottom"
      pcbX={1.86916}
      pcbY={1.6}
      fontSize={0.6}
    />,
    <silkscreentext text="+X" layer="top" pcbX={4} pcbY={0} fontSize={0.7} />,
    <silkscreentext text="+Y" layer="top" pcbX={0} pcbY={1.6} fontSize={0.7} />,
    <silkscreentext
      text="+X"
      layer="bottom"
      pcbX={4}
      pcbY={0}
      fontSize={0.7}
    />,
    <silkscreentext
      text="+Y"
      layer="bottom"
      pcbX={0}
      pcbY={1.6}
      fontSize={0.7}
    />,
    <silkscreenpath
      layer="top"
      route={[
        { x: 0, y: 0 },
        { x: 3, y: 0 },
      ]}
    />,
    <silkscreenpath
      layer="top"
      route={[
        { x: 0, y: 0 },
        { x: 0, y: 1 },
      ]}
    />,
    <silkscreenpath
      layer="bottom"
      route={[
        { x: 0, y: 0 },
        { x: 3, y: 0 },
      ]}
    />,
    <silkscreenpath
      layer="bottom"
      route={[
        { x: 0, y: 0 },
        { x: 0, y: 1 },
      ]}
    />,
    <silkscreenpath
      layer="top"
      route={[
        { x: 5.4, y: -4.9 },
        { x: 1.86916, y: -4.9 },
        { x: 1.86916, y: -4.46 },
        { x: 1.56916, y: -4.8 },
        { x: 1.86916, y: -4.46 },
        { x: 2.16916, y: -4.8 },
      ]}
    />,
    <silkscreenpath
      layer="bottom"
      route={[
        { x: -5.5, y: 2.3 },
        { x: -2.46916, y: 2.3 },
        { x: -2.46916, y: 2.84 },
        { x: -2.76916, y: 2.5 },
        { x: -2.46916, y: 2.84 },
        { x: -2.16916, y: 2.5 },
      ]}
    />,
    <silkscreenpath
      layer="bottom"
      route={[
        { x: 1.86916, y: 3.65 },
        { x: 1.86916, y: 2.1 },
      ]}
    />,
  ]
  for (const annotation of annotations) board.add(annotation)
}
