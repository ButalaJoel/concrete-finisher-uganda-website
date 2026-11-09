// ======================================================
// HERO VIDEO
//
// The original video (69 MB) is too big to ship with the
// website. Upload it to Cloudinary (Media Library > Upload)
// and paste its URL below, e.g.
// "https://res.cloudinary.com/<cloud>/video/upload/v123/hero-video.mp4"
//
// Cloudinary then sends a compressed copy sized for the
// visitor's screen. Leave it empty to show the photo only.
// ======================================================

export const HERO_VIDEO_URL = "";

// Insert Cloudinary's automatic compression into a video URL.
export const optimizedVideo = (url, width = 1280) => {
    if (!url || !url.includes("/video/upload/")) return url;
    if (/\/video\/upload\/[^/]*q_auto/.test(url)) return url;

    return url.replace(
        "/video/upload/",
        `/video/upload/q_auto,vc_auto,c_limit,w_${width}/`
    );
};
