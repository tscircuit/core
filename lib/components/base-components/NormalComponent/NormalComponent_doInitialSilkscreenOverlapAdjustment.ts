import {
  type Bounds,
  type Box,
  doBoundsOverlap,
  getBoundingBox,
} from "@tscircuit/math-utils"
import type { NormalComponent } from "./NormalComponent"
import { getBoardBoundsForSilkscreen } from "./utils/getBoardBoundsForSilkscreen"
import { getCandidateSilkscreenTextCenters } from "./utils/getCandidateSilkscreenTextCenters"
import { getComponentBodyBoundsForSilkscreen } from "./utils/getComponentBodyBoundsForSilkscreen"
import { getPcbTextBounds } from "./utils/getPcbTextBounds"
import { hasExplicitSilkscreenTextPosition } from "./utils/hasExplicitSilkscreenTextPosition"

/**
 * Deterministically adjusts footprint reference designator silkscreen labels
 * when they overlap same-layer components or other silkscreen labels, and
 * supports full multi-side / board-edge placement via `pcbStyle.silkscreenTextPosition`.
 */
export function NormalComponent_doInitialSilkscreenOverlapAdjustment(
  component: NormalComponent,
): void {
  if (component.root?.pcbDisabled || !component.pcb_component_id) {
    return
  }

  const inheritedSilkscreenPosition =
    component.getInheritedProperty("pcbStyle")?.silkscreenTextPosition

  if (
    inheritedSilkscreenPosition === "centered" ||
    inheritedSilkscreenPosition === "none" ||
    (typeof inheritedSilkscreenPosition === "object" &&
      inheritedSilkscreenPosition !== null)
  ) {
    return
  }

  const isExplicitOutsideMode = inheritedSilkscreenPosition === "outside"

  if (!component._adjustSilkscreenTextAutomatically && !isExplicitOutsideMode) {
    return
  }

  const { db } = component.root!
  const silkscreenTexts = db.pcb_silkscreen_text
    .list({
      pcb_component_id: component.pcb_component_id,
    })
    .filter((text) => text.text === component.name)

  if (silkscreenTexts.length === 0) {
    return
  }

  const componentBounds = component._getPcbCircuitJsonBounds()
  const componentCenter = componentBounds.center
  const ownPcbComponent = db.pcb_component.get(component.pcb_component_id)

  const subcircuit = component.getSubcircuit()
  const otherNormalComponents = subcircuit
    .selectAll("[_isNormalComponent=true]")
    .filter(
      (comp): comp is NormalComponent =>
        comp !== component && Boolean(comp.pcb_component_id),
    )

  const boardBounds = isExplicitOutsideMode
    ? getBoardBoundsForSilkscreen(component)
    : null
  const isComponentInsideBoard = Boolean(
    boardBounds &&
      componentCenter.x >= boardBounds.minX &&
      componentCenter.x <= boardBounds.maxX &&
      componentCenter.y >= boardBounds.minY &&
      componentCenter.y <= boardBounds.maxY,
  )

  for (const silkscreenText of silkscreenTexts) {
    if (
      hasExplicitSilkscreenTextPosition(
        component,
        silkscreenText.pcb_silkscreen_text_id,
      )
    ) {
      continue
    }

    const textLayer = silkscreenText.layer
    const obstacleBounds: Bounds[] = []

    const ownBodyBounds = getComponentBodyBoundsForSilkscreen(
      component,
      textLayer,
    )
    if (
      isExplicitOutsideMode &&
      ownBodyBounds.maxX > ownBodyBounds.minX &&
      ownBodyBounds.maxY > ownBodyBounds.minY
    ) {
      obstacleBounds.push(ownBodyBounds)
    }

    for (const otherComp of otherNormalComponents) {
      const otherPcbComp = db.pcb_component.get(otherComp.pcb_component_id!)
      if (
        isExplicitOutsideMode &&
        otherPcbComp &&
        ownPcbComponent &&
        otherPcbComp.layer !== textLayer
      ) {
        continue
      }
      const bounds = otherComp._getPcbCircuitJsonBounds()
      if (bounds.width <= 0 || bounds.height <= 0) continue
      const box: Box = {
        center: bounds.center,
        width: bounds.width,
        height: bounds.height,
      }
      obstacleBounds.push(getBoundingBox(box))
    }

    if (isExplicitOutsideMode) {
      const otherSilkscreenTexts = db.pcb_silkscreen_text
        .list()
        .filter(
          (other) =>
            other.pcb_silkscreen_text_id !==
              silkscreenText.pcb_silkscreen_text_id &&
            other.pcb_component_id !== silkscreenText.pcb_component_id &&
            other.layer === textLayer,
        )

      for (const otherText of otherSilkscreenTexts) {
        const ob = getPcbTextBounds(otherText)
        obstacleBounds.push(
          getBoundingBox({
            center: { x: ob.x + ob.width / 2, y: ob.y + ob.height / 2 },
            width: ob.width,
            height: ob.height,
          }),
        )
      }
    }

    const textRect = getPcbTextBounds(silkscreenText)
    const currentCenter = {
      x: textRect.x + textRect.width / 2,
      y: textRect.y + textRect.height / 2,
    }
    const currentBounds = getBoundingBox({
      center: currentCenter,
      width: textRect.width,
      height: textRect.height,
    })

    const currentOverlapsObstacle = obstacleBounds.some((obstacle) =>
      doBoundsOverlap(currentBounds, obstacle),
    )
    const currentOutsideBoard = Boolean(
      isComponentInsideBoard &&
        boardBounds &&
        (currentBounds.minX < boardBounds.minX ||
          currentBounds.maxX > boardBounds.maxX ||
          currentBounds.minY < boardBounds.minY ||
          currentBounds.maxY > boardBounds.maxY),
    )

    if (!currentOverlapsObstacle && !currentOutsideBoard) {
      continue
    }

    if (!isExplicitOutsideMode) {
      const flippedX = 2 * componentCenter.x - silkscreenText.anchor_position.x
      const flippedY = 2 * componentCenter.y - silkscreenText.anchor_position.y
      const flippedBounds = getBoundingBox({
        center: { x: flippedX, y: flippedY },
        width: textRect.width,
        height: textRect.height,
      })
      const flippedHasOverlap = obstacleBounds.some((obstacle) =>
        doBoundsOverlap(flippedBounds, obstacle),
      )
      if (!flippedHasOverlap) {
        db.pcb_silkscreen_text.update(silkscreenText.pcb_silkscreen_text_id, {
          anchor_position: { x: flippedX, y: flippedY },
        })
      }
      continue
    }

    const candidateCenters = getCandidateSilkscreenTextCenters({
      bodyBounds: ownBodyBounds,
      componentCenter,
      currentCenter,
      textWidth: textRect.width,
      textHeight: textRect.height,
      fontSize: silkscreenText.font_size,
    })

    for (const candidateCenter of candidateCenters) {
      const candidateBounds = getBoundingBox({
        center: candidateCenter,
        width: textRect.width,
        height: textRect.height,
      })

      if (
        isComponentInsideBoard &&
        boardBounds &&
        (candidateBounds.minX < boardBounds.minX ||
          candidateBounds.maxX > boardBounds.maxX ||
          candidateBounds.minY < boardBounds.minY ||
          candidateBounds.maxY > boardBounds.maxY)
      ) {
        continue
      }

      const candidateOverlaps = obstacleBounds.some((obstacle) =>
        doBoundsOverlap(candidateBounds, obstacle),
      )

      if (!candidateOverlaps) {
        db.pcb_silkscreen_text.update(silkscreenText.pcb_silkscreen_text_id, {
          anchor_position: {
            x:
              silkscreenText.anchor_position.x +
              (candidateCenter.x - currentCenter.x),
            y:
              silkscreenText.anchor_position.y +
              (candidateCenter.y - currentCenter.y),
          },
        })
        break
      }
    }
  }
}
