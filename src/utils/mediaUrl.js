// Images may be full Cloudinary URLs (https://...) or older
// server paths (/uploads/...). Return a URL the browser can load.
export const mediaUrl = (path) => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    return `${import.meta.env.VITE_API_URL}${path}`;
};

// Ask Cloudinary for a smaller, compressed copy of an image:
// best format for the browser (WebP/AVIF), automatic quality,
// and no wider than `width` pixels. Non-Cloudinary URLs are
// returned unchanged.
export const optimizedImage = (path, width = 1200) => {
    const url = mediaUrl(path);

    if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
        return url;
    }

    // Already transformed: leave it alone.
    if (/\/upload\/[^/]*(?:f_auto|q_auto|w_\d)/.test(url)) {
        return url;
    }

    return url.replace(
        "/upload/",
        `/upload/f_auto,q_auto,c_limit,w_${Math.round(width)}/`
    );
};
