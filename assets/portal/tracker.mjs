// M2D renovation portal: the "All projects" tracker. One table of every project the signed-in person may see:
// who the homeowner is, which designer (ID) it is tagged to, stage progress, schedule, site checklist,
// homeowner checklists, handover and portal access. The admin sees every project; designers and supervisors
// see their own (the database rules decide, not this file). Used on the staff page (/id) and in /admin.

import { handoverState, fetchAllSignoffs } from "./handover.mjs";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DAY = 864e5;
const dnum = d => Math.round(new Date(d + "T00:00:00Z") / DAY);
const today = () => new Date().toISOString().slice(0, 10);
const shortDate = d => d ? new Date(d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" }) : "";
function ago(iso) { if (!iso) return ""; const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago"; if (s < 86400) return Math.floor(s / 3600) + " h ago";
  return new Date(iso).toLocaleDateString("en-SG", { day: "numeric", month: "short" }); }

export const rowToProject = r => ({ id: r.id, name: r.name, address: r.address || "", clientName: r.client_name || "", clientEmail: r.client_email || "", designerId: r.designer_id, designerName: r.designer_name || "",
  designerEmail: r.designer_email || "", staffIds: r.staff_ids || [], stages: r.stages || [], checklist: r.checklist || [], handover: r.handover, status: r.status, createdAt: r.created_at, updatedAt: r.updated_at });

function slipOf(s, t) { if (!s.tEnd) return null; if (s.status === "done" && s.aEnd) return dnum(s.aEnd) - dnum(s.tEnd); if ((s.status === "doing" || s.status === "delayed") && t > dnum(s.tEnd)) return t - dnum(s.tEnd); return null; }

// Everything the table shows for one project, worked out from the same data the project page uses.
export function summarize(p, { signoffs, lists, access } = {}) {
  const use = (p.stages || []).filter(s => !s.skip), done = use.filter(s => s.status === "done").length;
  const active = use.filter(s => s.status === "doing" || s.status === "delayed");
  const t = dnum(today());
  const slips = active.map(s => slipOf(s, t)).filter(v => v !== null);
  const lastDone = use.filter(s => s.status === "done" && s.aEnd && s.tEnd).sort((a, b) => a.aEnd.localeCompare(b.aEnd)).pop();
  const overdue = use.filter(s => s.status === "todo" && s.tEnd && dnum(s.tEnd) < t).map(s => t - dnum(s.tEnd));
  let slip = slips.length ? Math.max(...slips) : active.length ? 0 : lastDone ? slipOf(lastDone, t) : 0;
  if (overdue.length) slip = Math.max(slip || 0, ...overdue);
  const hs = use.find(s => s.id === "handover");
  const site = p.checklist || [];
  const mine = lists ? (lists[p.id] || []) : null;
  const h = handoverState(p.handover, signoffs && signoffs[p.id]);
  const finished = use.length > 0 && done === use.length;
  return {
    id: p.id, name: p.name || "", address: p.address || "", clientName: p.clientName || "", clientEmail: p.clientEmail || "",
    designerId: p.designerId || "", designerName: p.designerName || "", updatedAt: p.updatedAt || "",
    done, total: use.length, pct: use.length ? Math.round(done / use.length * 100) : 0,
    now: finished ? "Completed" : active.map(s => s.name).join(" · ") || (use.find(s => s.status === "todo") || {}).name || "",
    delayed: active.some(s => s.status === "delayed"), slip: slip || 0, hasDates: use.some(s => s.tStart || s.tEnd),
    target: (hs && (hs.aEnd || hs.tEnd)) || "", finished,
    siteDone: site.filter(c => c.done).length, siteTotal: site.length,
    lists: mine && { total: mine.length, review: mine.filter(l => l.status === "submitted").length, open: mine.filter(l => l.status === "draft" || l.status === "changes_requested").length, verified: mine.filter(l => l.status === "verified").length },
    handover: h, access: access ? (access[p.id] || []) : null
  };
}

// ---------- live data ----------
export async function fetchTracker(client, { access = true } = {}) {
  const [pr, signoffs, ls, st] = await Promise.all([
    client.from("projects").select("*").order("updated_at", { ascending: false }),
    fetchAllSignoffs(client),
    client.from("portal_checklist_latest").select("project_id,checklist,status"),
    client.from("portal_users").select("user_id,email,name,role").neq("role", "client").order("name")
  ]);
  if (pr.error) throw new Error(pr.error.message);
  let lists = null;
  if (!ls.error) { lists = {}; for (const r of ls.data) (lists[r.project_id] = lists[r.project_id] || []).push(r); }
  return { projects: pr.data.map(rowToProject), signoffs, lists, staff: (st.data || []).map(u => ({ id: u.user_id, email: u.email, name: u.name || u.email, role: u.role })), access: access ? await fetchAccess(client) : null };
}
// Which homeowner emails have a login, and when they last used it. Answers null when the accounts API is not reachable.
export async function fetchAccess(client) {
  try {
    const { data: { session } } = await client.auth.getSession(); if (!session) return null;
    const r = await fetch("/api/portal/users", { method: "POST", headers: { Authorization: "Bearer " + session.access_token, "Content-Type": "application/json" }, body: JSON.stringify({ action: "homeowner_access" }) });
    if (!r.ok) return null; const j = await r.json(); return j.access || null;
  } catch (e) { return null; }
}

// ---------- the table ----------
const FILTERS = [["all", "All projects"], ["active", "In progress"], ["behind", "Behind plan"], ["review", "Checklists to review"], ["signoff", "Awaiting sign-off"], ["handed", "Handed over"], ["nologin", "Homeowner not invited"]];
const SORTS = [["updated", "Recently updated"], ["behind", "Furthest behind"], ["target", "Handover date"], ["progress", "Least progress"], ["name", "Project name"]];

export function mountTracker(root, opts) {
  let { projects = [], signoffs = null, lists = null, staff = [], access = null, canAssign = false, canInvite = false, onOpen, onAssign, onInvite, onPassword, hrefFor, heading = "All projects", storeKey = "m2d-tracker-view" } = opts;
  let state = { q: "", designer: "", show: "all", sort: "updated" };
  try { Object.assign(state, JSON.parse(sessionStorage.getItem(storeKey) || "{}")); } catch (e) {}
  const remember = () => { try { sessionStorage.setItem(storeKey, JSON.stringify(state)); } catch (e) {} };
  let rows = [];
  const compute = () => { rows = projects.map(p => summarize(p, { signoffs, lists, access })); };
  const loginState = r => { if (!r.access) return null; const main = r.access.find(a => a.email === r.clientEmail.toLowerCase()) || r.access[0]; return main || { state: r.clientEmail ? "none" : "missing" }; };
  const test = (r, show, text, designer) => {
    const q = text.trim().toLowerCase();
    if (q && ![r.name, r.address, r.clientName, r.clientEmail, r.designerName].some(v => v.toLowerCase().includes(q))) return false;
    if (designer && r.designerId !== designer) return false;
    switch (show) {
      case "active": return !r.finished && r.handover.key !== "complete";
      case "behind": return r.slip > 0 || r.delayed;
      case "review": return !!(r.lists && r.lists.review);
      case "signoff": return r.handover.key === "ready" || r.handover.key === "signed";
      case "handed": return r.handover.key === "complete";
      case "nologin": { const l = loginState(r); return !!l && l.state !== "active" && l.state !== "invited"; }
      default: return true;
    }
  };
  const matches = r => test(r, state.show, state.q, state.designer);
  const sorted = list => list.sort((a, b) => state.sort === "behind" ? b.slip - a.slip : state.sort === "target" ? (a.target || "9999").localeCompare(b.target || "9999")
    : state.sort === "progress" ? a.pct - b.pct : state.sort === "name" ? a.name.localeCompare(b.name) : (b.updatedAt || "").localeCompare(a.updatedAt || ""));

  const scheduleCell = r => r.finished ? '<span class="trk-ok">Completed</span>' : !r.hasDates ? '<span class="trk-mute">No dates yet</span>'
    : r.slip > 0 ? `<span class="trk-late">${r.slip} day${r.slip === 1 ? "" : "s"} behind</span>` : r.delayed ? '<span class="trk-late">Delayed</span>' : r.slip < 0 ? `<span class="trk-ok">${-r.slip} day${r.slip === -1 ? "" : "s"} ahead</span>` : '<span class="trk-ok">On track</span>';
  const listsCell = r => !r.lists ? '<span class="trk-mute">–</span>' : !r.lists.total ? '<span class="trk-mute">None assigned</span>'
    : [r.lists.review ? `<span class="trk-warm">${r.lists.review} to review</span>` : "", r.lists.open ? `<span>${r.lists.open} with homeowner</span>` : "", r.lists.verified ? `<span class="trk-ok">${r.lists.verified} verified</span>` : ""].filter(Boolean).join("<br>");
  const handoverCell = r => { const h = r.handover, cls = h.key === "complete" || h.key === "signed" ? "trk-ok" : h.key === "ready" ? "trk-warm" : h.key === "none" ? "trk-mute" : "";
    return `<span class="${cls}">${esc(h.label)}</span>${h.key !== "none" ? `<small>${h.done}/${h.total} checked${h.openDefects ? " · " + h.openDefects + " defect" + (h.openDefects === 1 ? "" : "s") + " open" : ""}</small>` : ""}`; };
  const loginCell = r => { const l = loginState(r); if (!l) return "";
    const more = r.access && r.access.length > 1 ? `<small>+${r.access.length - 1} more homeowner${r.access.length === 2 ? "" : "s"}</small>` : "";
    const pw = canInvite && onPassword ? `<button class="trk-link" type="button" data-setpw="${esc(r.id)}">Set password</button>` : "";
    if (l.state === "active") return `<span class="trk-ok">Signed in</span><small>last ${esc(ago(l.last))}</small>${more}${pw}`;
    if (l.state === "invited") return `<span>Invited</span><small>not signed in yet</small>${more}${canInvite && onInvite ? `<button class="trk-link" type="button" data-invite="${esc(r.id)}">Send again</button>` : ""}${pw}`;
    if (l.state === "missing") return '<span class="trk-mute">No email on project</span>';
    return `<span class="trk-late">Not invited</span>${canInvite && onInvite ? `<button class="trk-link" type="button" data-invite="${esc(r.id)}">Send invite</button>` : ""}${pw}`; };
  const designerCell = r => canAssign && onAssign ? `<select data-assign="${esc(r.id)}" aria-label="Designer for ${esc(r.name)}"><option value="">Unassigned</option>${staff.filter(u => u.role !== "supervisor").map(u => `<option value="${esc(u.id)}"${u.id === r.designerId ? " selected" : ""}>${esc(u.name)}</option>`).join("")}${r.designerId && !staff.some(u => u.id === r.designerId) ? `<option value="${esc(r.designerId)}" selected>${esc(r.designerName || "Former staff")}</option>` : ""}</select>` : esc(r.designerName || "Unassigned");

  function csv(list) {
    const cols = ["Project", "Address", "Homeowner", "Homeowner email", "Designer", "Stages done", "Stages total", "Progress %", "Now", "Days behind", "Target handover", "Site checklist done", "Site checklist total", "Homeowner checklists to review", "Homeowner checklists verified", "Handover", "Handover items checked", "Defects open", "Handover signed", "Portal login", "Last updated"];
    const cell = v => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const lines = list.map(r => { const l = loginState(r); return [r.name, r.address, r.clientName, r.clientEmail, r.designerName, r.done, r.total, r.pct, r.now, r.slip > 0 ? r.slip : 0, r.target, r.siteDone, r.siteTotal, r.lists ? r.lists.review : "", r.lists ? r.lists.verified : "", r.handover.label, r.handover.done, r.handover.openDefects, r.handover.signedAt ? r.handover.signedAt.slice(0, 10) : "", l ? ({ active: "Signed in", invited: "Invited", none: "Not invited", missing: "No email" }[l.state] || "") : "", (r.updatedAt || "").slice(0, 10)].map(cell).join(","); });
    const blob = new Blob(["﻿" + cols.join(",") + "\n" + lines.join("\n") + "\n"], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "m2d-projects-" + today() + ".csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function render(keepFocus) {
    const list = sorted(rows.filter(matches));
    const count = k => rows.filter(r => test(r, k, "", state.designer)).length;
    const designers = staff.filter(u => u.role !== "supervisor" && rows.some(r => r.designerId === u.id));
    const showLogin = !!access, showLists = !!lists;
    const body = `<div class="trk-stats">${[["all", "Projects"], ["behind", "Behind plan"], ...(showLists ? [["review", "Checklists to review"]] : []), ["signoff", "Awaiting sign-off"], ["handed", "Handed over"]].map(([k, l]) => `<button type="button" class="trk-stat${state.show === k ? " on" : ""}${k === "behind" && count(k) ? " late" : ""}" data-show="${k}"><b>${count(k)}</b><span>${l}</span></button>`).join("")}</div>
      <div class="trk-tools"><label class="trk-fld">Search<input type="search" data-q value="${esc(state.q)}" placeholder="Project, homeowner, email or designer"></label>
        ${designers.length > 1 || (canAssign && designers.length) ? `<label class="trk-fld">Designer<select data-designer><option value="">Everyone</option>${designers.map(u => `<option value="${esc(u.id)}"${state.designer === u.id ? " selected" : ""}>${esc(u.name)}</option>`).join("")}</select></label>` : ""}
        <label class="trk-fld">Show<select data-showsel>${FILTERS.filter(([k]) => (k !== "review" || showLists) && (k !== "nologin" || showLogin)).map(([k, l]) => `<option value="${k}"${state.show === k ? " selected" : ""}>${l}</option>`).join("")}</select></label>
        <label class="trk-fld">Sort<select data-sort>${SORTS.map(([k, l]) => `<option value="${k}"${state.sort === k ? " selected" : ""}>${l}</option>`).join("")}</select></label>
        <button class="trk-btn" type="button" data-csv ${list.length ? "" : "disabled"}>Download CSV</button></div>
      <div class="trk-wrap" tabindex="0" role="region" aria-label="${esc(heading)}"><table class="trk"><thead><tr><th>Project</th><th>Homeowner</th><th>Designer</th><th>Progress</th><th>Schedule</th><th>Site checklist</th>${showLists ? "<th>Homeowner checklists</th>" : ""}<th>Handover</th>${showLogin ? "<th>Portal login</th>" : ""}<th>Updated</th></tr></thead>
        <tbody>${list.map(r => `<tr>
          <td data-l="Project">${hrefFor ? `<a class="trk-open" href="${esc(hrefFor(r.id))}">${esc(r.name)}</a>` : `<button class="trk-open" type="button" data-open-project="${esc(r.id)}">${esc(r.name)}</button>`}<small>${esc(r.address)}</small></td>
          <td data-l="Homeowner">${esc(r.clientName)}<small>${esc(r.clientEmail)}</small></td>
          <td data-l="Designer">${designerCell(r)}</td>
          <td data-l="Progress"><div class="trk-prog"><div class="trk-bar"><i style="width:${r.pct}%"></i></div><b>${r.pct}%</b></div><small>${esc(r.now || "")}${r.total ? " · " + r.done + "/" + r.total + " stages" : ""}</small></td>
          <td data-l="Schedule">${scheduleCell(r)}${r.target ? `<small>Handover ${esc(shortDate(r.target))}</small>` : ""}</td>
          <td data-l="Site checklist">${r.siteTotal ? `${r.siteDone}/${r.siteTotal}` : '<span class="trk-mute">–</span>'}</td>
          ${showLists ? `<td data-l="Homeowner checklists">${listsCell(r)}</td>` : ""}
          <td data-l="Handover">${handoverCell(r)}</td>
          ${showLogin ? `<td data-l="Portal login">${loginCell(r)}</td>` : ""}
          <td data-l="Updated">${esc(ago(r.updatedAt))}</td></tr>`).join("") || `<tr><td class="trk-none" colspan="10">${rows.length ? "No project matches these filters." : "No projects yet."}</td></tr>`}</tbody></table></div>
      <p class="trk-hint">${list.length} of ${rows.length} project${rows.length === 1 ? "" : "s"} shown${canAssign ? " · change the designer in the table to hand a project to another ID" : ""}.</p>`;
    const sel = keepFocus && root.querySelector("[data-q]") === document.activeElement ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null;
    root.innerHTML = body;
    if (sel) { const q = root.querySelector("[data-q]"); q.focus(); try { q.setSelectionRange(sel[0], sel[1]); } catch (e) {} }
  }

  root.oninput = e => { if ("q" in e.target.dataset) { state.q = e.target.value; remember(); render(true); } };
  root.onchange = async e => {
    const t = e.target;
    if ("designer" in t.dataset) { state.designer = t.value; remember(); return render(); }
    if ("showsel" in t.dataset) { state.show = t.value; remember(); return render(); }
    if ("sort" in t.dataset) { state.sort = t.value; remember(); return render(); }
    if (t.dataset.assign && onAssign) {
      const u = staff.find(x => x.id === t.value) || null; t.disabled = true;
      try { const p = await onAssign(t.dataset.assign, u); const i = projects.findIndex(x => x.id === t.dataset.assign); if (p && i >= 0) projects[i] = p; compute(); } catch (er) { window.alert(er.message); }
      render();
    }
  };
  root.onclick = async e => {
    const t = e.target;
    const show = t.closest("[data-show]"); if (show) { state.show = state.show === show.dataset.show ? "all" : show.dataset.show; remember(); return render(); }
    if (t.closest("[data-csv]")) return csv(sorted(rows.filter(matches)));
    const inv = t.closest("[data-invite]");
    if (inv && onInvite) { inv.disabled = true; inv.textContent = "Sending…";
      const row = rows.find(r => r.id === inv.dataset.invite);
      try { const got = await onInvite(inv.dataset.invite, row ? row.clientEmail : ""); if (got) { access = got; compute(); } } catch (er) { window.alert(er.message); }
      return render(); }
    const spw = t.closest("[data-setpw]");
    if (spw && onPassword) {
      const row = rows.find(r => r.id === spw.dataset.setpw), email = row ? row.clientEmail : "";
      const pass = window.prompt(`Password for ${email} (at least 8 characters).\nYou tell the homeowner this password yourself; it is not emailed.`);
      if (!pass) return;
      spw.disabled = true; spw.textContent = "Saving…";
      try { const got = await onPassword(spw.dataset.setpw, email, pass); if (got && got.access) { access = got.access; compute(); } if (got && got.message) window.alert(got.message); } catch (er) { window.alert(er.message); }
      return render(); }
    const open = t.closest("[data-open-project]"); if (open && onOpen) { e.stopPropagation(); onOpen(open.dataset.openProject); }
  };
  root.update = next => { for (const k of ["projects", "signoffs", "lists", "staff", "access"]) if (next[k] !== undefined) ({ projects, signoffs, lists, staff, access } = { projects, signoffs, lists, staff, access, [k]: next[k] }); compute(); render(true); };
  compute(); render();
  return root;
}
