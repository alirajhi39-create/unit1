import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { loadSiteConfig, visibleIds } from "./siteConfig";

/** Load site-wide lesson settings first (hidden / default lessons), then start the app. */
(async () => {
  const cfg = await loadSiteConfig(2500);
  const { ALL_LESSONS } = await import("./lessons");
  const requested = new URLSearchParams(location.search).get("lesson");
  const visible = visibleIds(ALL_LESSONS.map((l) => l.id), cfg);
  // a hidden / deleted lesson link → send visitors to the main (default) lesson
  if (requested && ALL_LESSONS.length > 1 && !visible.includes(requested)) {
    location.replace(`${location.pathname}${location.hash}`);
    return;
  }
  const { default: App } = await import("./App");
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
})();
