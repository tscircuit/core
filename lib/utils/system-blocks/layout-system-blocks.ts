import dagre, {
  type GraphLabel,
  type NodeConfig,
  type EdgeConfig,
  type Node,
  type GraphEdge,
} from "@dagrejs/dagre"
import type { SystemBlockPageProps } from "@tscircuit/props"
import type { Point } from "circuit-json"
import { applyToPoint, compose, scale, translate } from "transformation-matrix"
import type { SystemBlockName, SystemBlockTree } from "./collect-system-blocks"
import { roundSystemBlockConnections } from "./round-system-block-connections"
import {
  routeSystemBlocks,
  getSystemConnectionLabelWidth,
  type SystemBlockBounds,
  type SystemConnectionRoute,
} from "./route-system-blocks"

import type { SystemBlockGroup } from "lib/components/primitive-components/SystemBlockGroup"
import { placePinnedSystemBlocks } from "./place-pinned-system-blocks"
import { SystemBlockComponent } from "lib/components/primitive-components/SystemBlockComponent"
import type { SystemBlockConnection } from "lib/components/primitive-components/SystemBlockConnection"
type SystemLayoutBlock = SystemBlockGroup | SystemBlockComponent
type ContainerLayout = {
  width: number
  height: number
  bounds: Map<SystemLayoutBlock, SystemBlockBounds>
  routes: Map<SystemBlockConnection, SystemConnectionRoute>
}

/**
 * Lay out each subsystem independently, then rank its box alongside its peers.
 * Unlike a flat compound graph, unrelated descendants do not share global ranks
 * and cannot stretch a subsystem across the entire diagram.
 * Dagre positions are top-left-origin diagram mm (+X right, +Y down). Convert
 * points once at the boundary to page-centered mm (+X right, +Y up), then route.
 */
export function layoutSystemBlocks(
  tree: SystemBlockTree,
  direction: SystemBlockPageProps["direction"],
  density: SystemBlockPageProps["density"],
) {
  const degrees = new Map<SystemBlockName, number>()
  for (const {
    _parsedProps: { from, to },
  } of tree.connections) {
    degrees.set(from, (degrees.get(from) ?? 0) + 1)
    degrees.set(to, (degrees.get(to) ?? 0) + 1)
  }
  const layout = layoutContainer(
    tree,
    undefined,
    direction ?? "right",
    degrees,
    density === "compact",
  )
  const toPage = compose(
    translate(-layout.width / 2, layout.height / 2),
    scale(1, -1),
  )
  for (const box of layout.bounds.values())
    box.center = applyToPoint(toPage, box.center)
  for (const [connection, resolved] of layout.routes) {
    resolved.route = resolved.route.map((point) => applyToPoint(toPage, point))
    if (resolved.label_anchor_center)
      resolved.label_anchor_center = applyToPoint(
        toPage,
        resolved.label_anchor_center,
      )
    const endpoints = tree.endpoints.get(connection)!
    // Cross-subsystem edges initially end at the subsystem box. Move their
    // routing hints to the actual component boundary; group borders are not ports.
    for (const [block, index] of [
      [endpoints.from, 0],
      [endpoints.to, resolved.route.length - 1],
    ] as const) {
      const box = layout.bounds.get(block)!
      const point = resolved.route[index]
      let dx = point.x - box.center.x,
        dy = point.y - box.center.y
      if (dx === 0 && dy === 0) {
        const neighbor = resolved.route[index === 0 ? 1 : index - 1]
        dx = neighbor.x - point.x
        dy = neighbor.y - point.y
      }
      const factor = Math.max(
        Math.abs(dx) / (box.width / 2),
        Math.abs(dy) / (box.height / 2),
      )
      resolved.route[index] = {
        x: box.center.x + dx / factor,
        y: box.center.y + dy / factor,
      }
    }
  }
  const compact = density === "compact"
  const orthogonal = routeSystemBlocks(
    tree,
    layout.bounds,
    layout.routes,
    compact,
  )
  const routes = compact
    ? orthogonal
    : roundSystemBlockConnections(tree, layout.bounds, orthogonal)
  let width = layout.width,
    height = layout.height
  // Outer detours and relocated label rectangles remain in the same frame.
  for (const [connection, resolved] of routes) {
    for (const point of resolved.route) {
      width = Math.max(width, 2 * (Math.abs(point.x) + 6))
      height = Math.max(height, 2 * (Math.abs(point.y) + 6))
    }
    if (resolved.label_anchor_center) {
      width = Math.max(
        width,
        2 *
          (Math.abs(resolved.label_anchor_center.x) +
            getSystemConnectionLabelWidth(connection._parsedProps.label!) / 2 +
            6),
      )
      height = Math.max(
        height,
        2 * (Math.abs(resolved.label_anchor_center.y) + 8),
      )
    }
  }
  return { width, height, bounds: layout.bounds, routes }
}

/** Estimate diagram-mm text bounds before Dagre ranks boxes and reserves label slots. */
function measureSystemBlock(block: SystemBlockComponent, compact: boolean) {
  const props = block._parsedProps
  const title = props.displayName ?? props.name
  const description = props.description ?? ""
  const naturalWidth = compact
    ? Math.max(title.length * 1.7, description.length * 1.3) + 4
    : title.length * 1.5 + 8
  const width =
    props.width ?? Math.max(compact ? 18 : 32, Math.min(62, naturalWidth))
  const available = Math.max(1, width - (compact ? 3 : 8))
  const lines = (text: string, glyphWidth: number) =>
    text
      .split(/\r?\n/)
      .reduce(
        (total, line) =>
          total +
          Math.max(1, Math.ceil((line.length * glyphWidth) / available)),
        0,
      )
  // Standard pages historically fit long titles into a single title slot.
  // Keep that sizing for older designs without explicit dimensions.
  const titleLines =
    compact || props.width !== undefined ? lines(title, 1.7) : 1
  const descriptionLines =
    compact || props.width !== undefined
      ? description
        ? lines(description, 1.3)
        : 0
      : Math.ceil(description.length / (available / 1.3))
  const baseHeight = compact
    ? 7 + descriptionLines * 3.5
    : Math.max(18, 12 + descriptionLines * 3.5)
  return { width, height: props.height ?? baseHeight + (titleLines - 1) * 4 }
}

/** Container-local diagram mm: top-left origin, +X right, +Y down; all centers are points. */
function layoutContainer(
  tree: SystemBlockTree,
  parent: SystemBlockGroup | undefined,
  direction: NonNullable<SystemBlockPageProps["direction"]>,
  degrees: Map<SystemBlockName, number>,
  compact: boolean,
): ContainerLayout {
  const children: SystemLayoutBlock[] = [
    ...tree.groups,
    ...tree.components,
  ].filter((block) => tree.parents.get(block) === parent)
  const groupLayouts = new Map<SystemBlockGroup, ContainerLayout>()
  // Dagre 2.x declarations misspell labeloffset as labeloffest.
  const graph = new dagre.graphlib.Graph<
    GraphLabel,
    NodeConfig,
    EdgeConfig & { labeloffset?: number }
  >({ multigraph: true })
  graph.setGraph({
    rankdir: ({ right: "LR", left: "RL", down: "TB", up: "BT" } as const)[
      direction
    ],
    nodesep: compact ? 7 : parent ? 12 : 18,
    ranksep: compact ? 12 : 18,
    edgesep: compact ? 5 : 8,
    marginx: compact ? 4 : 8,
    marginy: compact ? 4 : 8,
  })
  for (const block of children) {
    if (!(block instanceof SystemBlockComponent)) {
      const child = layoutContainer(
        tree,
        block as SystemBlockGroup,
        direction,
        degrees,
        compact,
      )
      groupLayouts.set(block as SystemBlockGroup, child)
      graph.setNode(block.name, { width: child.width, height: child.height })
    } else {
      graph.setNode(block.name, measureSystemBlock(block, compact))
    }
  }
  const childFor = (
    block: SystemLayoutBlock,
  ): SystemLayoutBlock | undefined => {
    let current: SystemLayoutBlock | undefined = block
    while (current && tree.parents.get(current) !== parent)
      current = tree.parents.get(current)
    return current
  }
  const edges = new Map<
    SystemBlockConnection,
    { v: SystemBlockName; w: SystemBlockName; name: string }
  >()
  for (const [index, connection] of tree.connections.entries()) {
    const endpoints = tree.endpoints.get(connection)!
    const from = childFor(endpoints.from),
      to = childFor(endpoints.to)
    if (
      !from ||
      !to ||
      (from === to && (from !== endpoints.from || to !== endpoints.to))
    )
      continue
    const props = connection._parsedProps
    // Two-way interfaces have no flow constraint. Favor the controller/hub
    // rather than making peripheral-to-controller declarations feedback edges.
    const reverse =
      props.direction === "both" &&
      degrees.get(props.to)! > degrees.get(props.from)!
    const edge = {
      v: (reverse ? to : from).name,
      w: (reverse ? from : to).name,
      name: `connection_${index}`,
    }
    graph.setEdge(edge, {
      width:
        props.label === undefined
          ? 0
          : getSystemConnectionLabelWidth(props.label),
      height: props.label === undefined ? 0 : 5,
      labelpos: "c",
      labeloffset: 0,
    })
    edges.set(connection, edge)
  }
  if (children.length) dagre.layout(graph)
  const heading = parent ? (parent._parsedProps.description ? 14 : 8) : 0
  const minimumWidth = parent
    ? Math.min(
        90,
        (parent._parsedProps.displayName ?? parent.name).length * 1.8 + 8,
      )
    : 32
  let width = Math.max(minimumWidth, graph.graph().width ?? 0)
  let height = Math.max(24, (graph.graph().height ?? 0) + heading)
  const hasPins = children.some(
    (block) =>
      block instanceof SystemBlockComponent &&
      (block._parsedProps.x !== undefined ||
        block._parsedProps.y !== undefined),
  )
  if (hasPins) {
    // Convert centers into the author's container-local frame, then grow the
    // container symmetrically so its origin stays fixed, including group titles.
    const toLocal = compose(
      translate(-width / 2, height / 2 - heading),
      scale(1, -1),
    )
    const boxes = children.map((block) => {
      const node = graph.node(block.name) as Node
      return {
        name: block.name,
        center: applyToPoint(toLocal, { x: node.x!, y: node.y! }),
        width: node.width,
        height: node.height,
        pin:
          block instanceof SystemBlockComponent
            ? { x: block._parsedProps.x, y: block._parsedProps.y }
            : {},
      }
    })
    const margin = compact ? 4 : 8
    placePinnedSystemBlocks(boxes, compact ? 7 : 12)
    width = Math.max(
      minimumWidth,
      ...boxes.map((b) => 2 * (Math.abs(b.center.x) + b.width / 2 + margin)),
    )
    height = Math.max(
      24,
      ...boxes.map(
        (b) =>
          2 *
          (Math.max(b.center.y + heading, -b.center.y) + b.height / 2 + margin),
      ),
    )
    const toGraph = compose(
      translate(width / 2, height / 2 - heading),
      scale(1, -1),
    )
    for (const box of boxes) {
      const node = graph.node(box.name) as Node
      const center = applyToPoint(toGraph, box.center)
      // A self-loop's approach sides and label move with its block.
      for (const key of graph.outEdges(box.name, box.name) ?? []) {
        const edge = graph.edge(key) as GraphEdge & Point
        const shift = translate(center.x - node.x!, center.y - node.y!)
        edge.points = edge.points!.map((point) => applyToPoint(shift, point))
        Object.assign(edge, applyToPoint(shift, edge))
      }
      Object.assign(node, center)
    }
    // Rank hints from before pinning may lie behind or inside a box. Seed
    // the orthogonal router from the new centers and leave obstacle avoidance to it.
    for (const key of edges.values()) {
      if (key.v === key.w) continue
      const edge = graph.edge(key) as GraphEdge & Point
      const from = graph.node(key.v) as Node,
        to = graph.node(key.w) as Node
      edge.points = [
        { x: from.x!, y: from.y! },
        { x: to.x!, y: to.y! },
      ]
      edge.x = (from.x! + to.x!) / 2
      edge.y = (from.y! + to.y!) / 2
    }
  }
  const bounds = new Map<SystemLayoutBlock, SystemBlockBounds>()
  const routes = new Map<SystemBlockConnection, SystemConnectionRoute>()
  for (const block of children) {
    const node = graph.node(block.name) as Node
    bounds.set(block, {
      center: { x: node.x!, y: node.y! + heading },
      width: node.width,
      height: node.height,
    })
    const child = groupLayouts.get(block as SystemBlockGroup)
    if (!child) continue
    const offset = {
      x: node.x! - child.width / 2,
      y: node.y! + heading - child.height / 2,
    }
    const shift = (point: Point): Point => ({
      x: point.x + offset.x,
      y: point.y + offset.y,
    })
    for (const [descendant, box] of child.bounds)
      bounds.set(descendant, { ...box, center: shift(box.center) })
    for (const [connection, resolved] of child.routes)
      routes.set(connection, {
        route: resolved.route.map(shift),
        label_anchor_center: resolved.label_anchor_center
          ? shift(resolved.label_anchor_center)
          : undefined,
      })
  }
  for (const [connection, edgeKey] of edges) {
    const edge = graph.edge(edgeKey) as GraphEdge & Point
    const route = edge.points!.map((point) => ({
      x: point.x,
      y: point.y + heading,
    }))
    const from = childFor(tree.endpoints.get(connection)!.from)!
    if (edgeKey.v !== from.name) route.reverse()
    routes.set(connection, {
      route,
      label_anchor_center:
        connection._parsedProps.label === undefined
          ? undefined
          : { x: edge.x, y: edge.y + heading },
    })
  }
  // Parallel cross-subsystem links share a rank but lead to different children.
  // Assign their label slots in child order, rather than declaration order, so
  // the router does not have to braid wires merely to reach their labels.
  const bundles = new Map<
    SystemBlockName,
    Map<SystemBlockName, SystemBlockConnection[]>
  >()
  for (const [connection, edge] of edges) {
    if (connection._parsedProps.label === undefined) continue
    const targets =
      bundles.get(edge.v) ?? new Map<SystemBlockName, SystemBlockConnection[]>()
    const connections = targets.get(edge.w) ?? []
    connections.push(connection)
    targets.set(edge.w, connections)
    bundles.set(edge.v, targets)
  }
  const crossAxis = direction === "right" || direction === "left" ? "y" : "x"
  for (const targets of bundles.values()) {
    for (const connections of targets.values()) {
      const slots = connections
        .map((c) => routes.get(c)!.label_anchor_center!)
        .sort((a, b) => a[crossAxis] - b[crossAxis])
      const destinationPosition = (connection: SystemBlockConnection) => {
        const endpoints = tree.endpoints.get(connection)!
        const targetChild = edges.get(connection)!.w
        const endpoint =
          childFor(endpoints.to)!.name === targetChild
            ? endpoints.to
            : endpoints.from
        return bounds.get(endpoint)!.center[crossAxis]
      }
      connections.sort(
        (a, b) => destinationPosition(a) - destinationPosition(b),
      )
      connections.forEach((connection, index) => {
        routes.get(connection)!.label_anchor_center = slots[index]
      })
    }
  }
  return { width, height, bounds, routes }
}
