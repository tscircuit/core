import type { SchSymbol } from "schematic-symbols"
import { applyToPoint, flipY, identity, rotateDEG } from "transformation-matrix"
import { getRotarySwitchPortSpecs } from "./get-rotary-switch-port-specs"

export type RotarySwitchOrientation = "right" | "up" | "left" | "down"

export interface RotarySwitchSymbolOptions {
  poles: number
  positions: number
  orientation: RotarySwitchOrientation
  includeMountPin?: boolean
}

/**
 * Builds a KiCad-aligned rotary switch symbol in local symbol coordinates (mm,
 * centered at (0, 0), +X right, +Y up, right-handed). Right-facing places
 * commons on -X and throws on +X from +Y down to -Y; other orientations apply
 * `transformation-matrix` (`rotateDEG` / `flipY`) about the origin.
 */
export function createRotarySwitchSchematicSymbol(
  options: RotarySwitchSymbolOptions,
): SchSymbol {
  const { poles, positions, orientation, includeMountPin = false } = options
  const portSpecs = getRotarySwitchPortSpecs({ poles, positions })
  const totalThrows = poles * positions
  const withinPoleStep = totalThrows >= 8 ? 0.15 : 0.2
  const interPoleGap = totalThrows >= 8 ? 0.22 : 0.28
  const poleSpan = (positions - 1) * withinPoleStep
  const baseTotalSpan = poles * poleSpan + Math.max(0, poles - 1) * interPoleGap
  const mountPinExtra = includeMountPin ? withinPoleStep * 1.5 : 0
  const maxPortAbsY = baseTotalSpan / 2 + mountPinExtra
  const portHalfWidth = Math.max(0.45, maxPortAbsY + 0.12)
  const contactCircleX = Math.max(0.16, Math.min(0.32, portHalfWidth * 0.36))
  const circleRadius = totalThrows >= 8 ? 0.022 : 0.025
  const topY = baseTotalSpan / 2

  const rightPorts: SchSymbol["ports"] = []
  const rightPrimitives: SchSymbol["primitives"] = []
  const wiperMidYs: number[] = []

  for (let poleIdx = 0; poleIdx < poles; poleIdx++) {
    const pole = poleIdx + 1
    const poleTopY = topY - poleIdx * (poleSpan + interPoleGap)
    const throwYs: number[] = []

    for (let posIdx = 0; posIdx < positions; posIdx++) {
      const position = posIdx + 1
      const throwY = poleTopY - posIdx * withinPoleStep
      throwYs.push(throwY)
      const throwSpec = portSpecs.find(
        (spec) =>
          spec.role === "throw" &&
          spec.pole === pole &&
          spec.position === position,
      )!
      rightPorts.push({
        x: portHalfWidth,
        y: throwY,
        labels: throwSpec.symbolLabels,
      })
      rightPrimitives.push(
        {
          type: "path",
          points: [
            { x: contactCircleX + circleRadius, y: throwY },
            { x: portHalfWidth, y: throwY },
          ],
          color: "primary",
          fill: false,
        },
        {
          type: "circle",
          x: contactCircleX,
          y: throwY,
          radius: circleRadius,
          color: "primary",
          fill: false,
        },
      )
    }

    const commonY = (throwYs[0]! + throwYs[throwYs.length - 1]!) / 2
    const commonSpec = portSpecs.find(
      (spec) => spec.role === "common" && spec.pole === pole,
    )!
    rightPorts.push({
      x: -portHalfWidth,
      y: commonY,
      labels: commonSpec.symbolLabels,
    })
    rightPrimitives.push(
      {
        type: "path",
        points: [
          { x: -portHalfWidth, y: commonY },
          { x: -contactCircleX - circleRadius, y: commonY },
        ],
        color: "primary",
        fill: false,
      },
      {
        type: "circle",
        x: -contactCircleX,
        y: commonY,
        radius: circleRadius,
        color: "primary",
        fill: false,
      },
    )

    const targetThrowY = throwYs[0]!
    const wiperDx = 2 * contactCircleX
    const wiperDy = targetThrowY - commonY
    const wiperLen = Math.hypot(wiperDx, wiperDy)
    const unitX = wiperLen > 0 ? wiperDx / wiperLen : 1
    const unitY = wiperLen > 0 ? wiperDy / wiperLen : 0
    const wiperStart = {
      x: -contactCircleX + unitX * circleRadius,
      y: commonY + unitY * circleRadius,
    }
    const wiperEnd = {
      x: contactCircleX - unitX * (circleRadius * 1.5),
      y: targetThrowY - unitY * (circleRadius * 1.5),
    }
    rightPrimitives.push({
      type: "path",
      points: [wiperStart, wiperEnd],
      color: "primary",
      fill: false,
    })
    wiperMidYs.push((wiperStart.y + wiperEnd.y) / 2)

    if (pole === 1) {
      const arcRadius = Math.max(0.08, contactCircleX * 0.55)
      const arcAngles = [0.55, 0.25, -0.05, -0.35, -0.65]
      const arcPoints = arcAngles.map((angle) => ({
        x: -contactCircleX + Math.cos(angle) * arcRadius,
        y: commonY + Math.sin(angle) * arcRadius,
      }))
      const tip = arcPoints[arcPoints.length - 1]!
      rightPrimitives.push(
        {
          type: "path",
          points: arcPoints,
          color: "primary",
          fill: false,
        },
        {
          type: "path",
          points: [
            { x: tip.x - 0.02, y: tip.y + 0.045 },
            tip,
            { x: tip.x + 0.038, y: tip.y + 0.02 },
          ],
          color: "primary",
          fill: false,
        },
      )
    }
  }

  if (poles > 1 && wiperMidYs.length >= 2) {
    const dashStep = 0.1
    const topGangY = wiperMidYs[0]!
    const bottomGangY = wiperMidYs[wiperMidYs.length - 1]!
    for (
      let segTop = topGangY;
      segTop > bottomGangY + 0.02;
      segTop -= dashStep
    ) {
      const segBottom = Math.max(bottomGangY, segTop - dashStep * 0.55)
      rightPrimitives.push({
        type: "path",
        points: [
          { x: 0, y: segTop },
          { x: 0, y: segBottom },
        ],
        color: "primary",
        fill: false,
      })
    }
  }

  if (includeMountPin) {
    const bottomCommonY =
      topY - (poles - 1) * (poleSpan + interPoleGap) - poleSpan / 2
    const mpY = bottomCommonY - withinPoleStep * 1.5
    rightPorts.push({
      x: -portHalfWidth,
      y: mpY,
      labels: ["MP"],
    })
    rightPrimitives.push({
      type: "path",
      points: [
        { x: -portHalfWidth, y: mpY },
        { x: -contactCircleX, y: mpY },
      ],
      color: "primary",
      fill: false,
    })
  }

  const labelOffsetY = Math.max(0.36, maxPortAbsY + 0.18)
  rightPrimitives.push(
    {
      type: "text",
      text: "{REF}",
      x: 0,
      y: labelOffsetY,
      anchor: "middle_bottom",
    },
    {
      type: "text",
      text: "{VAL}",
      x: 0,
      y: -labelOffsetY,
      anchor: "middle_top",
    },
  )

  const orientationMatrix =
    orientation === "up"
      ? rotateDEG(90)
      : orientation === "left"
        ? flipY()
        : orientation === "down"
          ? rotateDEG(270)
          : identity()

  const ports = rightPorts.map((port) => {
    const transformed = applyToPoint(orientationMatrix, port)
    return {
      x: transformed.x,
      y: transformed.y,
      labels: port.labels,
    }
  })

  const primitives: SchSymbol["primitives"] = rightPrimitives.map(
    (primitive) => {
      if (primitive.type === "path") {
        return {
          ...primitive,
          points: primitive.points.map((pt) =>
            applyToPoint(orientationMatrix, pt),
          ),
        }
      }
      if (primitive.type === "circle") {
        const transformed = applyToPoint(orientationMatrix, primitive)
        return {
          ...primitive,
          x: transformed.x,
          y: transformed.y,
        }
      }
      if (primitive.type === "text") {
        const transformed = applyToPoint(orientationMatrix, primitive)
        const isVertical = orientation === "up" || orientation === "down"
        return {
          ...primitive,
          x: isVertical ? portHalfWidth * 0.55 : transformed.x,
          y: isVertical
            ? primitive.text === "{REF}"
              ? portHalfWidth * 0.55
              : -portHalfWidth * 0.55
            : transformed.y,
        }
      }
      return primitive
    },
  )

  const baseWidth = portHalfWidth * 2
  const baseHeight = labelOffsetY * 2
  const isRotatedQuarterTurn = orientation === "up" || orientation === "down"

  return {
    center: { x: 0, y: 0 },
    size: {
      width: isRotatedQuarterTurn ? baseHeight : baseWidth,
      height: isRotatedQuarterTurn ? baseWidth : baseHeight,
    },
    ports,
    primitives,
  }
}
