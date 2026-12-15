import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(process.argv[2]);
const mode = process.argv[3];
const transforms: Array<{
	filter: RegExp;
	apply: (args: { path: string }) => { contents: string };
}> = [];
// Apply the same private source transformations as the local controls, then
// build ordinary bundles. No benchmark inputs or acceptance checks change here.
globalThis.__registerSTM32Plugin = (plugin) => {
	plugin.setup({
		onLoad: ({ filter }, apply) => transforms.push({ filter, apply }),
	});
};
await import("./cached-source-hooks");
await import("./supplied-junction-hook");
if (mode === "coupled") await import("./first-pair-hook");
for (const file of [
	"min-heap.ts",
	"route-surface-bridge.ts",
	"negotiate-surface-routes.ts",
	"bus-lanes-pipeline-solver.ts",
	"plan-shared-pair-corridors.ts",
]) {
	const path = `${root}/lib/${file}`;
	for (const transform of transforms) {
		if (!transform.filter.test(path)) continue;
		writeFileSync(path, transform.apply({ path }).contents);
	}
}
