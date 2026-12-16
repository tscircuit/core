import type { PrimitiveComponent } from "lib/components/base-components/PrimitiveComponent"
import { Net } from "lib/components/primitive-components/Net"

export const createNetsFromProps = (
  component: PrimitiveComponent,
  props: (string | undefined | null)[],
) => {
  for (const prop of props) {
    if (typeof prop === "string" && prop.startsWith("net.")) {
      if (/net\.[^\s>]*\./.test(prop)) {
        throw new Error(
          'Net names cannot contain a period, try using "sel.net..." to autocomplete with conventional net names, e.g. V3_3',
        )
      }
      if (/net\.[^\s>]*[+-]/.test(prop)) {
        const netName = prop.split("net.")[1]
        const message =
          `Net names cannot contain "+" or "-" (component "${component.componentName}" received "${netName}" via "${prop}"). ` +
          `Try using underscores instead, e.g. VCC_P`
        throw new Error(message)
      }
      if (/net\.[0-9]/.test(prop)) {
        const netName = prop.split("net.")[1]
        throw new Error(
          `Net name "${netName}" cannot start with a number, try using a prefix like "VBUS1"`,
        )
      }
      const netName = prop.slice("net.".length)
      if (!netName) {
        throw new Error("Net name cannot be empty")
      }
      const subcircuit = component.getSubcircuit()
      let existingNet: PrimitiveComponent | null = null
      try {
        existingNet = subcircuit.selectOne(prop)
      } catch {
        // Literal net names can contain characters that CSS selectors reject.
      }
      if (!existingNet) {
        existingNet =
          subcircuit
            .selectAll("net")
            .find((net) => net.getNameAndAliases().includes(netName)) ?? null
      }
      if (!existingNet) {
        const net = new Net({
          name: netName,
        })
        subcircuit.add(net)
      }
    }
  }
}
