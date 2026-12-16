const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/** Prefix a root-relative browser URL with the build's base path. */
export function withBase(path: string) {
  if (!basePath || !path.startsWith('/') || path.startsWith('//')) return path
  const pathname = path.split(/[?#]/, 1)[0]
  if (pathname === basePath || pathname.startsWith(`${basePath}/`)) return path
  return `${basePath}${path}`
}

/** Resolve a public asset URL for either a root or a project-site deployment. */
export function assetPath(path: string) {
  return withBase(path)
}
