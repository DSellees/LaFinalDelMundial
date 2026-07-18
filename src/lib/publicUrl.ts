/** Resolve a file from `public/` against Vite's configured base path. */
export function publicUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/'
  return `${base}${path.replace(/^\//, '')}`
}
