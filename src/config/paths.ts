// Only these paths load the game. Case is ignored, a trailing slash is ignored,
// and the encoded form (%3B) is decoded first.
export const allowedPaths = ['/', '/index.html', '/ForMaau;lgbtq.com']

export function normalizePath(path: string): string {
  let p = path
  try {
    p = decodeURIComponent(p)
  } catch {
    /* keep raw path */
  }
  p = p.toLowerCase()
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1)
  return p
}

export function isAllowedPath(path: string): boolean {
  const n = normalizePath(path)
  return allowedPaths.some((a) => normalizePath(a) === n)
}
