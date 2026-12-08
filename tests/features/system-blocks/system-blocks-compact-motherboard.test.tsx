import { readFileSync } from "node:fs"
import { expect, test } from "bun:test"
import { systemblock } from "lib"
import { convertCircuitJsonToSystemSvg } from "circuit-to-svg"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import { assertSystemGeometry } from "./assert-system-geometry"

function renderMotherboard(controlRowPitch: number) {
  const { circuit } = getTestFixture()
  const power = "#fdf1df"
  const wire = { color: "#374151", lineStyle: "solid" } as const
  const io = "#e9eff7"
  circuit.add(
    <systemblock.page name="motherboard" displayName="USB-PD motherboard">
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

test("USB-PD motherboard power and control diagram", async () => {
  const { json } = renderMotherboard(13)
  await expect(
    convertCircuitJsonToSystemSvg(json, { width: 1250 }),
  ).toMatchSvgSnapshot(import.meta.path, undefined, { diffThresholdPercent: 0 })

  // The left panel is the previous renderer and layout at the wider 24 mm
  // row pitch. Render today's layout at the identical pitch and diagram scale.
  const before = readFileSync(
    new URL("./fixtures/motherboard-before.svg", import.meta.url),
    "utf8",
  )
  const { json: comparisonJson, page } = renderMotherboard(24)
  const after = convertCircuitJsonToSystemSvg(comparisonJson, {
    width: page.width,
    height: page.height,
  })
  const [, beforeWidth, beforeHeight] = before.match(
    /viewBox="0 0 ([\d.]+) ([\d.]+)"/,
  )!
  const right = Number(beforeWidth) + 8
  const width = right + page.width
  const height = 10 + Math.max(Number(beforeHeight), page.height)
  const comparison = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 5}" height="${height * 5}" viewBox="0 0 ${width} ${height}">
    <title>USB-PD motherboard before and after the default layout change</title>
    <rect width="100%" height="100%" fill="white"/>
    <g font-family="Arial, sans-serif" font-size="5" text-anchor="middle">
      <text x="${Number(beforeWidth) / 2}" y="6">Previous layout</text>
      <text x="${right + page.width / 2}" y="6">New default</text>
    </g>
    <g transform="translate(0 10)">${before}</g>
    <g transform="translate(${right} 10)">${after}</g>
  </svg>`
  await expect(comparison).toMatchSvgSnapshot(
    import.meta.path,
    "system-blocks-motherboard-before-after",
    { diffThresholdPercent: 0 },
  )
})
