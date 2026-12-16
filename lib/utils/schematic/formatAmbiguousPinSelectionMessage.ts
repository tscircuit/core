export type AmbiguousPinSelectionHint =
  | "physical_ball_name"
  | "pin_number"
  | "pin_number_or_physical_ball_name"

const getHintText = (hint: AmbiguousPinSelectionHint): string => {
  switch (hint) {
    case "physical_ball_name":
      return "use a physical ball name"
    case "pin_number":
      return "use a pin number"
    case "pin_number_or_physical_ball_name":
      return "use a pin number or physical ball name"
  }
}

export function formatAmbiguousPinSelectionMessage({
  referenceKind,
  reference,
  suggestedPinNames,
  hint,
}: {
  referenceKind: "port" | "pin label"
  reference: string
  suggestedPinNames: string[]
  hint: AmbiguousPinSelectionHint
}): string {
  return `Ambiguous ${referenceKind} "${reference}"; ${getHintText(hint)}: ${suggestedPinNames.join(", ")}.`
}
