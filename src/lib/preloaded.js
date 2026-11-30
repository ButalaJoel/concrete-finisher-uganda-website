// Content the prerender baked into the page (window.__CF_DATA__), so a page can start
// with real projects instead of a loading state. Same idea as the Legacy of Love site.
// Keys: "projects" (all published projects, newest first), "projectFilters".
export function preloaded(key) {
  const store = typeof window === "undefined" ? globalThis.__CF_DATA__ : window.__CF_DATA__;
  return store ? store[key] : undefined;
}
