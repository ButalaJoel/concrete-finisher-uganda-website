// ======================================================
// PROJECT OPTIONS
//
// Services a project can belong to. The website's filter
// buttons use these, so the dashboard only offers these.
// Keep in sync with server/config/projectOptions.js.
// ======================================================

export const PROJECT_SERVICES = [
    "Epoxy Flooring",
    "Concrete Polishing",
    "Concrete Stamping",
    "Terrazzo Flooring",
    "Waterproofing",
    "Surface Preparation",
];

// Type of client / building the work was done for.
export const PROJECT_CATEGORIES = [
    "Residential",
    "Commercial",
    "Industrial",
    "Healthcare",
    "Education",
    "Hospitality",
    "Automotive",
    "Agriculture",
    "Government & Institutional",
];

// "Kaynela Farms – Roof!" -> "kaynela-farms-roof"
export const slugify = (value) =>
    String(value || "")
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
