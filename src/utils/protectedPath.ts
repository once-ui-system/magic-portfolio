/**
 * Path matching for `protectedRoutes` (`src/resources/once-ui.config.ts`), shared by the proxy,
 * the pages, the APIs and every list of content (sitemap, RSS, search, llms.txt). No Node APIs,
 * so client components can use it too.
 */

function normalizePath(pathname: string): string {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // keep the raw path
  }
  if (path.length > 1) path = path.replace(/\/+$/, "");
  return path.toLowerCase();
}

/**
 * True when `pathname`, or a page above it, is listed (and set to true) in `protectedRoutes`:
 * `"/work": true` locks the work index and every project under it.
 */
export function isProtectedPath(
  pathname: string,
  protectedRoutes: Record<string, boolean>,
): boolean {
  const path = normalizePath(pathname);
  return Object.entries(protectedRoutes).some(([route, enabled]) => {
    if (!enabled) return false;
    const locked = normalizePath(route);
    return path === locked || path.startsWith(locked === "/" ? "/" : `${locked}/`);
  });
}
