// ======================================================
// REBUILD THE PUBLIC WEBSITE AFTER PROJECT CHANGES
//
// The website is prerendered at build time (so Google and
// WhatsApp previews see each project). After a project is
// added, edited or deleted in the dashboard, this asks Render
// to rebuild the static site so the new page goes live.
//
// Set SITE_DEPLOY_HOOK_URL on the API service to the static
// site's Deploy Hook (Render > concrete-finisher-website >
// Settings > Deploy Hook). Without it, nothing happens.
//
// Several edits within a few minutes trigger one rebuild.
// ======================================================

const WAIT_MS = 3 * 60 * 1000;
let timer = null;

export function scheduleSiteRebuild(reason = "project change") {
    const hook = process.env.SITE_DEPLOY_HOOK_URL;

    if (!hook) {
        return;
    }

    if (timer) {
        clearTimeout(timer);
    }

    timer = setTimeout(async () => {
        timer = null;

        try {
            const response = await fetch(hook, { method: "POST" });
            console.log(`Website rebuild requested (${reason}): HTTP ${response.status}`);
        } catch (error) {
            console.error("Website rebuild request failed:", error.message);
        }
    }, WAIT_MS);

    timer.unref?.();
}
