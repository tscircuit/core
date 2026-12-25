import type { PcbStackup } from "circuit-json"

// Keep provenance on live render records without changing Circuit JSON.
export const implicitPcbStackups = new WeakSet<PcbStackup>()
