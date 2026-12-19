import { expect, test } from "bun:test"
import { Circuit, Renderable } from "lib"

class RejectingComponent extends Renderable {
  root = new Circuit()

  doInitialSourceRender() {
    this._queueAsyncEffect("lookup", () => Promise.reject(null))
    this._queueAsyncEffect("load", () => Promise.reject(undefined))
  }
}

test("nullish rejections release both the component and root async effects", async () => {
  const component = new RejectingComponent({})
  const completed: { effectName: string; error: string }[] = []
  component.root.on("asyncEffect:end", ({ effectName, error }) => {
    completed.push({ effectName, error })
  })
  component.runRenderPhase("SourceRender")
  const queued = component.root
    .getRunningAsyncEffects()
    .map((effect) => effect.effectName)
  expect(queued).toHaveLength(2)
  await Bun.sleep(0)

  expect(component._hasIncompleteAsyncEffects()).toBe(false)
  expect(component.root.getRunningAsyncEffects()).toEqual([])
  expect(completed.map((effect) => effect.error)).toEqual(["null", "undefined"])
  expect({
    queued,
    completed,
    remaining: component.root
      .getRunningAsyncEffects()
      .map((effect) => effect.effectName),
    incomplete: component._hasIncompleteAsyncEffects(),
  }).toMatchSnapshot()
})
