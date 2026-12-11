export interface RotarySwitchPortSpec {
  pinNumber: number
  defaultName: string
  aliases: string[]
  symbolLabels: string[]
  role: "throw" | "common"
  pole: number
  position?: number
}

export function getRotarySwitchPortSpecs(dimensions: {
  poles: number
  positions: number
}): RotarySwitchPortSpec[] {
  const { poles, positions } = dimensions
  const specs: RotarySwitchPortSpec[] = []

  for (let pole = 1; pole <= poles; pole++) {
    for (let position = 1; position <= positions; position++) {
      const pinNumber = (pole - 1) * positions + position
      const defaultName =
        poles === 1 ? `pos${position}` : `p${pole}_pos${position}`
      const aliases =
        poles === 1
          ? [
              `pos${position}`,
              `throw${position}`,
              `position${position}`,
              `t${position}`,
              `p1_pos${position}`,
              `p1_t${position}`,
              `p1pos${position}`,
              `p1t${position}`,
              `pole1_pos${position}`,
              `pole1_throw${position}`,
            ]
          : [
              `p${pole}_pos${position}`,
              `p${pole}_t${position}`,
              `p${pole}pos${position}`,
              `p${pole}t${position}`,
              `pole${pole}_pos${position}`,
              `pole${pole}_throw${position}`,
            ]
      specs.push({
        pinNumber,
        defaultName,
        aliases,
        symbolLabels: [String(pinNumber), ...aliases],
        role: "throw",
        pole,
        position,
      })
    }
  }

  for (let pole = 1; pole <= poles; pole++) {
    const pinNumber = poles * positions + pole
    const defaultName = poles === 1 ? "common" : `common${pole}`
    const aliases =
      poles === 1
        ? [
            "common",
            "com",
            "pole",
            "c",
            "wiper",
            "common1",
            "com1",
            "pole1",
            "c1",
            "wiper1",
          ]
        : [
            `common${pole}`,
            `com${pole}`,
            `pole${pole}`,
            `c${pole}`,
            `wiper${pole}`,
          ]
    specs.push({
      pinNumber,
      defaultName,
      aliases,
      symbolLabels: [String(pinNumber), ...aliases],
      role: "common",
      pole,
    })
  }

  return specs
}
