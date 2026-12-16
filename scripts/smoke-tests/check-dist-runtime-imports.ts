import { builtinModules } from "node:module"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import ts from "typescript"

const root = join(import.meta.dir, "../..")
const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
const declared = new Set([
  ...Object.keys(manifest.dependencies ?? {}),
  ...Object.keys(manifest.peerDependencies ?? {}),
])
const undeclared = new Set<string>()
for await (const bundle of new Bun.Glob("**/*.js").scan({
  cwd: join(root, "dist"),
  absolute: true,
})) {
  const source = ts.createSourceFile(
    bundle,
    readFileSync(bundle, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS,
  )
  for (const statement of source.statements) {
    if (
      (!ts.isImportDeclaration(statement) &&
        !ts.isExportDeclaration(statement)) ||
      !statement.moduleSpecifier ||
      !ts.isStringLiteral(statement.moduleSpecifier)
    )
      continue
    const specifier = statement.moduleSpecifier.text
    if (
      specifier.startsWith(".") ||
      specifier.startsWith("node:") ||
      builtinModules.includes(specifier)
    )
      continue
    const packageName = specifier.startsWith("@")
      ? specifier.split("/").slice(0, 2).join("/")
      : specifier.split("/")[0]
    if (!declared.has(packageName)) undeclared.add(packageName)
  }
}
if (undeclared.size) {
  const packages = [...undeclared].sort().join(", ")
  throw new Error(`Undeclared emitted runtime imports: ${packages}`)
}
console.log(
  "Core's emitted ESM imports have declared runtime dependencies or peers",
)
