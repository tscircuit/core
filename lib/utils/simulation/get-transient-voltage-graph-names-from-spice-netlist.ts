import type { SpiceNetlist } from "circuit-json-to-spice"

export function getTransientVoltageGraphNamesFromSpiceNetlist(
  spiceNetlist: SpiceNetlist,
): string[] {
  const graphNames: string[] = []

  for (const printStatement of spiceNetlist.printStatements) {
    const match = printStatement.trim().match(/^\.PRINT\s+TRAN\s+(.+)$/i)
    if (!match) continue

    for (const voltageMatch of match[1].matchAll(
      /(?:^|[\s,+*/(-])V\(([^)]+)\)/gi,
    )) {
      const nodes = voltageMatch[1]
        .split(",")
        .map((node) => node.trim())
        .filter((node) => node.length > 0)
      if (nodes.length > 0) {
        graphNames.push(nodes.join("-"))
      }
    }
  }

  return graphNames
}
