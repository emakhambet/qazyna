// router.js — tiny hash router: URLs look like index.html#/course/math-percent
// (hash URLs work on GitHub Pages without any server settings).
const routes = [];
export function route(pattern, handler) {
  const keys = [...pattern.matchAll(/:(\w+)/g)].map((m) => m[1]);
  routes.push({ re: new RegExp('^' + pattern.replace(/:(\w+)/g, '([^/]+)') + '$'), keys, handler });
}
export function current() {
  const raw = location.hash.slice(1) || '/';
  const [path, qs] = raw.split('?');
  return { path, query: Object.fromEntries(new URLSearchParams(qs || '')) };
}
export function resolve() {
  const { path, query } = current();
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      const params = {};
      r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
      return { handler: r.handler, params, query, path };
    }
  }
  return null;
}
