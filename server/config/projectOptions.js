// ======================================================
// PROJECT OPTIONS
//
// The single list of services a project can belong to.
// The website's project filter buttons are built from
// these, so every project must use one of them exactly.
// Keep in sync with src/data/projectOptions.js.
// ======================================================

export const PROJECT_SERVICES = [
    "Epoxy Flooring",
    "Concrete Polishing",
    "Concrete Stamping",
    "Terrazzo Flooring",
    "Waterproofing",
    "Surface Preparation",
];

// Returns the official spelling of a service, ignoring
// case and extra spaces ("waterproofing " -> "Waterproofing"),
// or "" when it isn't one of the services above.
export const normalizeService = (value) => {
    const wanted = String(value || "").trim().toLowerCase();
    return PROJECT_SERVICES.find((service) => service.toLowerCase() === wanted) || "";
};

// Turns any text into a clean web-address slug:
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
