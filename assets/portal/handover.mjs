// M2D renovation portal: handover form (walkthrough checklist, defects, sign-off).
// The checklist and the sign-off wording come from Benjamin's Handover Desk. Staff fill the form at /id;
// the homeowner reads it at /my and signs on screen. Sign-offs are written through the database function
// portal_sign_handover (supabase/portal-handover.sql), so a signed record cannot be edited afterwards.
// Without a Supabase client (the ?demo pages) everything is kept in this browser.

export const HANDOVER_CHECKLIST = [
  { id: "living", title: "Entrance & living areas", items: ["Main door, gate and digital lock work smoothly; codes set", "Flooring even, with no chips, gaps or hollow spots", "Walls and ceiling evenly finished; no cracks or stains", "Switches, power points and lights work as per plan", "Windows and doors open, close and seal properly", "Air-con units working; trunking neat", "Shoe cabinet, TV console and feature walls aligned and smooth"] },
  { id: "kitchen", title: "Kitchen", items: ["Countertop free of chips, scratches and stains; joints neat", "Cabinets and drawers aligned; soft-close working", "Sink and taps working; no leaks, under-sink area dry", "Hob, hood and oven installed and working", "Backsplash clean and sealed at edges", "Power points, lights and switches working"] },
  { id: "bedrooms", title: "Bedrooms", items: ["Wardrobe doors, drawers and hanging rods working", "Wardrobe and cabinet lights working", "Flooring, walls and ceiling in good condition", "Switches, power points and lights work as per plan", "Windows operate smoothly; air-con working"] },
  { id: "yard", title: "Service yard & laundry", items: ["Washer and dryer points and taps in place", "Sink and tap working; no leaks", "Floor drains to the floor trap; no ponding", "Power points and lights working", "Storage and tall cabinets aligned"] },
  { id: "bath", title: "Bathrooms", items: ["Vanity top and cabinet in good condition", "Taps and shower working; good pressure and hot water", "Toilet flushes and refills properly", "Floor falls to the floor trap; no ponding", "Floor traps clear; no chokes", "Silicone joints neat and complete", "Exhaust fan and lights working"] },
  { id: "util", title: "Utilities & safety", items: ["Distribution board labelled; owner knows how to reset it", "Water heater working; switch location shown", "Main water valve located", "Gas valve located (if any)", "Smoke detector working (if installed)", "Data points and router location shown"] },
  { id: "keys", title: "Keys & documents", items: ["Keys, remotes and access cards handed over", "Digital lock codes handed over", "Appliance manuals and warranty cards received", "Final drawings received", "Debris removed and home cleaned"] }
];
export const HANDOVER_TOTAL = HANDOVER_CHECKLIST.reduce((n, g) => n + g.items.length, 0);

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
export const handoverKey = (group, index) => group.id + "_" + slug(group.items[index]);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const longDate = d => d ? new Date(d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString("en-SG", { day: "numeric", month: "short", year: "numeric" }) : "";
const stamp = iso => iso ? new Date(iso).toLocaleString("en-SG", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "";

export function cleanHandover(h) {
  const f = h && typeof h === "object" && !Array.isArray(h) ? h : {};
  return {
    date: typeof f.date === "string" ? f.date.slice(0, 10) : "",
    ready: f.ready === true,
    checks: f.checks && typeof f.checks === "object" && !Array.isArray(f.checks) ? { ...f.checks } : {},
    defects: Array.isArray(f.defects) ? f.defects.filter(d => d && typeof d === "object").map(d => ({ id: String(d.id || uid()), text: String(d.text || "").slice(0, 500), by: String(d.by || "").slice(0, 120), done: d.done === true })) : []
  };
}

// One line that says where a handover stands; the tracker table and the form header both use it.
export function handoverState(handover, signoffs) {
  const h = cleanHandover(handover), s = signoffs || {};
  const done = HANDOVER_CHECKLIST.reduce((n, g) => n + g.items.filter((_, i) => h.checks[handoverKey(g, i)]).length, 0);
  const listed = h.defects.filter(d => d.text.trim());
  const openDefects = listed.filter(d => !d.done).length;
  let key = "none", label = "Not started";
  if (s.homeowner && s.m2d) { key = "complete"; label = "Handed over"; }
  else if (s.homeowner) { key = "signed"; label = "Signed by homeowner"; }
  else if (h.ready) { key = "ready"; label = "Awaiting homeowner sign-off"; }
  else if (done || listed.length || s.m2d) { key = "progress"; label = "Walkthrough in progress"; }
  return { key, label, done, total: HANDOVER_TOTAL, defects: listed.length, openDefects, date: h.date, signedAt: (s.homeowner && s.homeowner.signed_at) || "" };
}

// ---------- sign-off storage ----------
const DEMO_KEY = "m2d-portal-demo-handover-v1";
const demoRead = () => { try { return JSON.parse(localStorage.getItem(DEMO_KEY) || "{}") || {}; } catch (e) { return {}; } };
const demoWrite = all => { try { localStorage.setItem(DEMO_KEY, JSON.stringify(all)); } catch (e) {} };
const byParty = rows => Object.fromEntries((rows || []).map(r => [r.party, r]));

export async function fetchSignoffs(client, projectId) {
  if (!client) return demoRead()[projectId] || {};
  const { data, error } = await client.from("portal_handover_signoffs").select("party,name,signature,method,witness,signed_email,signed_at").eq("project_id", projectId);
  if (error) throw new Error(notInstalled(error) ? "The handover form is not switched on yet. Run supabase/portal-handover.sql in Supabase, then reload." : error.message);
  return byParty(data);
}
// For the tracker table: every sign-off the signed-in person may see, without the signature images.
export async function fetchAllSignoffs(client) {
  if (!client) return demoRead();
  const { data, error } = await client.from("portal_handover_signoffs").select("project_id,party,name,method,signed_at");
  if (error) { if (notInstalled(error)) return null; throw new Error(error.message); }
  const out = {};
  for (const r of data) (out[r.project_id] = out[r.project_id] || {})[r.party] = r;
  return out;
}
const notInstalled = error => ["42P01", "PGRST205", "PGRST202", "42883"].includes(error && error.code) || /portal_handover_signoffs|portal_sign_handover|schema cache/i.test((error && error.message) || "");

async function sign(client, { project, party, name, signature, inPerson, me, staff }) {
  if (client) {
    const { data, error } = await client.rpc("portal_sign_handover", { project: project.id, signing_party: party, signer_name: name, signature_png: signature, in_person: !!inPerson });
    if (error) throw new Error(notInstalled(error) ? "The handover form is not switched on yet. Run supabase/portal-handover.sql in Supabase." : error.message);
    return data;
  }
  const all = demoRead(), mine = all[project.id] = all[project.id] || {};
  if (mine[party]) throw new Error("This handover has already been signed");
  mine[party] = { party, name, signature, method: party === "homeowner" && staff ? "in_person" : "online", witness: party === "homeowner" && staff ? (me && me.name) || "" : "", signed_email: (me && me.email) || "", signed_at: new Date().toISOString() };
  demoWrite(all);
  return mine[party];
}
async function reopen(client, projectId) {
  if (client) { const { error } = await client.rpc("portal_reopen_handover", { project: projectId }); if (error) throw new Error(error.message); return; }
  const all = demoRead(); delete all[projectId]; demoWrite(all);
}

// ---------- signature pad ----------
function signaturePad(canvas) {
  const ctx = canvas.getContext("2d");
  let drawing = false, used = false, last = null;
  const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };
  ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#1f1813";
  canvas.addEventListener("pointerdown", e => { e.preventDefault(); drawing = true; last = at(e); try { canvas.setPointerCapture(e.pointerId); } catch (er) {} });
  canvas.addEventListener("pointermove", e => { if (!drawing) return; const p = at(e); ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); last = p; used = true; });
  const stop = () => { drawing = false; };
  canvas.addEventListener("pointerup", stop); canvas.addEventListener("pointercancel", stop); canvas.addEventListener("pointerleave", stop);
  return { empty: () => !used, clear: () => { ctx.clearRect(0, 0, canvas.width, canvas.height); used = false; }, png: () => canvas.toDataURL("image/png") };
}

// ---------- the form ----------
export async function mountHandover(root, { client, project, edit, me, isAdmin, saveForm, toast }) {
  let form = cleanHandover(project.handover), signoffs = {}, pads = {}, saveTimer = null, busy = false, error = "";
  const say = m => { if (toast) toast(m); };
  const staff = !!edit;
  const locked = () => !!signoffs.homeowner;          // once the homeowner has signed, the walkthrough ticks are final
  const persist = (now) => {
    clearTimeout(saveTimer);
    const run = async () => { try { await saveForm(form); say("Saved · homeowner can see this now"); } catch (e) { say(e.message); } };
    if (now) return run();
    saveTimer = setTimeout(run, 600);
  };

  function signedBox(party, s) {
    const who = party === "homeowner" ? "Homeowner" : "M2D representative";
    return `<div class="ho-sig done"><div class="ho-sig-top"><strong>${who}</strong><span class="chip ok">Signed</span></div>
      <div class="ho-ink"><img alt="Signature of ${esc(s.name)}" src="${esc(s.signature || "")}"></div>
      <div class="ho-name">${esc(s.name)}</div>
      <div class="hint">${esc(stamp(s.signed_at))}${s.method === "in_person" ? " · signed in person" + (s.witness ? ", witnessed by " + esc(s.witness) : "") : party === "homeowner" ? " · signed online" + (s.signed_email ? " as " + esc(s.signed_email) : "") : ""}</div></div>`;
  }
  function openBox(party) {
    const mine = party === "m2d" ? staff : true;
    const title = party === "homeowner" ? "Homeowner" : "M2D representative";
    if (party === "m2d" && !staff) return `<div class="ho-sig"><div class="ho-sig-top"><strong>${title}</strong><span class="chip">Not signed yet</span></div><p class="hint">Your M2D designer signs here at handover.</p></div>`;
    if (party === "homeowner" && !staff && !form.ready) return `<div class="ho-sig"><div class="ho-sig-top"><strong>${title}</strong><span class="chip">Not open yet</span></div><p class="hint">Your designer opens this for your signature after you have walked through your home together.</p></div>`;
    const note = party === "homeowner"
      ? (staff ? "Hand the device to the homeowner to sign here in person. It is recorded as signed in person, with you as witness. They can also sign from their own login once the form is marked ready." : "By signing, you confirm you walked through your home with M2D and accept the handover, subject to the defects listed above.")
      : "Sign for M2D once the walkthrough is complete.";
    return `<form class="ho-sig" data-sign="${party}"><div class="ho-sig-top"><strong>${title}</strong><span class="chip">Not signed yet</span></div>
      <label class="fld">Full name<input name="name" required maxlength="120" autocomplete="${party === "homeowner" && !staff ? "name" : "off"}" value="${esc(party === "m2d" ? (me && me.name) || "" : staff ? project.clientName || "" : (me && me.name && me.name !== me.email ? me.name : project.clientName) || "")}"></label>
      <div class="fld">Signature<div class="ho-ink pad"><canvas width="640" height="200" data-pad="${party}" aria-label="Draw your signature here"></canvas><span class="ho-ink-hint">Sign here</span></div></div>
      <p class="hint">${note}</p>
      <div class="row-end"><button class="link" type="button" data-clear="${party}">Clear</button><button class="btn primary" type="submit" ${busy || !mine ? "disabled" : ""}><span class="dot"></span>${party === "homeowner" ? "Sign handover" : "Sign for M2D"}</button></div></form>`;
  }

  function render() {
    const st = handoverState(form, signoffs), lock = locked(), canTick = staff && !lock;
    const pct = Math.round(st.done / st.total * 100);
    root.innerHTML = `
      <div class="ho-print"><img src="../assets/img/logo.png" alt="M2D"><div><strong>Handover record</strong><span>${esc(project.name)}${project.address ? " · " + esc(project.address) : ""}</span><span>${esc([project.clientName, project.designerName ? "Designer: " + project.designerName : ""].filter(Boolean).join(" · "))}</span></div></div>
      <div class="ho-head"><div><h2>Handover form</h2><p class="hint">${staff ? "Tick each item during the walkthrough, list any defects, then sign off together." : "We walk through your home together. Items ticked were checked and working at handover."}</p></div>
        <span class="chip ${st.key === "complete" || st.key === "signed" ? "ok" : st.key === "ready" ? "warm" : ""}">${esc(st.label)}</span></div>
      ${error ? `<div class="hint warn" role="alert">${esc(error)}</div>` : ""}
      <div class="ho-sum"><div class="fact"><div class="l">Checked</div><div class="v">${st.done} of ${st.total}</div></div>
        <div class="fact"><div class="l">Defects to follow up</div><div class="v" data-defectsum>${st.openDefects ? st.openDefects + " open" : st.defects ? "All cleared" : "None listed"}</div></div>
        <div class="fact"><div class="l">Handover date</div><div class="v">${canTick ? `<input type="date" class="ho-date" data-date value="${esc(form.date)}" aria-label="Handover date">` : esc(longDate(form.date) || "To be confirmed")}</div></div></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      ${HANDOVER_CHECKLIST.map(g => { const n = g.items.filter((_, i) => form.checks[handoverKey(g, i)]).length;
        return `<section class="ho-group"><div class="ho-group-top"><h3>${esc(g.title)}</h3><span class="hint">${n} of ${g.items.length}</span>${canTick ? `<button class="link sm no-print" type="button" data-all="${g.id}">${n === g.items.length ? "Untick all" : "Tick all"}</button>` : ""}</div>
          <ul class="ck-list">${g.items.map((it, i) => { const k = handoverKey(g, i), on = !!form.checks[k];
            return `<li class="ck-item${on ? " done" : ""}"><span class="tick">${canTick ? `<input type="checkbox" data-check="${k}" ${on ? "checked" : ""} aria-label="${esc(it)}"><i></i>` : `<i class="${on ? "on" : ""}"></i>`}</span><span class="tx">${esc(it)}</span><small></small></li>`; }).join("")}</ul></section>`; }).join("")}
      <section class="ho-group"><div class="ho-group-top"><h3>Defects &amp; follow-ups</h3><span class="hint">${st.defects ? st.openDefects + " open of " + st.defects : ""}</span></div>
        ${form.defects.length ? `<ul class="ho-defects">${form.defects.map((d, i) => staff
          ? `<li class="ho-defect${d.done ? " done" : ""}"><span class="n">${i + 1}</span><input data-defect="${esc(d.id)}" data-f="text" maxlength="500" placeholder="Item and location, e.g. Scratch on wardrobe door, master bedroom" value="${esc(d.text)}" aria-label="Defect ${i + 1}">
              <input data-defect="${esc(d.id)}" data-f="by" maxlength="120" placeholder="Action by" value="${esc(d.by)}" aria-label="Action by">
              <label class="na-t sm"><input type="checkbox" data-defect="${esc(d.id)}" data-f="done" ${d.done ? "checked" : ""}> Done</label><button class="rm no-print" type="button" data-rmdefect="${esc(d.id)}">Remove</button></li>`
          : d.text.trim() ? `<li class="ho-defect view${d.done ? " done" : ""}"><span class="n">${i + 1}</span><span class="tx">${esc(d.text)}${d.by ? `<small>Action by ${esc(d.by)}</small>` : ""}</span><span class="chip ${d.done ? "ok" : ""}">${d.done ? "Done" : "Open"}</span></li>` : "").join("")}</ul>`
          : `<p class="empty">${staff ? "No defects listed. Add one if anything needs fixing after handover." : "No defects were noted."}</p>`}
        ${staff ? `<button class="add no-print" type="button" data-adddefect>+ Add a defect</button>` : form.defects.some(d => d.text.trim()) ? `<p class="hint">These items are followed up after handover. Your designer updates each one here.</p>` : ""}</section>
      <section class="ho-group"><div class="ho-group-top"><h3>Sign-off</h3></div>
        <p class="hint">Walked through and handed over, subject to any defects listed above.</p>
        ${staff && !lock ? `<label class="na-t ho-ready no-print"><input type="checkbox" data-ready ${form.ready ? "checked" : ""}> Ready for the homeowner to sign from their own login</label>` : ""}
        <div class="ho-sigs">${signoffs.homeowner ? signedBox("homeowner", signoffs.homeowner) : openBox("homeowner")}${signoffs.m2d ? signedBox("m2d", signoffs.m2d) : openBox("m2d")}</div>
        <div class="row-end no-print"><span class="hint">${lock ? "The checklist is final now that the homeowner has signed. Defects can still be updated." : ""}</span>
          <span style="display:flex;gap:14px;align-items:center">${isAdmin && (signoffs.homeowner || signoffs.m2d) ? `<button class="rm" type="button" data-reopen>Reopen handover</button>` : ""}<button class="btn" type="button" data-print>Print or save as PDF</button></span></div></section>`;
    pads = {};
    root.querySelectorAll("canvas[data-pad]").forEach(c => { pads[c.dataset.pad] = signaturePad(c); c.addEventListener("pointerdown", () => c.parentNode.classList.add("used"), { once: true }); });
  }

  root.onclick = async e => {
    const t = e.target;
    const all = t.closest("[data-all]");
    if (all && staff && !locked()) { const g = HANDOVER_CHECKLIST.find(x => x.id === all.dataset.all), full = g.items.every((_, i) => form.checks[handoverKey(g, i)]);
      g.items.forEach((_, i) => { if (full) delete form.checks[handoverKey(g, i)]; else form.checks[handoverKey(g, i)] = true; }); render(); return persist(true); }
    if (t.closest("[data-adddefect]") && staff) { form.defects.push({ id: uid(), text: "", by: "", done: false }); render(); const ins = root.querySelectorAll('[data-f="text"]'); if (ins.length) ins[ins.length - 1].focus(); return; }
    const rm = t.closest("[data-rmdefect]");
    if (rm && staff) { form.defects = form.defects.filter(d => d.id !== rm.dataset.rmdefect); render(); return persist(true); }
    const clear = t.closest("[data-clear]");
    if (clear) { const pad = pads[clear.dataset.clear]; if (pad) pad.clear(); const box = root.querySelector(`canvas[data-pad="${clear.dataset.clear}"]`); if (box) box.parentNode.classList.remove("used"); return; }
    if (t.closest("[data-print]")) { document.body.classList.add("print-handover"); const done = () => { document.body.classList.remove("print-handover"); window.removeEventListener("afterprint", done); }; window.addEventListener("afterprint", done); window.print(); return; }
    if (t.closest("[data-reopen]") && isAdmin) {
      if (!window.confirm("Reopen this handover? Both signatures will be removed and the form can be edited and signed again.")) return;
      try { await reopen(client, project.id); signoffs = {}; form.ready = false; if (!client) await saveForm(form); error = ""; render(); say("Handover reopened · tick ready again when it can be signed"); } catch (er) { error = er.message; render(); }
    }
  };
  root.onchange = e => {
    const t = e.target;
    if (!staff) return;
    if (t.dataset.check && !locked()) { if (t.checked) form.checks[t.dataset.check] = true; else delete form.checks[t.dataset.check]; render(); return persist(true); }
    if ("ready" in t.dataset && !locked()) { form.ready = t.checked; render(); return persist(true); }
    if ("date" in t.dataset && !locked()) { form.date = t.value; return persist(true); }
    if (t.dataset.defect && t.dataset.f === "done") { const d = form.defects.find(x => x.id === t.dataset.defect); if (d) { d.done = t.checked; render(); return persist(true); } }
  };
  root.oninput = e => {
    const t = e.target;
    if (!staff || !t.dataset.defect || t.dataset.f === "done") return;
    const d = form.defects.find(x => x.id === t.dataset.defect); if (!d) return;
    d[t.dataset.f] = t.value; persist(false);
    const st = handoverState(form, signoffs), sum = root.querySelector("[data-defectsum]");
    if (sum) sum.textContent = st.openDefects ? st.openDefects + " open" : st.defects ? "All cleared" : "None listed";
  };
  root.onsubmit = async e => {
    const f = e.target.closest("[data-sign]"); if (!f) return;
    e.preventDefault(); e.stopPropagation();
    const party = f.dataset.sign, pad = pads[party], name = String(new FormData(f).get("name") || "").trim();
    if (!name) return;
    if (!pad || pad.empty()) { say("Please draw a signature first"); return; }
    if (party === "homeowner" && !window.confirm(staff ? `Record ${name}'s signature as signed in person?` : "Sign the handover? This cannot be undone from your side.")) return;
    busy = true;
    try {
      clearTimeout(saveTimer); if (staff) await saveForm(form);          // the signed snapshot must match what is on screen
      signoffs[party] = await sign(client, { project, party, name, signature: pad.png(), inPerson: staff, me, staff });
      error = ""; say(party === "homeowner" ? "Handover signed" : "Signed for M2D");
    } catch (er) { error = er.message; }
    busy = false; render();
  };

  // the other party saved or signed: take their version unless this person is typing
  root.refresh = async latest => {
    const a = document.activeElement;
    if (a && root.contains(a) && a.matches("input:not([type=checkbox]), textarea")) return;
    if (Object.values(pads).some(p => !p.empty())) return;
    if (latest && latest.id === project.id) { project = latest; form = cleanHandover(latest.handover); }
    try { signoffs = await fetchSignoffs(client, project.id); } catch (er) {}
    if (root.isConnected) render();
  };

  root.innerHTML = '<p class="empty" role="status">Loading the handover form…</p>';
  if (client && project.handover === undefined) {
    root.innerHTML = `<h2>Handover form</h2><p class="empty">${staff ? "The handover form is not switched on yet. Run supabase/portal-handover.sql in Supabase (SQL Editor), then reload this page." : "Your handover form will appear here closer to your handover date."}</p>`;
    return;
  }
  try { signoffs = await fetchSignoffs(client, project.id); } catch (er) { error = er.message; }
  if (root.isConnected) render();
}
