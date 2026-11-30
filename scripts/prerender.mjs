// Runs after `vite build` and `vite build --ssr`. Writes a real HTML file for every public page into dist/,
// with the page text, title, description, canonical address, share tags and structured data already inside,
// so Google, AI search and WhatsApp/Facebook link previews see the real page without running JavaScript.
// Adapted from the Peacock Paints and Legacy of Love prerender. The dashboard and login are never prerendered.
// No headless browser is used.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DIST = "dist";
const API_URL = String(process.env.VITE_API_URL || "").replace(/\/$/, "");
const template = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
const ssr = await import(pathToFileURL(path.resolve(".ssr/entry-server.js")).href);
const SITE = ssr.SITE;

// 1. Published projects from the API (added through the dashboard).
// Fields the public pages don't need (such as the project value) are left out.
const PUBLIC_FIELDS = ["_id", "slug", "title", "category", "service", "client", "location", "industry", "surfaceArea",
  "completionTime", "system", "status", "image", "heroImage", "shortDescription", "overview", "challenge", "solution",
  "beforeImages", "afterImages", "products", "createdAt", "updatedAt"];
const publicProject = (p) => Object.fromEntries(PUBLIC_FIELDS.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));

async function getJson(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } catch (e) {
      if (attempt === 3) throw e;
      await new Promise((res) => setTimeout(res, 5000 * attempt));
    }
  }
}

let projects = [];
let filters = null;
if (!API_URL) {
  console.warn("  ! VITE_API_URL is not set: project pages are not prerendered (they still work in the browser).");
} else {
  try {
    const result = await getJson(API_URL + "/api/projects?limit=500");
    projects = (Array.isArray(result?.data) ? result.data : []).filter((p) => p && p.slug).map(publicProject);
  } catch (e) {
    console.warn("  ! could not load projects at build time (" + (e.cause?.code || e.message) + "); project pages fill in in the browser");
  }
  try {
    filters = (await getJson(API_URL + "/api/projects/filters"))?.data || null;
  } catch { /* the filter buttons simply show without numbers */ }
}

// 2. Which pages to write.
const STATIC = ["/", "/about", "/company", "/services", "/projects", "/contact"];
const services = Object.keys(ssr.SERVICE_PAGES).map((slug) => "/services/" + slug);
const projectPaths = projects.map((p) => "/projects/" + p.slug);
const publicPaths = [...new Set([...STATIC, ...services, ...projectPaths])];

// Content each page starts with, so it matches what the browser draws when it attaches.
const PER_PAGE = 3; // same as src/pages/Projects.jsx
function dataFor(p) {
  if (p === "/projects") {
    return {
      projectsPage: { data: projects.slice(0, PER_PAGE), pagination: { totalPages: Math.max(1, Math.ceil(projects.length / PER_PAGE)) } },
      ...(filters ? { projectFilters: filters } : {}),
    };
  }
  const m = /^\/projects\/(.+)$/.exec(p);
  if (m) {
    const project = projects.find((x) => x.slug === m[1]);
    const related = projects.filter((x) => x._id !== project._id).slice(0, 3)
      .map(({ _id, slug, title, shortDescription, heroImage, image, service, location }) => ({ _id, slug, title, shortDescription, heroImage, image, service, location }));
    return { project, relatedProjects: related };
  }
  return null;
}

// 3. Build the HTML. The template's own title, description and share tags are replaced, not duplicated.
const stripHead = (html) => html
  .replace(/\s*<title>[\s\S]*?<\/title>/, "")
  .replace(/\s*<meta\s+name="description"[\s\S]*?\/>/, "")
  .replace(/\s*<meta\s+property="og:[^"]*"[\s\S]*?\/>/g, "")
  .replace(/\s*<meta\s+name="twitter:[^"]*"[\s\S]*?\/>/g, "");
const base = stripHead(template);
if (!base.includes('<div id="root"></div>')) throw new Error('index.html is missing <div id="root"></div>');

function page(p, body, data) {
  const meta = ssr.getRouteMeta(p, data?.project ? [data.project] : []);
  const dataTag = data ? "\n    <script>window.__CF_DATA__=" + JSON.stringify(data).replace(/</g, "\\u003c") + "</script>" : "";
  return base
    .replace("</head>", "    " + ssr.headHtml(meta) + dataTag + "\n  </head>")
    .replace('<div id="root"></div>', body === null ? '<div id="root"></div>' : '<div id="root" data-path="' + meta.path + '">' + body + "</div>");
}
function write(p, html) {
  const file = p === "/" ? path.join(DIST, "index.html") : path.join(DIST, p.slice(1), "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const out = [];
let failed = 0;
for (const p of publicPaths) {
  try {
    const data = dataFor(p);
    globalThis.__CF_DATA__ = data || {};
    const body = ssr.render(p);
    if (!/<h1[\s>]/.test(body)) throw new Error("the page has no <h1> heading");
    out.push([p, page(p, body, data)]);
  } catch (e) { failed++; console.error("  x " + p + ": " + e.message); }
}
globalThis.__CF_DATA__ = undefined;
if (failed) { console.error(failed + " page(s) failed to prerender."); process.exit(1); }

// Empty app shell (noindex) for the dashboard, login and any address without its own file.
const shell = page("/dashboard", null, null);
for (const p of ["/login", "/dashboard"]) out.push([p, shell]);
for (const [p, html] of out) write(p, html);
// Unknown addresses: noindex shell titled "Page not found" (the app then draws the right page).
fs.writeFileSync(path.join(DIST, "200.html"), page("/404", null, null));

// 4. Sitemap, robots.txt and llms.txt from the pages that actually exist.
const today = new Date().toISOString().slice(0, 10);
const lastmod = (p) => {
  const pr = projects.find((x) => "/projects/" + x.slug === p);
  return (pr?.updatedAt || pr?.createdAt || today).slice(0, 10);
};
const loc = (p) => SITE + (p === "/" ? "/" : p.split("/").map((s) => encodeURIComponent(s)).join("/"));
fs.writeFileSync(path.join(DIST, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  publicPaths.map((p) => "  <url><loc>" + loc(p) + "</loc><lastmod>" + lastmod(p) + "</lastmod></url>").join("\n") + "\n</urlset>\n");

const bots = ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot", "Claude-User", "Applebot", "DuckDuckBot"];
fs.writeFileSync(path.join(DIST, "robots.txt"),
  bots.map((b) => "User-agent: " + b + "\nAllow: /\nDisallow: /dashboard\nDisallow: /login\n").join("\n") +
  "\nUser-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /login\n\nSitemap: " + SITE + "/sitemap.xml\n");

const services_md = Object.entries(ssr.SERVICE_PAGES).map(([slug, [name, desc]]) => "- [" + name + "](" + SITE + "/services/" + slug + "): " + desc).join("\n");
const projects_md = projects.map((p) => "- [" + String(p.title).trim() + "](" + loc("/projects/" + p.slug) + "): " + String(p.shortDescription || "").replace(/\s+/g, " ").trim()).join("\n");
fs.writeFileSync(path.join(DIST, "llms.txt"),
  "# Concrete Finisher Uganda\n\n> Concrete floor finishing contractor based on Cecilia Rd, Mutungo, Kampala, working across Uganda: epoxy flooring, concrete polishing, stamped concrete, terrazzo, waterproofing and surface preparation for industrial, commercial and residential projects.\n\n" +
  "## Services\n\n" + services_md + "\n\n" +
  (projects_md ? "## Projects\n\n" + projects_md + "\n\n" : "") +
  "## Contact\n\n- [Contact and free quote](" + SITE + "/contact)\n- [About us](" + SITE + "/about)\n");

console.log("Prerendered " + publicPaths.length + " pages (" + projects.length + " projects), plus shells, sitemap.xml, robots.txt and llms.txt.");
