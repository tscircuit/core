import { readFileSync } from "node:fs";
globalThis.__registerSTM32Plugin({
	name: "surface-allocation-control",
	setup(b) {
		b.onLoad(
			{
				filter:
					/\/(route-surface-bridge|min-heap|negotiate-surface-routes)\.ts$/,
			},
			({ path }) => {
				const file = path.split("/").at(-1);
				let contents = readFileSync(path, "utf8");
				if (file === "min-heap.ts" && process.env.DDR_FLAT_HEAP)
					contents = readFileSync(
						`${import.meta.dir}/flat-min-heap.ts`,
						"utf8",
					);
				if (file === "route-surface-bridge.ts") {
					const old =
						"    point = (cell: number): Point => ({\n      x: minX + (cell % columns) * step,\n      y: minY + Math.floor(cell / columns) * step,\n    }),";
					if (!contents.includes(old)) throw Error("point accessor missing");
					contents = contents.replace(
						old,
						`    points = new Array<Point>(size),
    point = (cell:number):Point => {
      const existing=points[cell];if(existing)return existing;
      const at={x:minX+(cell%columns)*step,y:minY+Math.floor(cell/columns)*step};points[cell]=at;return at;
    },`,
					);
				}
				if (file === "route-surface-bridge.ts") {
					const anchor = "  const edgeCostFactor = (";
					contents = contents.replace(
						anchor,
						`  const history=options.history;
  let historyColumns=0,historyRows=0;
  let projectedX:Float64Array|undefined,projectedY:Float64Array|undefined;
  if(history){
    historyColumns=Math.ceil((history.bounds.maxX-history.bounds.minX)/history.step)+1;
    historyRows=Math.ceil((history.bounds.maxY-history.bounds.minY)/history.step)+1;
    projectedX=Float64Array.from({length:columns},(_,x)=>Math.round((minX+x*step-history.bounds.minX)/history.step));
    projectedY=Float64Array.from({length:rows},(_,y)=>Math.round((minY+y*step-history.bounds.minY)/history.step));
  }
${anchor}`,
					);
					const pattern =
						/    const history = options.history[\s\S]*?    if \(!hasSoft \|\| !softPenalty\) return 1 \+ historic/;
					if (!pattern.test(contents))
						throw Error("History projection block missing");
					contents = contents.replace(
						pattern,
						`    let historic=0;
    if(history&&projectedX&&projectedY){const x=projectedX[next%columns],y=projectedY[Math.floor(next/columns)];if(x>=0&&x<historyColumns&&y>=0&&y<historyRows)historic=history.values[layer]?.[x+y*historyColumns]??0;}
    if (!hasSoft || !softPenalty) return 1 + historic`,
					);
				}
				if (file === "negotiate-surface-routes.ts") {
					contents = contents
						.replace(
							"    const result = yield* routeSurfaceBridgeOnCarriers({",
							'    let activeHistory:SurfaceBridgeOptions["history"];if(historyEpoch>0)activeHistory=history;\n    const result = yield* routeSurfaceBridgeOnCarriers({',
						)
						.replace(
							"        history,\n        softTraces: soft,",
							"        history:activeHistory,\n        softTraces: soft,",
						);
				}
				if (
					file === "negotiate-surface-routes.ts" &&
					process.env.DDR_STEADY_PENALTY
				)
					contents = contents.replace(
						"Math.min(300, 5 + round * 2)",
						`Math.min(300, ${Number(process.env.DDR_STEADY_PENALTY)} + round * 2)`,
					);
				if (
					file === "negotiate-surface-routes.ts" &&
					process.env.DDR_DEFER_POCKET
				)
					contents = contents
						.replace(
							"      !triedViaPocket &&",
							"      false && !triedViaPocket &&",
						)
						.replace(
							"softPenalty: 2,",
							process.env.DDR_KEEP_INITIAL_COST
								? "softPenalty: 2,"
								: "softPenalty: 20,",
						);
				return { contents, loader: "ts" };
			},
		);
	},
});
