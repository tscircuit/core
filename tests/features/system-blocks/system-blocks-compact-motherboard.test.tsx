import { expect, test } from "bun:test"
import { systemblock } from "lib"
import { convertCircuitJsonToSystemSvg } from "circuit-to-svg"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { assertSystemGeometry } from "./assert-system-geometry"

function renderMotherboard(
  density: "standard" | "compact",
  controlRowPitch: number,
) {
  const { circuit } = getTestFixture()
  const power = "#fdf1df"
  const wire = { color: "#374151", lineStyle: "solid" } as const
  const io = "#e9eff7"
  circuit.add(
    <systemblock.page
      name="motherboard"
      displayName="USB-PD motherboard"
      density={density}
    >
      <systemblock.group name="power" displayName="POWER">
        <systemblock.component
          name="input"
          displayName="PD IN"
          fill={io}
          x={-99}
          y={10}
          width={22}
        />
        <systemblock.component
          name="switch"
          displayName="Input switch"
          description="TPS16630 · 5.45 A limit"
          fill={power}
          x={-58}
          y={10}
          width={39}
        />
        <systemblock.component
          name="buck"
          displayName="4 × buck-boost"
          description="TPS55288 · 5 to 20 V"
          fill={power}
          x={2}
          y={10}
          width={38}
        />
        <systemblock.component
          name="efuse"
          displayName="4 × output switch"
          description="TPS25947 · 3.5 A limit"
          fill={power}
          x={55}
          y={10}
          width={39}
        />
        <systemblock.component
          name="pd"
          displayName="PD OUT 1–4"
          fill={io}
          y={10}
        />
        <systemblock.component
          name="rail"
          displayName="5 V converter"
          description="TPS54560B · 5.09 V"
          fill={power}
          x={2}
          y={-9}
          width={38}
        />
        <systemblock.component
          name="portSwitch"
          displayName="6 × port switch"
          description="SY6280 · 0.5 A or 1 A"
          fill={power}
          x={55}
          y={-9}
          width={39}
        />
        <systemblock.component
          name="ports"
          displayName="USB 1–4"
          description="CAM, AUX · 5 V"
          fill={io}
          y={-9}
        />
        <systemblock.connection
          {...wire}
          kind="power"
          from="input"
          to="switch"
        />
        <systemblock.connection
          {...wire}
          kind="power"
          from="switch"
          to="buck"
          label="VIN_SYS"
        />
        <systemblock.connection {...wire} kind="power" from="buck" to="efuse" />
        <systemblock.connection {...wire} kind="power" from="efuse" to="pd" />
        <systemblock.connection
          {...wire}
          kind="power"
          from="switch"
          to="rail"
        />
        <systemblock.connection
          {...wire}
          kind="power"
          from="rail"
          to="portSwitch"
          label="V5V0"
        />
        <systemblock.connection
          {...wire}
          kind="power"
          from="portSwitch"
          to="ports"
        />
      </systemblock.group>
      <systemblock.group name="control" displayName="DATA AND CONTROL">
        <systemblock.component
          name="pc"
          displayName="PC port"
          fill={io}
          x={-99}
          y={controlRowPitch}
          width={22}
        />
        <systemblock.component
          name="sd"
          displayName="microSD"
          fill={io}
          x={-99}
          y={0}
          width={22}
        />
        <systemblock.component
          name="uart"
          displayName="UART"
          fill={io}
          x={-99}
          y={-controlRowPitch}
          width={22}
        />
        <systemblock.component
          name="linux"
          displayName="T113-S3"
          description="Linux processor"
          x={-45}
          y={0}
          width={34}
          height={34}
        />
        <systemblock.component
          name="hub"
          displayName="CH338F hub"
          description="USB 2.0, six ports used"
          x={19}
          y={controlRowPitch}
          width={38}
        />
        <systemblock.component
          name="supervisors"
          displayName="Supervisors A, B"
          description="2 × STM32G0B1"
          x={19}
          y={0}
          width={38}
        />
        <systemblock.component
          name="interlock"
          displayName="Output interlock"
          description="Watchdog · latch"
          fill="#fbe9e9"
          x={19}
          y={-controlRowPitch}
          width={38}
        />
        <systemblock.component
          name="data"
          displayName="USB 1–4"
          description="CAM, AUX · data"
          fill={io}
        />
        <systemblock.component
          name="stages"
          displayName="PD OUT 1–4"
          description="Power stages"
          fill={io}
          x={91}
          y={-7}
          width={30}
          height={22}
        />
        <systemblock.connection
          {...wire}
          from="pc"
          to="linux"
          direction="both"
          label="USB0"
        />
        <systemblock.connection
          {...wire}
          from="sd"
          to="linux"
          direction="both"
          label="SDC0"
        />
        <systemblock.connection
          {...wire}
          from="uart"
          to="linux"
          direction="both"
          label="UART0"
        />
        <systemblock.connection
          {...wire}
          from="linux"
          to="hub"
          direction="both"
          label="USB1 host"
        />
        <systemblock.connection
          {...wire}
          from="linux"
          to="supervisors"
          direction="both"
          label="I²C, IRQ"
        />
        <systemblock.connection
          {...wire}
          from="linux"
          to="interlock"
          label="Kick, arm"
        />
        <systemblock.connection
          {...wire}
          from="hub"
          to="data"
          direction="both"
        />
        <systemblock.connection
          {...wire}
          from="supervisors"
          to="stages"
          direction="both"
          label="USB-PD, I²C"
        />
        <systemblock.connection
          {...wire}
          from="interlock"
          to="stages"
          label="PORT_HW_EN"
        />
      </systemblock.group>
    </systemblock.page>,
  )
  circuit.render()
  const json = circuit.getCircuitJson()
  assertSystemGeometry(json)
  const powerGroup = circuit.db.system_block_group
    .list()
    .find((g) => g.name === "power")!
  const input = circuit.db.system_block_component
    .list()
    .find((b) => b.name === "input")!
  expect(input.center.x - powerGroup.center.x).toBeCloseTo(-99)
  expect(input.center.y - powerGroup.center.y).toBeCloseTo(10)
  expect(input.width).toBe(22)
  expect(input.fill).toBe(io)
  return { json, page: circuit.db.system_block_page.list()[0] }
}

test("compact USB-PD motherboard power and control diagram", async () => {
  const { json } = renderMotherboard("compact", 13)
  await expect(
    convertCircuitJsonToSystemSvg(json, { width: 1250 }),
  ).toMatchSvgSnapshot(import.meta.path, undefined, { diffThresholdPercent: 0 })

  // The standard boxes need taller rows. Use the same pins and diagram-mm
  // scale in both panels so the density setting is the only difference.
  const panels = (["standard", "compact"] as const).map((density) => {
    const { json, page } = renderMotherboard(density, 24)
    return {
      density,
      width: page.width,
      height: page.height,
      svg: convertCircuitJsonToSystemSvg(json, {
        width: page.width,
        height: page.height,
      }),
    }
  })
  const gap = 8
  const heading = 10
  const width = panels[0].width + gap + panels[1].width
  const height = heading + Math.max(...panels.map((p) => p.height))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 5}" height="${height * 5}" viewBox="0 0 ${width} ${height}">
    <title>USB-PD motherboard at standard and compact densities</title>
    <rect width="100%" height="100%" fill="white"/>
    ${panels
      .map(
        (
          panel,
          i,
        ) => `<g transform="translate(${i === 0 ? 0 : panels[0].width + gap} 0)">
      <text x="${panel.width / 2}" y="6" font-family="Arial, sans-serif" font-size="5" text-anchor="middle">${panel.density === "standard" ? "Standard" : "Compact"}</text>
      <g transform="translate(0 ${heading})">${panel.svg}</g>
    </g>`,
      )
      .join("")}
  </svg>`
  await expect(svg).toMatchSvgSnapshot(
    import.meta.path,
    "system-blocks-motherboard-densities",
    { diffThresholdPercent: 0 },
  )
})
