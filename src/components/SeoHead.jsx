import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { applyHead, getRouteMeta } from "../seo/site";
import { preloaded } from "../lib/preloaded";

// Keeps the page title, description, canonical and share tags right as visitors
// click around. Project pages also update these once their project has loaded.
function SeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const project = preloaded("project");
    applyHead(getRouteMeta(pathname, project ? [project] : []));
  }, [pathname]);

  return null;
}

export default SeoHead;
