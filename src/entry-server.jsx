/* eslint-disable react-refresh/only-export-components */
// Build-time only: renders a page to HTML. Used by scripts/prerender.mjs, never shipped to visitors.
// Same idea as the Peacock Paints and Legacy of Love prerender, adapted for this site's react-router setup.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";

import { AppRoutes } from "./App.jsx";

export { SITE, SERVICE_PAGES, getRouteMeta, headHtml } from "./seo/site.js";

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <AppRoutes />
    </StaticRouter>
  );
}
