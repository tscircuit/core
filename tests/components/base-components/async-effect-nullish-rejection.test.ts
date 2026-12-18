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
  const errors: string[] = []
  component.root.on("asyncEffect:end", (event) => errors.push(event.error))
  component.runRenderPhase("SourceRender")
  expect(component.root.getRunningAsyncEffects()).toHaveLength(2)
  await Bun.sleep(0)

  expect(component._hasIncompleteAsyncEffects()).toBe(false)
  expect(component.root.getRunningAsyncEffects()).toEqual([])
  expect(errors).toEqual(["null", "undefined"])
})
