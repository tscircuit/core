import type * as Props from "@tscircuit/props"
import type { Attributes } from "react"
import type { TscircuitElements } from "./intrinsic-jsx"

// React handles `key` itself, so every element takes it, like a DOM element
type TscircuitElementsWithReactAttributes = {
  [Tag in keyof TscircuitElements]: TscircuitElements[Tag] & Attributes
}
type TscircuitElementsWithoutReactConflicts = Omit<
  TscircuitElementsWithReactAttributes,
  "switch"
>
type SwitchSvgAttributeProps = Partial<
  Omit<Props.SwitchProps, "children" | "type">
>

declare module "react" {
  interface SVGAttributes<T> extends SwitchSvgAttributeProps {}

  namespace JSX {
    interface IntrinsicElements
      extends TscircuitElementsWithoutReactConflicts {}
  }
}

declare module "react/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements
      extends TscircuitElementsWithoutReactConflicts {}
  }
}
