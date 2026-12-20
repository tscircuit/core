import { describe, expect, test } from "bun:test"
import { getViaDiameterDefaults } from "lib/utils/pcbStyle/getViaDiameterDefaults"
import { resolvePcbProperty } from "lib/utils/pcbSx/resolve-pcb-property"
import {
  getSizeOfSidesFromPortArrangement,
  hasExplicitPinMapping,
} from "lib/utils/schematic/getSizeOfSidesFromPortArrangement"
import { getPrbsOrder } from "lib/utils/simulation/get-prbs-order"

describe("getViaDiameterDefaults", () => {
  test("converts non-mm distance units and rejects non-positive or non-finite values", () => {
    const milDefaults = getViaDiameterDefaults({
      viaHoleDiameter: "10mil",
      viaPadDiameter: "20mil",
    })
    expect(milDefaults.holeDiameter).toBeCloseTo(0.254, 6)
    expect(milDefaults.padDiameter).toBeCloseTo(0.508, 6)

    const cmUmDefaults = getViaDiameterDefaults({
      viaHoleDiameter: "250um",
      viaPadDiameter: "0.05cm",
    })
    expect(cmUmDefaults.holeDiameter).toBeCloseTo(0.25, 6)
    expect(cmUmDefaults.padDiameter).toBeCloseTo(0.5, 6)

    const invalidDefaults = getViaDiameterDefaults({
      viaHoleDiameter: Number.NaN,
      viaPadDiameter: -0.5,
    })
    expect(invalidDefaults).toEqual({
      holeDiameter: 0.2,
      padDiameter: 0.3,
    })
  })
})

describe("resolvePcbProperty", () => {
  const footprint: any = {
    lowercaseComponentName: "footprint",
    props: { src: "kicad:R_0402", name: "USB C" },
    parent: null,
  }
  const silkscreenText: any = {
    lowercaseComponentName: "silkscreentext",
    props: { text: "U1" },
    parent: footprint,
  }

  test("supports single-segment attribute selectors, spaces in attribute values, case-insensitive tags, and extra whitespace", () => {
    expect(
      resolvePcbProperty({
        propertyName: "fontSize",
        resolvedPcbSx: {
          "& silkscreentext": { fontSize: "1mm" },
          "& silkscreentext[text='U1']": { fontSize: "2mm" },
        },
        pathFromAmpersand: "silkscreentext",
        component: silkscreenText,
      }),
    ).toBe("2mm")

    expect(
      resolvePcbProperty({
        propertyName: "fontSize",
        resolvedPcbSx: {
          "&  Footprint[name='USB C'] SilkscreenText": { fontSize: "3mm" },
        },
        pathFromAmpersand: "silkscreentext",
        component: silkscreenText,
      }),
    ).toBe("3mm")
  })
})

describe("getSizeOfSidesFromPortArrangement", () => {
  test("ignores undefined explicit side keys when numeric side sizes are provided", () => {
    const arrangement = {
      leftSize: 4,
      rightSize: 6,
      leftSide: undefined,
    } as any

    expect(hasExplicitPinMapping(arrangement)).toBe(false)
    expect(getSizeOfSidesFromPortArrangement(arrangement)).toEqual({
      leftSize: 4,
      rightSize: 6,
      topSize: 0,
      bottomSize: 0,
    })
  })
})

describe("getPrbsOrder", () => {
  test("returns undefined for Object.prototype property names", () => {
    expect(getPrbsOrder("toString")).toBeUndefined()
    expect(getPrbsOrder("constructor")).toBeUndefined()
    expect(getPrbsOrder("prbs7")).toBe(7)
    expect(getPrbsOrder("prbs31")).toBe(31)
  })
})
