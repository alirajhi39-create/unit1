/**
 * Shared server logic (Neon Postgres) used by BOTH:
 *  - Cloudflare Pages Functions  → functions/api/*.ts   (env from the Pages project settings)
 *  - Vercel Functions            → api/*.ts             (env from process.env)
 * Written with Web-standard Request/Response only, so it runs on Workers and Node.
 */
import { neon } from "@neondatabase/serverless";

export type Env = { DATABASE_URL?: string; POSTGRES_URL?: string; TEACHER_PASSWORD?: string };

const SITE_TOPIC = "alaroos-site-config-q7m2";
const TOPIC_RE = /^[a-z0-9-]{3,80}$/;

function dbUrl(env: Env) { return (env.DATABASE_URL || env.POSTGRES_URL || "").trim(); }
function sqlFor(env: Env) { return neon(dbUrl(env)); }

const ready = new Map<string, Promise<void>>();
/** Creates tables automatically on first use (once per worker instance). */
function init(env: Env): Promise<void> {
  const url = dbUrl(env);
  let p = ready.get(url);
  if (!p) {
    const sql = sqlFor(env);
    p = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS events (
        id BIGSERIAL PRIMARY KEY,
        topic TEXT NOT NULL,
        rk TEXT,
        body JSONB NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await sql`CREATE UNIQUE INDEX IF NOT EXISTS events_topic_rk ON events(topic, rk) WHERE rk IS NOT NULL`;
      await sql`CREATE INDEX IF NOT EXISTS events_topic_id ON events(topic, id)`;
      await sql`CREATE TABLE IF NOT EXISTS audio (
        key TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
    })().catch((e) => { ready.delete(url); throw e; });
    ready.set(url, p);
  }
  return p;
}

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
const teacherOk = (req: Request, env: Env) => req.headers.get("x-teacher-pass") === (env.TEACHER_PASSWORD || "139613");
/** wraps a handler: missing DB → clear JSON error, exceptions → 500 JSON */
function guard(fn: (req: Request, env: Env) => Promise<Response>) {
  return async (req: Request, env: Env) => {
    if (!dbUrl(env)) return json({ ok: false, error: "DATABASE_URL is not set" }, 500);
    try { await init(env); return await fn(req, env); }
    catch (e) { return json({ ok: false, error: String(e) }, 500); }
  };
}

/* ---------------- /api/health ---------------- */
export const health = guard(async () => json({ ok: true, db: "neon", now: Date.now() }));

/* ---------------- /api/events ---------------- */
/** GET ?topics=a,b&since=123 → events after id */
export const eventsGet = guard(async (req, env) => {
  const u = new URL(req.url);
  const topics = (u.searchParams.get("topics") || "").split(",").filter((t) => TOPIC_RE.test(t)).slice(0, 10);
  const since = Math.max(0, Number(u.searchParams.get("since") || 0) || 0);
  if (!topics.length) return json({ events: [], now: Date.now() });
  const sql = sqlFor(env);
  const rows = await sql`
    SELECT id, topic, body, (extract(epoch from created_at) * 1000)::bigint AS t
    FROM events WHERE topic = ANY(${topics}) AND id > ${since}
    ORDER BY id ASC LIMIT 3000`;
  return json({ events: rows.map((r) => ({ id: Number(r.id), topic: r.topic, t: Number(r.t), body: r.body })), now: Date.now() });
});

/** POST {topic, body, rk?} — rk = "replace key": keeps only the latest event for that key */
export const eventsPost = guard(async (req, env) => {
  let p: { topic?: string; body?: unknown; rk?: string };
  try { p = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!p.topic || !TOPIC_RE.test(p.topic) || !p.body || typeof p.body !== "object") return json({ error: "bad request" }, 400);
  if (p.topic === SITE_TOPIC && !teacherOk(req, env)) return json({ error: "unauthorized" }, 401);
  const body = JSON.stringify(p.body);
  if (body.length > 200_000) return json({ error: "too large" }, 413);
  const rk = typeof p.rk === "string" && p.rk.length <= 120 ? p.rk : null;
  const sql = sqlFor(env);
  const rows = rk
    ? await sql`INSERT INTO events (topic, rk, body) VALUES (${p.topic}, ${rk}, ${body}::jsonb)
        ON CONFLICT (topic, rk) WHERE rk IS NOT NULL
        DO UPDATE SET body = EXCLUDED.body, id = nextval('events_id_seq'), created_at = now()
        RETURNING id, (extract(epoch from created_at) * 1000)::bigint AS t`
    : await sql`INSERT INTO events (topic, body) VALUES (${p.topic}, ${body}::jsonb)
        RETURNING id, (extract(epoch from created_at) * 1000)::bigint AS t`;
  if (Math.random() < 0.02) await sql`DELETE FROM events WHERE topic LIKE '%-race-%' AND created_at < now() - interval '3 days'`;
  return json({ id: Number(rows[0].id), t: Number(rows[0].t) });
});

/** DELETE ?ns=<lesson namespace>&audioPrefix=<prefix> (teacher) — erase one lesson's data */
export const eventsDelete = guard(async (req, env) => {
  if (!teacherOk(req, env)) return json({ error: "unauthorized" }, 401);
  const u = new URL(req.url);
  const ns = u.searchParams.get("ns") || "";
  if (!/^[a-z0-9-]{8,60}$/.test(ns)) return json({ error: "bad request" }, 400);
  const sql = sqlFor(env);
  const ev = await sql`DELETE FROM events WHERE topic LIKE ${ns + "-%"} RETURNING id`;
  const ap = u.searchParams.get("audioPrefix");
  let audio = 0;
  if (ap !== null) {
    const rows = ap
      ? await sql`DELETE FROM audio WHERE key LIKE ${ap.replace(/[%_]/g, "") + "%"} RETURNING key`
      : await sql`DELETE FROM audio WHERE key !~ '^[a-z]+:' RETURNING key`;
    audio = rows.length;
  }
  return json({ ok: true, events: ev.length, audio });
});

/* ---------------- /api/audio (uploaded sounds & lesson photos) ---------------- */
export const audioGet = guard(async (req, env) => {
  const key = new URL(req.url).searchParams.get("key");
  const sql = sqlFor(env);
  if (key) {
    const rows = await sql`SELECT key, data, (extract(epoch from updated_at) * 1000)::bigint AS v FROM audio WHERE key = ${key}`;
    if (!rows.length) return json({ error: "not found" }, 404);
    return json({ key: rows[0].key, data: rows[0].data, v: Number(rows[0].v) });
  }
  const rows = await sql`SELECT key, (extract(epoch from updated_at) * 1000)::bigint AS v, length(data) AS size FROM audio ORDER BY key`;
  return json({ items: rows.map((r) => ({ key: r.key, v: Number(r.v), size: Number(r.size) })) });
});
export const audioPut = guard(async (req, env) => {
  if (!teacherOk(req, env)) return json({ error: "unauthorized" }, 401);
  let p: { key?: string; data?: string };
  try { p = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  if (!p.key || !/^[a-z0-9:_-]{1,60}$/i.test(p.key) || typeof p.data !== "string" || !p.data.startsWith("data:")) return json({ error: "bad request" }, 400);
  const sql = sqlFor(env);
  const rows = await sql`INSERT INTO audio (key, data) VALUES (${p.key}, ${p.data})
    ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
    RETURNING (extract(epoch from updated_at) * 1000)::bigint AS v`;
  return json({ ok: true, v: Number(rows[0].v) });
});
export const audioDelete = guard(async (req, env) => {
  if (!teacherOk(req, env)) return json({ error: "unauthorized" }, 401);
  const key = new URL(req.url).searchParams.get("key");
  if (!key) return json({ error: "bad request" }, 400);
  await sqlFor(env)`DELETE FROM audio WHERE key = ${key}`;
  return json({ ok: true });
});
