const joinUrlPath = (base: string, path: string): string => {
  const trimmedBase = base.replace(/\/+$/, "")
  const trimmedPath = path.replace(/^\/+/, "")
  return `${trimmedBase}/${trimmedPath}`
}

export const constructAssetUrl = (targetUrl: string, baseUrl?: string) => {
  if (!baseUrl) {
    return targetUrl
  }

  if (!targetUrl.startsWith("/")) {
    return targetUrl
  }

  try {
    const baseUrlObj = new URL(baseUrl)

    const normalizedBasePath = baseUrlObj.pathname.replace(/\/+$/, "")

    // If the targetUrl already starts with the base URL path on a segment boundary,
    // treat it as absolute from domain root.
    // Example: targetUrl="/api/files/static/asset.kicad_mod", baseUrl="http://localhost:3020/api/files/static"
    // Result: "http://localhost:3020/api/files/static/asset.kicad_mod"
    if (
      normalizedBasePath !== "" &&
      (targetUrl === normalizedBasePath ||
        targetUrl.startsWith(`${normalizedBasePath}/`) ||
        targetUrl.startsWith(`${normalizedBasePath}?`) ||
        targetUrl.startsWith(`${normalizedBasePath}#`))
    ) {
      return new URL(targetUrl, baseUrlObj.origin).toString()
    }

    // Otherwise, append to the base URL path while preserving any base query/hash
    // Example: targetUrl="/asset.glb", baseUrl="http://localhost:3020/api/files/static"
    // Result: "http://localhost:3020/api/files/static/asset.glb"
    const joinedPath = joinUrlPath(baseUrlObj.pathname, targetUrl)
    const resolved = new URL(baseUrlObj.toString())
    resolved.pathname = joinedPath
    if (targetUrl.includes("?") || targetUrl.includes("#")) {
      const targetParsed = new URL(targetUrl, baseUrlObj.origin)
      resolved.pathname = joinUrlPath(
        baseUrlObj.pathname,
        targetParsed.pathname,
      )
      if (targetParsed.search) resolved.search = targetParsed.search
      if (targetParsed.hash) resolved.hash = targetParsed.hash
    }
    return resolved.toString()
  } catch (error) {
    return targetUrl
  }
}
