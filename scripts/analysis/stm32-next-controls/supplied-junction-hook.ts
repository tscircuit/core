import { readFileSync } from "node:fs";
globalThis.__registerSTM32Plugin({
	name: "native-supplied-junctions",
	setup(build) {
		build.onLoad({ filter: /\/bus-lanes-pipeline-solver\.ts$/ }, ({ path }) => {
			let contents = readFileSync(path, "utf8");
			const condition =
				"const needsSharedSurfaceRouting = buses.length > 1 || hasMaxBusLength";
			if (!contents.includes(condition))
				throw Error("surface routing condition missing");
			contents = contents.replace(
				condition,
				"const needsSharedSurfaceRouting = buses.length > 1 || hasMaxBusLength || !!this.routingInput.traces?.length",
			);
			return { contents, loader: "ts" };
		});
	},
});
