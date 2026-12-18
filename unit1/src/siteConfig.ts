/**
 * Site-wide settings shared by ALL lessons and ALL devices:
 * which lessons are hidden / deleted and which one is the default.
 * Stored on the server (Neon via /api on Vercel, else ntfy.sh) and cached locally.
 * NOTE: this module must not import lesson data (it runs before the app loads).
 */
export type SiteConfig = { hidden: string[]; deleted: string[]; default?: string; at: number };

const CACHE = "site-lessons-config-v1";
const TOPIC = "alaroos-site-config-q7m2";
const NTFY = "https://ntfy.sh";
const EMPTY: SiteConfig = { hidden: [], deleted: [], at: 0 };

const clean = (c: Partial<SiteConfig> | null | undefined): SiteConfig => ({
  hidden: Array.isArray(c?.hidden) ? c!.hidden.filter((x) => typeof x === "string") : [],
  deleted: Array.isArray(c?.deleted) ? c!.deleted.filter((x) => typeof x === "string") : [],
  default: typeof c?.default === "string" ? c.default : undefined,
  at: Number(c?.at) || 0,
});

export function readSiteConfig(): SiteConfig {
  try { return clean(JSON.parse(localStorage.getItem(CACHE) || "null")); } catch { return { ...EMPTY }; }
}
function cache(c: SiteConfig) { try { localStorage.setItem(CACHE, JSON.stringify(c)); } catch { /* */ } }

async function fetchRemote(): Promise<SiteConfig | null> {
  // 1) Neon (Vercel API)
  try {
    const r = await fetch(`/api/events?topics=${TOPIC}&since=0`, { cache: "no-store" });
    if (r.ok && (r.headers.get("content-type") || "").includes("json")) {
      const j = await r.json();
      const last = (j.events as { body: SiteConfig }[]).filter((e) => e.body && (e.body as unknown as { k?: string }).k === "site").pop();
      return last ? clean(last.body) : { ...EMPTY };
    }
  } catch { /* not on Vercel */ }
  // 2) ntfy fallback
  try {
    const r = await fetch(`${NTFY}/${TOPIC}/json?poll=1&since=all`);
    if (!r.ok) return null;
    let best: SiteConfig | null = null;
    (await r.text()).split("\n").filter(Boolean).forEach((l) => {
      try { const ev = JSON.parse(l); const m = JSON.parse(ev.message || "{}"); if (m.k === "site") { const c = clean(m); if (!best || c.at >= best.at) best = c; } } catch { /* */ }
    });
    return best;
  } catch { return null; }
}

/** Load the newest config from the server (with timeout) into the local cache. */
export async function loadSiteConfig(timeoutMs = 2500): Promise<SiteConfig> {
  const local = readSiteConfig();
  const remote = await Promise.race([fetchRemote(), new Promise<null>((r) => setTimeout(() => r(null), timeoutMs))]);
  if (remote && remote.at >= local.at) { cache(remote); return remote; }
  return local;
}

/** Teacher: save + publish to every device. */
export async function saveSiteConfig(c: Omit<SiteConfig, "at">, teacherPass: string): Promise<boolean> {
  const cfg: SiteConfig = { ...clean(c), at: Date.now() };
  cache(cfg);
  const body = { k: "site", ...cfg };
  try {
    const r = await fetch("/api/events", { method: "POST", headers: { "content-type": "application/json", "x-teacher-pass": teacherPass }, body: JSON.stringify({ topic: TOPIC, body, rk: "site" }) });
    if (r.ok) return true;
  } catch { /* fall through */ }
  try { const r = await fetch(`${NTFY}/${TOPIC}`, { method: "POST", body: JSON.stringify(body) }); return r.ok; } catch { return false; }
}

/** Lessons that should be shown, given all lesson ids (never returns an empty list). */
export function visibleIds(all: string[], c = readSiteConfig()): string[] {
  const v = all.filter((id) => !c.hidden.includes(id) && !c.deleted.includes(id));
  return v.length ? v : all.slice(0, 1);
}
