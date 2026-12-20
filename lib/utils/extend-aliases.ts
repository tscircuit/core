export const extendAliases = (
  aliases: string[],
  additionalAliases: Record<string, string[]>,
): string[] => {
  return Array.from(
    new Set(
      aliases.flatMap((alias) => {
        const extra = Object.hasOwn(additionalAliases, alias)
          ? additionalAliases[alias]
          : undefined
        return [alias, ...(extra || [])]
      }),
    ),
  )
}
