// Exercises api/portal/users.mjs against a pretend Supabase + Resend (no network).
const root = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");   // node supabase/tests/portal-users-api.test.mjs
process.env.SUPABASE_URL = "https://fake.supabase.test"; process.env.SUPABASE_ANON_KEY = "anon"; process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
const P1 = "11111111-1111-1111-1111-111111111111", P2 = "22222222-2222-2222-2222-222222222222";
const people = { admin: { id: "a1", email: "boss@test.local" }, alicia: { id: "d1", email: "alicia@test.local" }, other: { id: "d2", email: "other@test.local" }, tan: { id: "c1", email: "tan@test.local" } };
const roles = { d1: "designer", d2: "designer" };
let authUsers, calls, resendOk;
const reset = () => { calls = []; resendOk = true; authUsers = [{ id: "c1", email: "tan@test.local", email_confirmed_at: "2026-12-01", last_sign_in_at: "2026-12-10T00:00:00Z" }, { id: "c9", email: "old-invite@test.local", email_confirmed_at: null, last_sign_in_at: null }]; };
const res = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
globalThis.fetch = async (url, opts = {}) => {
  const u = new URL(url), path = u.pathname, q = u.search, method = opts.method || "GET", body = opts.body ? JSON.parse(opts.body) : null;
  calls.push(`${method} ${u.host === "api.resend.com" ? "RESEND" : ""}${path}`);
  if (u.host === "api.resend.com") { calls.push("  to=" + body.to[0] + " from=" + body.from + " subject=" + body.subject + " html=" + (body.html.includes("Welcome to My Renovation") && body.html.includes("Tampines &amp; Co")) ); return resendOk ? res({ id: "x" }) : res({ message: "domain not verified" }, 403); }
  if (path === "/auth/v1/user") { const who = people[(opts.headers.Authorization || "").replace("Bearer ", "")]; return who ? res(who) : res({}, 401); }
  if (path === "/rest/v1/portal_users") { const d = decodeURIComponent(q), byEmail = d.match(/email=ilike\.([^&]+)/);
    if (byEmail) return res(Object.values(people).filter(x => roles[x.id] && x.email === byEmail[1]).map(x => ({ email: x.email, role: roles[x.id] })));
    const id = d.match(/user_id=eq\.([a-z0-9]+)/)[1]; return res(roles[id] ? [{ role: roles[id] }] : []); }
  if (path === "/rest/v1/cms_users") return res(decodeURIComponent(q).includes("boss@test.local") ? [{ email: "boss@test.local", role: "owner" }] : []);
  if (path === "/rest/v1/projects") {
    const all = [{ id: P1, name: "Tampines & Co", designer_name: "Alicia", designer_id: "d1", staff_ids: [], client_email: "tan@test.local" }, { id: P2, name: "Bishan", designer_name: "Other", designer_id: "d2", staff_ids: [], client_email: "Lim@Test.local" }];
    const d = decodeURIComponent(q); let rows = all;
    const id = d.match(/[?&]id=eq\.([0-9a-f-]+)/); if (id) rows = rows.filter(r => r.id === id[1]);
    const des = d.match(/designer_id=eq\.([a-z0-9]+)/) || d.match(/designer_id\.eq\.([a-z0-9]+)/); if (des) rows = rows.filter(r => r.designer_id === des[1]);
    return res(rows);
  }
  if (path === "/rest/v1/portal_homeowners") return method === "POST" ? res(null, 201) : res([{ project_id: P1, email: "mrs.tan@test.local" }, { project_id: P1, email: "other@test.local" }, { project_id: P1, email: "boss@test.local" }, { project_id: P2, email: "old-invite@test.local" }]);
  if (path === "/auth/v1/admin/users" && method === "POST") { if (authUsers.some(x => x.email === body.email)) return res({ error_code: "email_exists" }, 422); authUsers.push({ password: body.password, id: "n" + authUsers.length, email: body.email, email_confirmed_at: body.email_confirm ? "now" : null, last_sign_in_at: null }); return res({ id: "new" }); }
  if (path === "/auth/v1/admin/users" && method === "GET") return res({ users: authUsers });
  if (path.startsWith("/auth/v1/admin/users/") && method === "PUT") { const usr = authUsers.find(x => x.id === path.split("/").pop()); if (body.email_confirm) usr.email_confirmed_at = "now"; if (body.password) usr.password = body.password; return res(usr); }
  if (path === "/auth/v1/otp") return res({});
  return res({ error: "unexpected " + path }, 500);
};
const { handler } = await import(root + "/api/portal/users.mjs");
const call = async (who, body) => { const r = await handler(new Request("https://x.test/api/portal/users", { method: "POST", headers: who ? { Authorization: "Bearer " + who } : {}, body: JSON.stringify(body) })); return { status: r.status, ...(await r.json()) }; };
let pass = 0, fail = 0;
const check = (label, ok, detail) => { ok ? pass++ : fail++; console.log((ok ? "PASS  " : "FAIL  ") + label + (ok ? "" : "  => " + JSON.stringify(detail))); };

reset(); let r = await call(null, { action: "homeowner_access" }); check("no sign-in is refused", r.status === 401, r);
reset(); r = await call("tan", { action: "invite_homeowner", project_id: P1, email: "friend@test.local" }); check("a homeowner cannot invite anyone", r.status === 403 && !calls.some(c => c.includes("portal_homeowners")), { r, calls });
reset(); r = await call("tan", { action: "homeowner_access" }); check("a homeowner cannot list logins", r.status === 403, r);
reset(); r = await call("tan", { action: "list" }); check("a homeowner cannot list staff", r.status === 403, r);
reset(); r = await call("other", { action: "invite_homeowner", project_id: P1, email: "friend@test.local" }); check("a designer cannot invite onto someone else's project", r.status === 403 && !calls.some(c => c.includes("portal_homeowners")), { r, calls });
reset(); r = await call("alicia", { action: "create", email: "x@test.local", password: "longpassword1", role: "admin" }); check("a designer cannot create staff accounts", r.status === 403, r);
reset(); r = await call("alicia", { action: "invite_homeowner", project_id: P1, email: "not-an-email" }); check("a bad email is refused", r.status === 400, r);

reset(); r = await call("alicia", { action: "invite_homeowner", project_id: P1, email: "New.Owner@Test.local" });
check("assigned designer invites: account is made confirmed, sign-in code emailed (no Resend key)", r.status === 200 && r.ok && authUsers.some(x => x.email === "new.owner@test.local" && x.email_confirmed_at) && calls.includes("POST /auth/v1/otp") && !calls.some(c => c.includes("RESEND")) && !calls.includes("POST /auth/v1/invite"), { r, calls });

process.env.RESEND_API_KEY = "re_test"; process.env.PORTAL_EMAIL_FROM = "M2D <portal@test.local>";
reset(); r = await call("admin", { action: "invite_homeowner", project_id: P1, email: "new.owner@test.local" });
check("admin invites with Resend set: welcome email goes out with the project name escaped", r.status === 200 && /Welcome email sent/.test(r.message) && calls.includes("POST RESEND/emails") && calls.some(c => c.includes("to=new.owner@test.local") && c.includes("html=true")) && !calls.includes("POST /auth/v1/otp"), { r, calls });
reset(); r = await call("admin", { action: "invite_homeowner", project_id: P2, email: "old-invite@test.local" });
check("an old unconfirmed invite is confirmed so codes work", r.status === 200 && authUsers.find(x => x.email === "old-invite@test.local").email_confirmed_at === "now" && calls.some(c => c.startsWith("PUT /auth/v1/admin/users/c9")), { r, calls });
reset(); resendOk = false; r = await call("admin", { action: "invite_homeowner", project_id: P1, email: "tan@test.local" });
check("if the email provider refuses, access is still granted and staff are told", r.status === 200 && r.warning === true && /could not be sent/.test(r.message), r);

reset(); r = await call("admin", { action: "homeowner_access" });
check("admin sees login status for every project", r.status === 200 && r.access[P1].find(a => a.email === "tan@test.local").state === "active" && r.access[P1].find(a => a.email === "mrs.tan@test.local").state === "none" && r.access[P2].find(a => a.email === "lim@test.local").state === "none" && r.access[P2].find(a => a.email === "old-invite@test.local").state === "invited", r);
reset(); r = await call("alicia", { action: "homeowner_access" });
check("a designer only gets login status for her own projects", r.status === 200 && Object.keys(r.access).join() === P1, r);

// ---- homeowner passwords ----
const pwCalls = () => calls.filter(c => /^(PUT|POST) \/auth\/v1\/admin\/users/.test(c));
reset(); r = await call("tan", { action: "homeowner_password", project_id: P1, email: "tan@test.local", password: "sunny-days-88" });
check("a homeowner cannot set a password through the helper", r.status === 403 && !pwCalls().length, { r, calls });
reset(); r = await call("other", { action: "homeowner_password", project_id: P1, email: "tan@test.local", password: "sunny-days-88" });
check("a designer cannot set a password on someone else's project", r.status === 403 && !pwCalls().length, { r, calls });
reset(); r = await call("alicia", { action: "homeowner_password", project_id: P1, email: "tan@test.local", password: "short" });
check("a short homeowner password is refused", r.status === 400 && !pwCalls().length, r);
reset(); r = await call("alicia", { action: "homeowner_password", project_id: P1, email: "stranger@test.local", password: "sunny-days-88" });
check("an email that is not on the project is refused", r.status === 400 && !pwCalls().length, r);
reset(); r = await call("alicia", { action: "homeowner_password", project_id: P1, email: "other@test.local", password: "sunny-days-88" });
check("a designer's sign-in cannot be taken over by listing it as a homeowner", r.status === 403 && !pwCalls().length, { r, calls });
reset(); r = await call("admin", { action: "homeowner_password", project_id: P1, email: "boss@test.local", password: "sunny-days-88" });
check("the website owner's sign-in cannot be changed this way either", r.status === 403 && !pwCalls().length, { r, calls });
reset(); r = await call("alicia", { action: "homeowner_password", project_id: P1, email: "Tan@Test.local", password: "sunny-days-88" });
check("the project's designer sets an existing homeowner's password", r.status === 200 && r.ok && authUsers.find(x => x.email === "tan@test.local").password === "sunny-days-88" && calls.some(c => c.startsWith("PUT /auth/v1/admin/users/c1")), { r, calls });
reset(); r = await call("admin", { action: "homeowner_password", project_id: P1, email: "mrs.tan@test.local", password: "sunny-days-88" });
check("a homeowner with no sign-in yet gets one, already confirmed, with that password", r.status === 200 && authUsers.some(x => x.email === "mrs.tan@test.local" && x.password === "sunny-days-88" && x.email_confirmed_at), { r, calls });
reset(); r = await call("admin", { action: "homeowner_password", project_id: P2, email: "old-invite@test.local", password: "sunny-days-88" });
check("setting a password also confirms an old unconfirmed invite", r.status === 200 && authUsers.find(x => x.email === "old-invite@test.local").email_confirmed_at === "now", { r, calls });
console.log(`\n${pass} passed, ${fail} failed`);
