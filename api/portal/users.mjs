// Vercel: POST /api/portal/users — portal accounts. Staff accounts are for the admin only;
// invite_homeowner is for the admin and the project's designer; homeowner_access is for any staff member.
// actions: list | create {email, password, name, role} | update {user_id, role, name} | password {user_id, password} | remove {user_id}
//          invite_homeowner {project_id, email} | homeowner_password {project_id, email, password} | homeowner_access
// Homeowners sign in at /my with their email and a password the team sets for them (homeowner_password),
// or with a one-time code sent to their email.
// Optional settings for the welcome email: RESEND_API_KEY, PORTAL_EMAIL_FROM (e.g. "M2D <portal@your-verified-domain>"),
// PORTAL_EMAIL_REPLY_TO, PORTAL_INVITE_REDIRECT_URL.
import { env, json, missing, supa } from "../../netlify/lib/cms.mjs";
import { welcomeEmail } from "../../netlify/lib/portal-email.mjs";

const ROLES = ["admin", "designer", "supervisor"];
const okPassword = p => typeof p === "string" && p.length >= 10;
const okHomeownerPassword = p => typeof p === "string" && p.length >= 8 && p.length <= 72;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
// The admin, or the designer the project is tagged to
async function runsProject(me, id) {
  if (me.role === "admin") return true;
  if (me.role !== "designer") return false;
  const mine = await supa(`/rest/v1/projects?select=id&id=eq.${id}&designer_id=eq.${me.userId}`);
  return Array.isArray(mine.data) && mine.data.length > 0;
}

// Every sign-in on the project, 1000 at a time (the admin API cannot look one up by email)
async function authUsers() {
  const all = [];
  for (let page = 1; page <= 10; page++) {
    const r = await supa(`/auth/v1/admin/users?page=${page}&per_page=1000`);
    const users = (r.data && r.data.users) || [];
    all.push(...users);
    if (users.length < 1000) break;
  }
  return all;
}
const findAuthUser = async email => (await authUsers()).find(u => String(u.email || "").toLowerCase() === email);

async function whoIs(req) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return { error: "Please sign in.", status: 401 };
  const r = await fetch(env("SUPABASE_URL").replace(/\/$/, "") + "/auth/v1/user", { headers: { apikey: env("SUPABASE_ANON_KEY"), Authorization: `Bearer ${token}` } });
  if (!r.ok) return { error: "Your session has expired. Please sign in again.", status: 401 };
  const user = await r.json();
  const email = String(user.email || "").toLowerCase();
  if (!user.id || !email) return { error: "An email account is required.", status: 401 };
  const row = await supa(`/rest/v1/portal_users?select=role&user_id=eq.${user.id}`);
  let role = Array.isArray(row.data) && row.data[0] && row.data[0].role;
  if (!role) { const c = await supa(`/rest/v1/cms_users?select=email,role&email=ilike.${encodeURIComponent(email)}`); if (Array.isArray(c.data) && c.data.some(row => row.email.toLowerCase() === email && row.role === "owner")) role = "admin"; }
  return { email, role: role || "client", userId: user.id };
}

export async function handler(req) {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  if (missing("SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY").length) return json({ error: "Portal accounts are not set up yet: the Supabase keys are missing in the hosting settings." }, 500);
  const me = await whoIs(req);
  if (me.error) return json({ error: me.error }, me.status);

  let b = {}; try { b = await req.json(); } catch {}
  const role = ROLES.includes(b.role) ? b.role : "designer";

  if (b.action === "invite_homeowner") {
    const email = String(b.email || "").trim().toLowerCase();
    const id = String(b.project_id || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) {
      return json({ error: "A valid project and email are required." }, 400);
    }
    if (me.role !== "admin") {
      const mine = await supa(`/rest/v1/projects?select=id&id=eq.${id}&designer_id=eq.${me.userId}`);
      if (me.role !== "designer" || !Array.isArray(mine.data) || !mine.data.length) {
        return json({ error: "Only the admin or the project's designer can invite its homeowner." }, 403);
      }
    }
    const access = await supa("/rest/v1/portal_homeowners?on_conflict=project_id,email", {
      method: "POST", headers: { Prefer: "resolution=ignore-duplicates" },
      body: JSON.stringify({ project_id: id, email })
    });
    if (!access.ok) return json({ error: "Could not grant project access." }, 400);

    // The account is made already confirmed. Supabase treats an invited-but-unconfirmed email as a new
    // sign-up when it asks for a code, which fails once public sign-ups are turned off, so an invitation
    // link that expired would lock the homeowner out. A confirmed account can always get a sign-in code.
    const made = await supa("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, email_confirm: true }) });
    if (!made.ok) {
      const existing = await findAuthUser(email);
      if (!existing) return json({ error: "Project access was granted, but the sign-in could not be created. Please try again." }, 502);
      if (!existing.email_confirmed_at) await supa(`/auth/v1/admin/users/${existing.id}`, { method: "PUT", body: JSON.stringify({ email_confirm: true }) });
    }

    const url = env("PORTAL_INVITE_REDIRECT_URL") || "https://www.m2decor.com/my/";
    const fallback = `Access granted, but the email could not be sent. The homeowner can still sign in at ${url.replace(/^https?:\/\//, "")} with this email.`;
    // With a Resend key: the M2D welcome email (no code in it, so it never expires).
    if (env("RESEND_API_KEY") && env("PORTAL_EMAIL_FROM")) {
      const project = await supa(`/rest/v1/projects?select=name,designer_name&id=eq.${id}`);
      const row = (Array.isArray(project.data) && project.data[0]) || {};
      const mail = welcomeEmail({ projectName: row.name, designerName: row.designer_name, url });
      const sent = await fetch("https://api.resend.com/emails", { method: "POST",
        headers: { Authorization: "Bearer " + env("RESEND_API_KEY"), "Content-Type": "application/json" },
        body: JSON.stringify({ from: env("PORTAL_EMAIL_FROM"), to: [email], subject: mail.subject, html: mail.html, text: mail.text, ...(env("PORTAL_EMAIL_REPLY_TO") ? { reply_to: env("PORTAL_EMAIL_REPLY_TO") } : {}) }) });
      return sent.ok ? json({ ok: true, message: "Access granted. Welcome email sent." }) : json({ ok: true, warning: true, message: fallback });
    }
    // Without one: Supabase emails a sign-in code (its "Magic link or OTP" template).
    const code = await supa("/auth/v1/otp?redirect_to=" + encodeURIComponent(url), { method: "POST", body: JSON.stringify({ email, create_user: false }) });
    return code.ok ? json({ ok: true, message: "Access granted. A sign-in code was emailed." }) : json({ ok: true, warning: true, message: fallback });
  }

  // Set (or change) the password a homeowner signs in with at /my. For the admin and the project's designer.
  // Two guards: the email must be a homeowner of that project, and it must not be an M2D team account,
  // so nobody can take over a staff sign-in by listing its email as a homeowner.
  if (b.action === "homeowner_password") {
    const email = String(b.email || "").trim().toLowerCase();
    const id = String(b.project_id || "");
    if (!EMAIL.test(email) || !UUID.test(id)) return json({ error: "A valid project and email are required." }, 400);
    if (!okHomeownerPassword(b.password)) return json({ error: "The password needs at least 8 characters." }, 400);
    if (!await runsProject(me, id)) return json({ error: "Only the admin or the project's designer can set a homeowner's password." }, 403);
    const project = await supa(`/rest/v1/projects?select=client_email&id=eq.${id}`);
    const extra = await supa(`/rest/v1/portal_homeowners?select=project_id,email&project_id=eq.${id}`);
    const owners = new Set([...(Array.isArray(project.data) ? project.data.map(p => p.client_email) : []),
      ...(Array.isArray(extra.data) ? extra.data.filter(h => h.project_id === id).map(h => h.email) : [])].map(e => String(e || "").trim().toLowerCase()).filter(Boolean));
    if (!owners.has(email)) return json({ error: "That email is not a homeowner on this project." }, 400);
    const q = encodeURIComponent(email);
    const team = await supa(`/rest/v1/portal_users?select=email,role&email=ilike.${q}`);
    const cms = await supa(`/rest/v1/cms_users?select=email,role&email=ilike.${q}`);
    const same = row => String(row.email || "").toLowerCase() === email;
    if (!team.ok || !cms.ok) return json({ error: "Could not check the account. Please try again." }, 502);
    if ((team.data || []).some(row => same(row) && row.role !== "client") || (cms.data || []).some(same)) {
      return json({ error: "This email is an M2D team account. Change its password under Team instead." }, 403);
    }
    const existing = await findAuthUser(email);
    const saved = existing
      ? await supa(`/auth/v1/admin/users/${existing.id}`, { method: "PUT", body: JSON.stringify({ password: b.password, email_confirm: true }) })
      : await supa("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password: b.password, email_confirm: true }) });
    if (!saved.ok) return json({ error: saved.data?.msg || saved.data?.message || "Could not set the password." }, 400);
    if (!existing) await supa("/rest/v1/portal_homeowners?on_conflict=project_id,email", { method: "POST", headers: { Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ project_id: id, email }) });
    return json({ ok: true, message: "Password set. Tell the homeowner: sign in at m2decor.com/my with this email and password." });
  }

  // Which homeowner emails can sign in, per project: "active" (has signed in), "invited" (account made, never used) or "none".
  // The admin gets every project; designers and supervisors get the projects they are on.
  if (b.action === "homeowner_access") {
    if (!ROLES.includes(me.role)) return json({ error: "Staff only." }, 403);
    const scope = me.role === "admin" ? "" : `&or=(designer_id.eq.${me.userId},staff_ids.cs.{${me.userId}})`;
    const projects = await supa("/rest/v1/projects?select=id,client_email" + scope);
    if (!projects.ok) return json({ error: "Could not read the projects." }, 400);
    const ids = new Set(projects.data.map(p => p.id));
    const extra = await supa("/rest/v1/portal_homeowners?select=project_id,email");
    const accounts = new Map();
    for (const u of await authUsers()) if (u.email) accounts.set(String(u.email).toLowerCase(), u.last_sign_in_at || "");
    const access = {};
    const add = (pid, email) => {
      email = String(email || "").trim().toLowerCase();
      if (!email || !ids.has(pid)) return;
      const list = access[pid] = access[pid] || [];
      if (list.some(a => a.email === email)) return;
      const last = accounts.get(email);
      list.push({ email, state: last ? "active" : last === "" ? "invited" : "none", last: last || "" });
    };
    for (const p of projects.data) add(p.id, p.client_email);
    for (const h of (Array.isArray(extra.data) ? extra.data : [])) add(h.project_id, h.email);
    return json({ access });
  }

  if (me.role !== "admin") return json({ error: "Only the admin can manage accounts." }, 403);

  if (b.action === "list") {
    const rows = await supa("/rest/v1/portal_users?select=user_id,email,name,role,created_at&role=neq.client&order=created_at");
    return json({ users: rows.data || [] });
  }
  if (b.action === "create") {
    const email = String(b.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please enter a valid email." }, 400);
    if (!okPassword(b.password)) return json({ error: "The password needs at least 10 characters." }, 400);
    const existing = ((await supa("/auth/v1/admin/users?per_page=1000")).data?.users || []).find(u => String(u.email || "").toLowerCase() === email);
    let id = existing && existing.id;
    if (!id) {
      const r = await supa("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password: b.password, email_confirm: true, user_metadata: { name: b.name || "" } }) });
      if (!r.ok) return json({ error: r.data?.msg || r.data?.message || "Could not create the sign-in." }, 400);
      id = r.data.id;
    }
    const up = await supa("/rest/v1/portal_users", { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ user_id: id, email, name: b.name || "", role }) });
    if (!up.ok) return json({ error: "The sign-in was made but the role could not be saved." }, 400);
    return json({ ok: true, message: existing ? "Added to the team (this email already had a sign-in)." : "Account created." });
  }
  if (b.action === "update") {
    if (!b.user_id) return json({ error: "Missing account." }, 400);
    if (b.user_id === me.userId && role !== "admin") return json({ error: "You cannot remove your own admin role." }, 400);
    const r = await supa(`/rest/v1/portal_users?user_id=eq.${encodeURIComponent(b.user_id)}`, { method: "PATCH", body: JSON.stringify({ role, ...(b.name !== undefined ? { name: b.name } : {}) }) });
    return r.ok ? json({ ok: true }) : json({ error: "Could not update." }, 400);
  }
  if (b.action === "password") {
    if (!okPassword(b.password)) return json({ error: "The password needs at least 10 characters." }, 400);
    const r = await supa(`/auth/v1/admin/users/${encodeURIComponent(b.user_id)}`, { method: "PUT", body: JSON.stringify({ password: b.password }) });
    return r.ok ? json({ ok: true, message: "Password changed." }) : json({ error: "Could not change the password." }, 400);
  }
  if (b.action === "remove") {
    if (b.user_id === me.userId) return json({ error: "You cannot remove your own account." }, 400);
    await supa(`/rest/v1/portal_users?user_id=eq.${encodeURIComponent(b.user_id)}`, { method: "DELETE" });
    await supa(`/auth/v1/admin/users/${encodeURIComponent(b.user_id)}`, { method: "DELETE" });
    return json({ ok: true, message: "Removed." });
  }
  return json({ error: "Unknown action." }, 400);
}

export const POST = req => handler(req);
export const GET = req => handler(req);
