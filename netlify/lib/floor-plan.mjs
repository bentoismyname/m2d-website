import { json, missing, supa, whoIs } from "./cms.mjs";

const bucket = "m2d-floor-plan-clicks";
const storage = "/storage/v1";
const singaporeDay = (daysAgo = 0) =>
  new Date(Date.now() + (8 - daysAgo * 24) * 3600000).toISOString().slice(0, 10);
const sitePage = /^\/(?:about|services|portfolio|blog|contact|(?:blog|projects)\/[a-z0-9-]+|services\/[a-z0-9-]+(?:\/[a-z0-9-]+)?)?$/;
const eventName = /^click-(\d{4}-\d{2}-\d{2})\.([a-zA-Z0-9_-]+)\.[0-9a-f-]+\.json$/;
const code = result => String(result.data?.statusCode || result.status);

export async function recordFloorPlan(req) {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  if (req.headers.get("origin") !== new URL(req.url).origin) return json({ error: "Origin mismatch" }, 403);
  if (req.headers.get("sec-gpc") === "1") return new Response(null, { status: 204 });
  const raw = await req.text();
  if (raw.length > 512) return json({ error: "Invalid event" }, 400);
  let event;
  try { event = JSON.parse(raw); } catch { return json({ error: "Invalid event" }, 400); }
  if (typeof event?.landing !== "string" || event.landing.length > 160 || !sitePage.test(event.landing)
      || typeof event.id !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(event.id)) {
    return json({ error: "Invalid event" }, 400);
  }
  if (missing("SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY").length) return json({ error: "Tracking storage is unavailable." }, 503);

  const encoded = Buffer.from(event.landing).toString("base64url");
  const prefix = event.verification === true ? "verify" : "click";
  const name = `${prefix}-${singaporeDay()}.${encoded}.${event.id}.json`;
  const upload = () => supa(`${storage}/object/${bucket}/${name}`, { method: "POST", body: "{}" });
  let result = await upload();
  if (code(result) === "404") {
    const create = await supa(`${storage}/bucket`, {
      method: "POST",
      body: JSON.stringify({ id: bucket, name: bucket, public: false, file_size_limit: 512, allowed_mime_types: ["application/json"] }),
    });
    if (create.ok || code(create) === "409") result = await upload();
  }
  if (!result.ok && code(result) !== "409") {
    console.error("Floor-plan event storage error", result.status, code(result));
    return json({ error: "Could not record the event." }, 503);
  }
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}

export async function floorPlanReport(req) {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  if (missing("SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY").length) {
    return json({ error: "Tracking storage is unavailable." }, 503);
  }
  const user = await whoIs(req);
  if (user.error) return json({ error: user.error }, user.status);
  if (user.role !== "owner") return json({ error: "Only the owner can view click tracking." }, 403);

  const from = singaporeDay(29);
  const to = singaporeDay();
  const counts = new Map();
  const limit = 500;
  let offset = 0;
  while (true) {
    const result = await supa(`${storage}/object/list/${bucket}`, {
      method: "POST",
      body: JSON.stringify({ prefix: "", search: "click-", limit, offset, sortBy: { column: "name", order: "desc" } }),
    });
    if (code(result) === "404") break;
    if (!result.ok || !Array.isArray(result.data)) return json({ error: "Could not read click tracking." }, 503);
    for (const file of result.data) {
      const match = eventName.exec(file.name);
      if (!match || match[1] < from || match[1] > to) continue;
      const path = Buffer.from(match[2], "base64url").toString("utf8");
      counts.set(path, (counts.get(path) || 0) + 1);
    }
    const last = eventName.exec(result.data.at(-1)?.name || "");
    if (result.data.length < limit || (last && last[1] < from)) break;
    offset += limit;
  }
  const rows = [...counts].map(([path, clicks]) => ({ path, clicks })).sort((a, b) => b.clicks - a.clicks || a.path.localeCompare(b.path));
  return json({ from, to, rows });
}
