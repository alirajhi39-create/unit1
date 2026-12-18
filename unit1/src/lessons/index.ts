import history from "./history";
import type { Lesson } from "./types";
import { readSiteConfig, visibleIds } from "../siteConfig";

const ALL: Lesson[] = [history];
/** Build-time lock: set VITE_LESSON=history on Vercel to publish ONLY that lesson. */
const ONLY = (import.meta.env.VITE_LESSON ?? "").trim();
/** Every lesson built into this site (used by the teacher's lesson manager). */
export const ALL_LESSONS: Lesson[] = ONLY ? ALL.filter((l) => l.id === ONLY) : ALL;
/** Lessons visible to visitors (teacher can hide / delete lessons from the dashboard). */
export const LESSONS: Lesson[] = (() => { const ids = visibleIds(ALL_LESSONS.map((l) => l.id)); return ALL_LESSONS.filter((l) => ids.includes(l.id)); })();
/** Lesson opened by the site's main link (no ?lesson=). */
export const DEFAULT_LESSON: Lesson = (() => { const d = readSiteConfig().default; return LESSONS.find((l) => l.id === d) ?? LESSONS[0]; })();

/** Active lesson: ?lesson=<id> if visible, otherwise the default lesson */
function pick(): Lesson {
  if (LESSONS.length === 1) return LESSONS[0];
  const q = new URLSearchParams(window.location.search).get("lesson");
  return LESSONS.find((l) => l.id === q) ?? DEFAULT_LESSON;
}
export const ACTIVE: Lesson = pick();

/** Per-lesson storage keys. The Hajj lesson keeps its original keys (no data loss). */
export const lsKey = (base: string) => (ACTIVE.id === "hajj" ? base : base.replace(/^hajj/, ACTIVE.id));
export const lessonUrl = (id: string) => `${location.origin}${location.pathname}${id === DEFAULT_LESSON.id || LESSONS.length === 1 ? "" : `?lesson=${id}`}`;
