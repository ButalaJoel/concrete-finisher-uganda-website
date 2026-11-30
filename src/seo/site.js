// Everything search engines, AI crawlers and WhatsApp/Facebook previews read about each page:
// title, description, canonical address, share image and structured data (JSON-LD).
// Pure functions, used at build time by scripts/prerender.mjs and in the browser by <SeoHead />.
// Adapted from the Peacock Paints and Legacy of Love sites.
import { CONTACT } from "../data/contact.js";

export const SITE = "https://concretefinisherug.com";
export const SITE_NAME = "Concrete Finisher Uganda";
export const SHARE_IMAGE = SITE + "/og-image.jpg";

const clip = (s, n = 158) => {
  s = String(s || "").replace(/\s+/g, " ").trim();
  return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";
};
const tidy = (s) => String(s || "").replace(/\s+/g, " ").trim();

// The six services, in the same order as the menu. Kept here (not imported from servicesData.js)
// because that file imports images, which plain Node can't load at build time.
export const SERVICE_PAGES = {
  "epoxy-flooring": ["Epoxy Flooring", "Seamless, chemical-resistant epoxy floors for factories, warehouses, hospitals, showrooms and homes in Uganda, installed by Concrete Finisher Uganda."],
  "concrete-polishing": ["Concrete Polishing", "Ground and polished concrete floors with a satin or high-gloss finish for offices, showrooms, gyms and homes across Uganda."],
  "concrete-stamping": ["Concrete Stamping", "Stamped concrete driveways, walkways, patios and stairs that look like stone, brick, slate or timber, installed across Uganda."],
  "terrazzo-flooring": ["Terrazzo Flooring", "Durable terrazzo floors for lobbies, stairs, schools and busy public spaces in Uganda, ground and polished on site."],
  waterproofing: ["Waterproofing", "Waterproofing membranes and coatings that keep water out of roofs, balconies, basements and water tanks in Uganda."],
  "surface-preparation": ["Surface Preparation", "Concrete grinding, crack and hole repair, levelling and surface preparation before epoxy, polishing or any new floor finish."],
};

// Fixed pages: [title, description]
const PAGES = {
  "/": [
    "Concrete Finisher Uganda | Epoxy Flooring, Polished Concrete & Waterproofing in Kampala",
    "Concrete Finisher Uganda installs epoxy flooring, polished concrete, terrazzo, stamped concrete and waterproofing for factories, hospitals, businesses and homes across Uganda. Free quotes.",
  ],
  "/about": [
    "About us | Concrete Finisher Uganda, floor finishing specialists in Kampala",
    "Who we are: a Kampala team that prepares and finishes concrete floors for industrial, commercial and residential projects across Uganda.",
  ],
  "/company": [
    "Company overview, how we work and FAQs | Concrete Finisher Uganda",
    "How Concrete Finisher Uganda works, from site inspection and quotation to preparation, installation and handover, plus answers to common questions.",
  ],
  "/services": [
    "Concrete floor services: epoxy, polishing, stamping, terrazzo and waterproofing | Concrete Finisher Uganda",
    "Epoxy flooring, concrete polishing, stamped concrete, terrazzo, waterproofing and surface preparation for industrial, commercial and residential floors in Uganda.",
  ],
  "/projects": [
    "Our projects: epoxy, polished and decorative concrete floors in Uganda | Concrete Finisher Uganda",
    "Hospitals, factories, schools, showrooms and homes across Uganda finished by Concrete Finisher Uganda. See each floor before and after.",
  ],
  "/contact": [
    "Contact us and get a free quote | Concrete Finisher Uganda, Mutungo, Kampala",
    `Call or WhatsApp ${CONTACT.phone}, email ${CONTACT.email}, or visit us on ${CONTACT.addressLine1}, ${CONTACT.addressLine2}. Request a free quote for your floor.`,
  ],
};
const NOINDEX_PREFIXES = ["/login", "/dashboard"];

// Share images must be JPG/PNG for WhatsApp, 1200×630.
export function shareImage(src) {
  const url = String(src || "");
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    return url.replace(/\/upload\/(?:[^/]*(?:f_|q_|w_|c_)[^/]*\/)?/, "/upload/c_fill,w_1200,h_630,q_auto,f_jpg/");
  }
  return SHARE_IMAGE;
}

export function businessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["HomeAndConstructionBusiness", "LocalBusiness"],
    "@id": SITE + "/#business",
    name: SITE_NAME,
    alternateName: "Concrete Finisher UG",
    url: SITE + "/",
    logo: SITE + "/favicon.png",
    image: SHARE_IMAGE,
    description: "Concrete floor finishing contractor in Kampala, Uganda: epoxy flooring, concrete polishing, stamped concrete, terrazzo, waterproofing and surface preparation.",
    telephone: CONTACT.phoneHref.replace("tel:", ""),
    email: CONTACT.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT.addressLine1,
      addressLocality: "Kampala",
      addressCountry: "UG",
    },
    geo: { "@type": "GeoCoordinates", latitude: 0.311199, longitude: 32.649992 },
    hasMap: CONTACT.mapsHref,
    areaServed: { "@type": "Country", name: "Uganda" },
    makesOffer: Object.entries(SERVICE_PAGES).map(([slug, [name]]) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name, url: SITE + "/services/" + slug },
    })),
  };
}

const breadcrumbs = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
});

const projectTitle = (p) => {
  const where = tidy(p.location);
  const bits = [tidy(p.title), tidy(p.service) + (where ? " in " + where : "")].filter(Boolean);
  return bits.join(" | ") + " | " + SITE_NAME;
};

// Returns { path, title, description, image, noindex, jsonld[] } for any address.
// `projects` is the list of published projects (optional: without it project pages get a generic title).
export function getRouteMeta(pathname, projects = []) {
  let p = String(pathname || "/").split(/[?#]/)[0];
  try { p = decodeURIComponent(p); } catch { /* keep as is */ }
  p = "/" + p.replace(/^\/+|\/+$/g, "");
  const out = { path: p, title: PAGES["/"][0], description: PAGES["/"][1], image: SHARE_IMAGE, noindex: false, jsonld: [] };

  if (NOINDEX_PREFIXES.some((x) => p === x || p.startsWith(x + "/"))) {
    return { ...out, title: "Staff sign in | " + SITE_NAME, description: "Concrete Finisher Uganda staff area.", noindex: true };
  }
  if (PAGES[p]) {
    [out.title, out.description] = PAGES[p];
    if (p === "/" || p === "/contact") out.jsonld.push(businessSchema());
    if (p !== "/") out.jsonld.push(breadcrumbs([["Home", "/"], [out.title.split(" | ")[0].split(":")[0], p]]));
    return out;
  }
  const service = /^\/services\/([^/]+)$/.exec(p);
  if (service && SERVICE_PAGES[service[1]]) {
    const [name, desc] = SERVICE_PAGES[service[1]];
    out.title = name + " in Kampala and across Uganda | " + SITE_NAME;
    out.description = clip(desc);
    out.jsonld.push({
      "@context": "https://schema.org", "@type": "Service", name, serviceType: name, description: desc,
      provider: { "@id": SITE + "/#business" }, areaServed: { "@type": "Country", name: "Uganda" }, url: SITE + p,
    });
    out.jsonld.push(breadcrumbs([["Home", "/"], ["Services", "/services"], [name, p]]));
    return out;
  }
  const project = /^\/projects\/([^/]+)$/.exec(p);
  if (project) {
    const slug = project[1].toLowerCase();
    const found = (projects || []).find((x) => String(x.slug || "").toLowerCase() === slug);
    if (found) {
      out.path = "/projects/" + found.slug;
      out.title = projectTitle(found);
      out.description = clip(found.shortDescription || found.overview || PAGES["/projects"][1]);
      out.image = shareImage(found.heroImage || found.image);
      out.jsonld.push(breadcrumbs([["Home", "/"], ["Projects", "/projects"], [tidy(found.title), out.path]]));
    } else {
      // Not a published project (or not loaded yet): keep it out of search until it is.
      out.title = "Project | " + SITE_NAME;
      out.description = PAGES["/projects"][1];
      out.noindex = true;
    }
    return out;
  }
  // Anything else is not a real page: never index it.
  return { ...out, title: "Page not found | " + SITE_NAME, noindex: true };
}

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The <head> tags as an HTML string (used by the prerender script).
export function headHtml(meta) {
  const url = SITE + (meta.path === "/" ? "/" : meta.path);
  const tags = [
    "<title>" + esc(meta.title) + "</title>",
    '<meta name="description" content="' + esc(meta.description) + '" />',
    meta.noindex ? '<meta name="robots" content="noindex, nofollow" />' : '<meta name="robots" content="index, follow, max-image-preview:large" />',
  ];
  if (!meta.noindex) tags.push('<link rel="canonical" href="' + esc(url) + '" />');
  tags.push(
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="' + SITE_NAME + '" />',
    '<meta property="og:locale" content="en_UG" />',
    '<meta property="og:title" content="' + esc(meta.title) + '" />',
    '<meta property="og:description" content="' + esc(meta.description) + '" />',
    '<meta property="og:url" content="' + esc(url) + '" />',
    '<meta property="og:image" content="' + esc(meta.image) + '" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="' + esc(meta.title) + '" />',
    '<meta name="twitter:description" content="' + esc(meta.description) + '" />',
    '<meta name="twitter:image" content="' + esc(meta.image) + '" />',
  );
  for (const j of meta.jsonld) tags.push('<script type="application/ld+json">' + JSON.stringify(j).replace(/</g, "\\u003c") + "</script>");
  return tags.join("\n    ");
}

// Browser side: keep the tab title, description, canonical and share tags in step after a page change.
export function applyHead(meta) {
  if (typeof document === "undefined") return;
  document.title = meta.title;
  const url = SITE + (meta.path === "/" ? "/" : meta.path);
  const metaTag = (attr, key, value) => {
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
    el.setAttribute("content", value);
  };
  metaTag("name", "description", meta.description);
  metaTag("name", "robots", meta.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large");
  metaTag("property", "og:title", meta.title);
  metaTag("property", "og:description", meta.description);
  metaTag("property", "og:url", url);
  metaTag("property", "og:image", meta.image);
  metaTag("name", "twitter:title", meta.title);
  metaTag("name", "twitter:description", meta.description);
  let link = document.head.querySelector('link[rel="canonical"]');
  if (meta.noindex) { link?.remove(); }
  else {
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = url;
  }
  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove());
  for (const j of meta.jsonld) {
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(j);
    document.head.appendChild(s);
  }
}
