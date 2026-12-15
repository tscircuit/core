import { readFileSync } from "node:fs";
globalThis.__registerSTM32Plugin({
	name: "complete-first-pair-search",
	setup(build) {
		build.onLoad(
			{ filter: /\/plan-shared-pair-corridors\.ts$/ },
			({ path }) => {
				let contents = readFileSync(path, "utf8");
				const anchor = "      6000,\n    )";
				if (!contents.includes(anchor))
					throw Error("pair proposal cap missing");
				contents = contents.replace(
					anchor,
					"      domains[index].length ? 6000 : 60000,\n    )",
				);
				return { contents, loader: "ts" };
			},
		);
	},
});
