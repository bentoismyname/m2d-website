import { env, json, missing, supa } from "../../netlify/lib/cms.mjs";

const setting = "_portal_cl02_publication";
const path = "/rest/v1/cms_settings";

export async function handler(req) {
  if (!["GET", "POST"].includes(req.method)) return json({ error: "Method not allowed." }, 405);
  const url = env("SUPABASE_URL").replace(/\/$/, "");
  const portalUrl = env("M2D_PORTAL_SUPABASE_URL").replace(/\/$/, "");
  if (missing("SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY").length ||
      (portalUrl && portalUrl !== url) || (env("VERCEL_ENV") === "preview" && !portalUrl)) {
    return json({ error: "Checklist publication needs matching portal and server Supabase settings." }, 503);
  }

  try {
    if (req.method === "GET") {
      const record = await supa(path + "?key=eq." + setting + "&select=value");
      if (!record.ok || !Array.isArray(record.data)) throw new Error("read");
      return json({ published: record.data[0]?.value?.published !== false });
    }

    const token = req.headers.get("authorization");
    if (!token?.startsWith("Bearer ")) return json({ error: "Sign in as an administrator." }, 401);
    const permission = await supa("/rest/v1/rpc/portal_is_admin", {
      method: "POST",
      headers: { apikey: env("SUPABASE_ANON_KEY"), Authorization: token },
      body: "{}"
    });
    if (permission.status === 401) return json({ error: "Your session expired. Sign in again." }, 401);
    if (!permission.ok || permission.data !== true) {
      return json({ error: "Only a portal administrator can change publication." }, 403);
    }

    const body = await req.json().catch(() => null);
    if (typeof body?.published !== "boolean") return json({ error: "Choose Published or Unpublished." }, 400);
    const write = await supa(path + "?on_conflict=key", {
      method: "POST", headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ key: setting, value: { published: body.published } })
    });
    if (!write.ok) throw new Error("write");
    return json({ published: body.published });
  } catch {
    return json({ error: "CL-02 publication could not be saved or checked. Try again." }, 502);
  }
}

export const GET = handler;
export const POST = handler;
