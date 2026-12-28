import { footprintProps } from "@tscircuit/props"
import { PrimitiveComponent } from "../base-components/PrimitiveComponent"
import type { Constraint } from "./Constraint"
import * as kiwi from "@lume/kiwi"
import Debug from "debug"

const debug = Debug("tscircuit:core:footprint")

type ParsedConstraintProps = Constraint["_parsedProps"]
type XDistProps = Extract<ParsedConstraintProps, { xDist: number }>
type YDistProps = Extract<ParsedConstraintProps, { yDist: number }>
type SameAxisProps = Extract<ParsedConstraintProps, { for: string[] }>

interface InvolvedFootprintComponent {
  component: PrimitiveComponent<any>
  selector: string
  componentSelector: string
  edge: string | undefined
  bounds: ReturnType<PrimitiveComponent<any>["_getPcbCircuitJsonBounds"]>
}

interface SolverContext {
  solver: kiwi.Solver
  kVars: Record<string, kiwi.Variable>
  components: InvolvedFootprintComponent[]
  isFlipped: boolean
}

export class Footprint extends PrimitiveComponent<typeof footprintProps> {
  get config() {
    return {
      componentName: "Footprint",
      zodProps: footprintProps,
    }
  }

  /**
   * A footprint is a constrainedlayout, the db elements are adjusted according
   * to any constraints that are defined.
   */
  doInitialPcbFootprintLayout() {
    if (this.root?.pcbDisabled) return
    const constraints = this.children.filter(
      (child) => child.componentName === "Constraint",
    ) as Constraint[]

    if (constraints.length === 0) return

    const components = this._collectInvolvedComponents(constraints)
    const { isFlipped } = this._getPcbPrimitiveFlippedHelpers()
    const ctx: SolverContext = {
      solver: new kiwi.Solver(),
      kVars: {},
      components,
      isFlipped,
    }

    // 1. Create kiwi variables to represent each component's center
    for (const { selector, bounds } of components) {
      const kvx = this._getKVar(ctx, `${selector}_x`)
      const kvy = this._getKVar(ctx, `${selector}_y`)
      ctx.solver.suggestValue(kvx, bounds.center.x)
      ctx.solver.suggestValue(kvy, bounds.center.y)
    }

    // 2. Add kiwi constraints using the parsed constraint properties
    for (const constraint of constraints) {
      this._addConstraint(ctx, constraint._parsedProps)
    }

    // 3. Solve the system of equations and update component positions
    ctx.solver.updateVariables()
    this._logSolvedVariables(ctx.kVars)
    this._applySolvedPositions(ctx)
  }

  private _collectInvolvedComponents(constraints: Constraint[]) {
    const involvedComponents = constraints
      .flatMap(
        (constraint) =>
          constraint._getAllReferencedComponents().componentsWithSelectors,
      )
      .map(({ component, selector, componentSelector, edge }) => ({
        component,
        selector,
        componentSelector,
        edge,
        bounds: component._getPcbCircuitJsonBounds(),
      }))

    if (involvedComponents.some((c) => c.edge)) {
      throw new Error(
        "edge constraints not implemented yet for footprint layout, contributions welcome!",
      )
    }

    return involvedComponents
  }

  private _getBounds(ctx: SolverContext, selector: string) {
    const match = ctx.components.find((item) => item.selector === selector)
    return match?.bounds!
  }

  private _getKVar(ctx: SolverContext, name: string) {
    if (!(name in ctx.kVars)) {
      ctx.kVars[name] = new kiwi.Variable(name)
      ctx.solver.addEditVariable(ctx.kVars[name], kiwi.Strength.weak)
    }
    return ctx.kVars[name]
  }

  private _addConstraint(ctx: SolverContext, props: ParsedConstraintProps) {
    if ("xDist" in props) {
      this._addXDistConstraint(ctx, props)
      return
    }
    if ("yDist" in props) {
      this._addYDistConstraint(ctx, props)
      return
    }
    if ("sameY" in props || "sameX" in props) {
      this._addSameAxisConstraint(ctx, props)
    }
  }

  /**
   * Bottom-layer footprints mirror horizontal pad placement, so left/right
   * references swap before constructing the linear distance equation.
   */
  private _addXDistConstraint(ctx: SolverContext, props: XDistProps) {
    const leftSelector = ctx.isFlipped ? props.right : props.left
    const rightSelector = ctx.isFlipped ? props.left : props.right
    const leftVar = this._getKVar(ctx, `${leftSelector}_x`)
    const rightVar = this._getKVar(ctx, `${rightSelector}_x`)

    if (props.centerToCenter) {
      const expr = new kiwi.Expression(rightVar, [-1, leftVar])
      ctx.solver.addConstraint(
        new kiwi.Constraint(
          expr,
          kiwi.Operator.Eq,
          props.xDist,
          kiwi.Strength.required,
        ),
      )
      return
    }

    if (!props.edgeToEdge) return

    const leftBounds = this._getBounds(ctx, leftSelector)
    const rightBounds = this._getBounds(ctx, rightSelector)
    // rightEdge - leftEdge = xdist
    // right - rightBounds.width/2 - left - leftBounds.width/2 = xdist
    const expr = new kiwi.Expression(
      rightVar,
      -rightBounds.width / 2,
      [-1, leftVar],
      -leftBounds.width / 2,
    )
    ctx.solver.addConstraint(
      new kiwi.Constraint(
        expr,
        kiwi.Operator.Eq,
        props.xDist,
        kiwi.Strength.required,
      ),
    )
  }

  /**
   * PCB coordinates use a Y-up axis: the lower edge of the upper primitive sits
   * at (topCenterY - topHeight / 2) and the upper edge of the lower primitive
   * sits at (bottomCenterY + bottomHeight / 2), so both half-heights subtract.
   */
  private _addYDistConstraint(ctx: SolverContext, props: YDistProps) {
    const topVar = this._getKVar(ctx, `${props.top}_y`)
    const bottomVar = this._getKVar(ctx, `${props.bottom}_y`)

    if (props.centerToCenter) {
      const expr = new kiwi.Expression(topVar, [-1, bottomVar])
      ctx.solver.addConstraint(
        new kiwi.Constraint(
          expr,
          kiwi.Operator.Eq,
          props.yDist,
          kiwi.Strength.required,
        ),
      )
      return
    }

    if (!props.edgeToEdge) return

    const topBounds = this._getBounds(ctx, props.top)
    const bottomBounds = this._getBounds(ctx, props.bottom)
    // topElmBottomEdge - bottomElmTopEdge = ydist
    // topElmCenterY - topElmHeight/2 - bottomElmCenterY - bottomElmHeight/2 = ydist
    const expr = new kiwi.Expression(
      topVar,
      -topBounds.height / 2,
      [-1, bottomVar],
      -bottomBounds.height / 2,
    )
    ctx.solver.addConstraint(
      new kiwi.Constraint(
        expr,
        kiwi.Operator.Eq,
        props.yDist,
        kiwi.Strength.required,
      ),
    )
  }

  private _addSameAxisConstraint(ctx: SolverContext, props: SameAxisProps) {
    const selectors = props.for
    if (selectors.length < 2) return
    const axis = "sameY" in props ? "y" : "x"
    const vars = selectors.map((s) => this._getKVar(ctx, `${s}_${axis}`))
    const expr = new kiwi.Expression(...vars.slice(1))
    ctx.solver.addConstraint(
      new kiwi.Constraint(
        expr,
        kiwi.Operator.Eq,
        vars[0],
        kiwi.Strength.required,
      ),
    )
  }

  private _logSolvedVariables(kVars: Record<string, kiwi.Variable>) {
    if (!debug.enabled) return
    console.log("Solution to layout constraints:")
    console.table(
      Object.entries(kVars).map(([key, kvar]) => ({
        var: key,
        val: kvar.value(),
      })),
    )
  }

  /**
   * Unpinned footprint primitives recenter around the container origin using
   * the combined bounding box of all constrained elements.
   */
  private _applySolvedPositions(ctx: SolverContext) {
    const bounds = {
      left: Infinity,
      right: -Infinity,
      top: -Infinity,
      bottom: Infinity,
    }

    for (const item of ctx.components) {
      const { width, height } = item.bounds
      const kvx = this._getKVar(ctx, `${item.selector}_x`)
      const kvy = this._getKVar(ctx, `${item.selector}_y`)

      bounds.left = Math.min(bounds.left, kvx.value() - width / 2)
      bounds.right = Math.max(bounds.right, kvx.value() + width / 2)
      bounds.top = Math.max(bounds.top, kvy.value() + height / 2)
      bounds.bottom = Math.min(bounds.bottom, kvy.value() - height / 2)
    }

    const globalOffset = {
      x: -(bounds.right + bounds.left) / 2,
      y: -(bounds.top + bounds.bottom) / 2,
    }

    const containerPos =
      this.getPrimitiveContainer()!._getGlobalPcbPositionBeforeLayout()

    globalOffset.x += containerPos.x
    globalOffset.y += containerPos.y

    for (const { component, selector } of ctx.components) {
      const kvx = this._getKVar(ctx, `${selector}_x`)
      const kvy = this._getKVar(ctx, `${selector}_y`)
      component._setPositionFromLayout({
        x: kvx.value() + globalOffset.x,
        y: kvy.value() + globalOffset.y,
      })
    }
  }
}
