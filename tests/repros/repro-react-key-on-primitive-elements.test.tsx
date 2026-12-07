import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("primitive elements made with .map() accept a React key", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="12mm">
      <pcbnotetext
        text="elements made with .map() and a React key"
        pcbY={5}
        fontSize="0.5mm"
      />
      {[-4, 0, 4].map((pcbX) => (
        <silkscreentext
          key={pcbX}
          text={`key=${pcbX}`}
          pcbX={pcbX}
          pcbY={3}
          fontSize="0.8mm"
        />
      ))}
      {[-4, 0, 4].map((pcbX) => (
        <hole key={pcbX} diameter="1mm" pcbX={pcbX} pcbY={0.5} />
      ))}
      <chip
        name="U1"
        pcbY={-3}
        footprint={
          <footprint>
            {[-4, 0, 4].map((pcbX) => (
              <smtpad
                key={pcbX}
                portHints={[`pin${pcbX / 4 + 2}`]}
                shape="rect"
                width="1.5mm"
                height="1mm"
                pcbX={pcbX}
              />
            ))}
          </footprint>
        }
      />
    </board>,
  )

  circuit.render()

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
