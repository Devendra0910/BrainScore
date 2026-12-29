/**
 * Resolves a root-relative public asset path (e.g. "/toys/x.webp") against
 * the app's configured base path, so assets still load when the app is
 * served from a subpath (e.g. a GitHub Pages project site at /BrainScore/)
 * instead of the domain root.
 */
export function assetPath(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}
