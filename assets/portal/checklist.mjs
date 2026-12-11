import { checklistPublication } from "./checklist-publication.mjs";
import { demoTemplates, initialAnswers, orderedFields, visibleField } from "./checklist-library.mjs";
const labels = {
  draft: "Draft", submitted: "Awaiting review", changes_requested: "Changes requested", verified: "Technically verified"
};
const uid = () => crypto.randomUUID();
const room = section => ({ id: uid(), type: section.id, name: section.name, items: {} });

function element(tag, options = {}, children = []) {
  const node = Object.assign(document.createElement(tag), options);
  node.append(...children);
  return node;
}

function button(text, action, primary = false) {
  return element("button", { type: "button", textContent: text, onclick: action, className: primary ? "btn primary" : "btn" });
}

function control(spec, value, enabled, update) {
  if (spec.type === "multi") {
    return element("fieldset", { className: "cl-options" }, [
      element("legend", { textContent: spec.label }),
      ...spec.values.map(option => {
        const input = element("input", { type: "checkbox", value: option, checked: Array.isArray(value) && value.includes(option), disabled: !enabled });
        input.onchange = () => update([...input.closest("fieldset").querySelectorAll("input:checked")].map(box => box.value));
        return element("label", {}, [input, option]);
      })
    ]);
  }
  const select = spec.type === "select";
  const input = select
    ? element("select", {}, [new Option("Select", ""), ...spec.values.map(option => new Option(option, option))])
    : element("input", { type: spec.type, maxLength: 2000 });
  if (spec.type === "number") {
    input.min = "0";
    input.step = spec.label === "Seating capacity" ? "1" : "any";
  }
  input.value = value ?? "";
  input.disabled = !enabled;
  const save = () => update(input.validity.valid ? input.value : "");
  if (select) input.onchange = save;
  else input.oninput = save;
  return element("label", { className: "fld" }, [spec.label, input]);
}

function backend(client, id, code, template) {
  if (client) {
    return {
      async versions(limit) {
        let query = client.from("portal_checklist_revisions")
          .select("revision,status,answers,review_note,created_at,template_version").eq("project_id", id)
          .eq("checklist", code).order("revision", { ascending: false });
        if (limit) query = query.limit(limit);
        const { data, error } = await query;
        if (error) throw error;
        return data;
      },
      async write(expected, operation, answers, note) {
        const { data, error } = await client.rpc("portal_write_checklist", {
          project: id, checklist_code: code, expected, operation, next_answers: operation === "assign" ? { template_version: template.version } : answers, note
        });
        if (error) throw error;
        return data;
      },
      async attach(file) {
        const path = id + "/" + code + "/" + uid();
        const { error } = await client.storage.from("checklist-files").upload(path, file);
        if (error) throw error;
        return { path, name: file.name };
      },
      async download(path) {
        if (typeof path !== "string" || !path.startsWith(id + "/")) throw new Error("Invalid attachment path");
        const { data, error } = await client.storage.from("checklist-files").download(path);
        if (error) throw error;
        return data;
      }
    };
  }
  const key = "m2d-checklists-demo:" + id + (code === "CL-02" ? "" : ":" + code);
  const read = () => JSON.parse(localStorage.getItem(key) || "[]");
  return {
    async versions(limit) { return read().slice(0, limit ?? undefined); },
    async write(expected, operation, answers, note) {
      const entries = read();
      const previous = entries[0];
      if ((previous?.revision || 0) !== expected) throw new Error("The checklist changed in another session. Reload it before saving.");
      const status = {
        assign: "draft", submit: "submitted", verify: "verified", request_changes: "changes_requested"
      }[operation] || previous.status;
      const result = {
        revision: expected + 1, status, template_version: previous?.template_version ?? template.version, answers: structuredClone(answers || previous.answers),
        review_note: note || previous?.review_note || "", created_at: new Date().toISOString()
      };
      localStorage.setItem(key, JSON.stringify([result, ...entries]));
      return result;
    }
  };
}

function exportJSON(data, filename) {
  download(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), filename);
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  element("a", { href: url, download: filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportCSV(data, code) {
  const rows = [["Checklist", "Template version", "Revision", "Status", "Review note", "Section", "Section type", "Item", "Field", "Answer"]];
  const context = [data.checklist, data.templateVersion, data.revision, data.status, data.reviewNote];
  for (const room of data.rooms) {
    const location = [...context, room.name, room.type];
    if (!room.items.length) rows.push(location);
    for (const { item, ...fields } of room.items) {
      rows.push(...Object.entries(fields).map(([label, value]) => [
        ...location, item, label, Array.isArray(value) ? value.join(", ") : value
      ]));
    }
  }
  const csv = rows.map(row => row.map(value => {
    const cell = String(value ?? "");
    const safe = /^[\s]*[=+@-]/.test(cell) ? "'" + cell : cell;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(",")).join("\r\n");
  download(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }), code + ".csv");
}

function report(record, template) {
  return {
    checklist: template.code, templateVersion: template.version, version: record.answers.version, revision: record.revision,
    status: labels[record.status], reviewNote: record.review_note,
    rooms: record.answers.rooms.map(area => ({
      name: area.name, type: template.definition.sections.find(section => section.id === area.type)?.name,
      items: (template.definition.sections.find(section => section.id === area.type)?.items ?? [])
        .filter(spec => !spec.optional || area.items[spec.id]?.required).map(spec => {
        const entry = area.items[spec.id] || {};
        const answers = Object.fromEntries(orderedFields(spec)
          .filter(([key, field]) => visibleField(field, entry) && entry[key] !== undefined && entry[key] !== "")
          .map(([key, detail]) => [detail.label, entry[key]]));
        return { item: spec.label, ...answers, attachments: (Array.isArray(entry.files) ? entry.files : []).map(file => file.name) };
      })
    }))
  };
}

function applianceActions() {
  const interactive = new URL("./downloads/m2d-interactive-appliance-checklist.html", import.meta.url);
  const pdf = new URL("./downloads/m2d-appliances-and-fittings-checklist.pdf", import.meta.url);
  return element("div", { className: "cl-actions" }, [
    element("a", {
      className: "btn primary",
      href: interactive.href,
      target: "_blank",
      rel: "noopener",
      textContent: "Start checklist",
      title: "Opens in a new tab"
    }),
    element("a", {
      className: "btn",
      href: pdf.href,
      download: "m2d-appliances-and-fittings-checklist.pdf",
      textContent: "Download fillable PDF"
    })
  ]);
}

export async function mountChecklist(root, { client, project, edit, template, showDownloads = true }) {
  const { code } = template;
  const api = backend(client, project.id, code, template);
  const sections = template.definition.sections;
  const sectionFor = id => sections.find(section => section.id === id);
  const repeatable = sections.filter(section => section.repeatable);
  const sectionName = code === "CL-02" ? "room" : "section";
  const updateNotice = element("p", { className: "hint" });
  updateNotice.setAttribute("role", "status");
  const status = element("p", { className: "hint" });
  status.setAttribute("role", "status");
  const panel = element("div");
  root.replaceChildren(element("h2", { textContent: template.title }),
    ...(code === "CL-02" && showDownloads ? [applianceActions()] : []), status, updateNotice, panel);
  let record;
  let answers;
  let timer;
  let dirty = false;
  let saving = false;
  let pending = Promise.resolve(true);
  let busy = false;
  let uploads = 0;
  let areaId;
  const canEdit = () => ["draft", "changes_requested"].includes(record?.status);

  async function load() {
    try {
      status.textContent = "Loading checklist…";
      [record] = await api.versions(1);
      if (record?.template_version && record.template_version !== template.version) {
        throw new Error("The template version changed. Return to My checklists and reopen this checklist.");
      }
      answers = structuredClone(record?.answers || initialAnswers(template));
      dirty = false;
      status.textContent = "";
      updateNotice.textContent = "";
      render();
    } catch (error) {
      status.textContent = error.message;
      panel.replaceChildren(button("Retry", load));
    }
  }

  function flush() {
    clearTimeout(timer);
    pending = pending.then(async () => {
      if (!dirty) return true;
      dirty = false;
      saving = true;
      try {
        const snapshot = structuredClone(answers);
        record = await api.write(record.revision, "save", snapshot, "");
        if (!dirty) status.textContent = "Draft saved";
        updateVersionLabel();
        return true;
      } catch (error) {
        dirty = true;
        status.textContent = error.message;
        return false;
      } finally {
        saving = false;
      }
    });
    return pending;
  }

  function changed() {
    dirty = true;
    status.textContent = "Saving draft…";
    clearTimeout(timer);
    timer = setTimeout(flush, 450);
  }

  async function action(operation, note = "") {
    if (busy || uploads) return;
    busy = true;
    panel.inert = true;
    try {
      if (!await flush()) return;
      const payload = ["assign", "submit"].includes(operation) ? answers : null;
      if (operation === "submit" && !payload.rooms.length) throw new Error("Add a " + sectionName + " before submitting");
      if (operation === "request_changes" && !note.trim()) throw new Error("Enter a review note");
      record = await api.write(record?.revision || 0, operation, payload, note);
      if (record.template_version !== template.version) {
        throw new Error("Assigned using the latest template. Return to My checklists and reopen it.");
      }
      answers = structuredClone(record.answers);
      status.textContent = labels[record.status];
      render();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      panel.inert = false;
      busy = false;
    }
  }

  function updateVersionLabel() {
    const label = panel.querySelector("[data-cl-version]");
    if (label) label.textContent = "Revision " + record.revision;
  }

  function itemCard(area, spec, enabled) {
    const entry = area.items[spec.id] && typeof area.items[spec.id] === "object" && !Array.isArray(area.items[spec.id])
      ? area.items[spec.id] : (area.items[spec.id] = {});
    const details = element("div", { className: "cl-details" });
    const toggle = element("input", { type: "checkbox", checked: Boolean(entry.required), disabled: !enabled });
    toggle.onchange = () => {
      entry.required = toggle.checked;
      details.hidden = !toggle.checked;
      changed();
    };
    details.hidden = spec.optional && !entry.required;
    const fields = element("div", { className: "form-grid" });
    const controls = orderedFields(spec).map(([key, detail]) => [
      detail,
      control(detail, entry[key], enabled, value => {
        entry[key] = value;
        updateVisibility();
        changed();
      })
    ]);
    function updateVisibility() {
      for (const [detail, node] of controls) node.hidden = !visibleField(detail, entry);
    }
    updateVisibility();
    fields.append(...controls.map(([, node]) => node));
    details.append(fields);
    if (api.attach && spec.attachments) {
      const files = element("ul", { className: "cl-files" });
      const showFiles = () => files.replaceChildren(...(Array.isArray(entry.files) ? entry.files : []).map(file => {
        const open = button(file.name, async () => {
          try { download(await api.download(file.path), file.name); }
          catch (error) { status.textContent = error.message; }
        });
        return element("li", {}, [open, ...(enabled ? [button("Remove from list", () => {
          entry.files = entry.files.filter(attachment => attachment.path !== file.path);
          changed();
          showFiles();
        })] : [])]);
      }));
      showFiles();
      if (enabled) {
        const upload = element("input", { type: "file", accept: "application/pdf,image/jpeg,image/png,image/webp" });
        upload.onchange = async () => {
          const file = upload.files[0];
          if (!file) return;
          uploads++;
          upload.disabled = true;
          status.textContent = "Uploading attachment…";
          try {
            const attachment = await api.attach(file);
            if (answers.rooms.includes(area)) {
              entry.files = [...(Array.isArray(entry.files) ? entry.files : []), attachment];
              showFiles();
              changed();
            }
          } catch (error) {
            status.textContent = error.message;
          } finally {
            uploads--;
            upload.value = "";
            upload.disabled = false;
          }
        };
        details.append(element("label", { className: "fld" }, ["Attach a photo or PDF (up to 10 MB)", upload]));
      }
      details.append(files);
    }
    return element("section", { className: "cl-item" }, [
      spec.optional ? element("label", { className: "cl-toggle" }, [toggle, spec.label])
        : element("h3", { textContent: spec.label }), details
    ]);
  }

  function render() {
    if (!record) {
      panel.replaceChildren(edit ? button("Assign " + code, () => action("assign"), true)
        : element("p", { textContent: "Your team will assign this checklist when it’s ready." }),
      button("Reload", load));
      return;
    }
    const enabled = canEdit();
    const toolbar = element("div", { className: "cl-actions" });
    const versions = element("div");
    const versionLabel = element("span", { className: "hint" });
    versionLabel.dataset.clVersion = "";
    toolbar.append(element("strong", { textContent: labels[record.status] }), versionLabel,
      button("Version history", async () => {
        if (versions.childElementCount) return versions.replaceChildren();
        try {
          const entries = await api.versions();
          versions.append(element("ul", {}, entries.map(entry => element("li", {}, [
            button("Download revision " + entry.revision, () => exportJSON(report(entry, template), code + "-revision-" + entry.revision + ".json")),
            " " + labels[entry.status] + " · " + new Date(entry.created_at).toLocaleString("en-SG")
          ]))));
        } catch (error) { status.textContent = error.message; }
      }),
      button("Download report", async () => {
        if (await flush()) exportCSV(report(record, template), code);
      }),
      button("Reload", async () => {
        if (busy || uploads) return;
        const saved = await flush();
        if (saved || window.confirm("Discard the unsaved draft and reload?")) await load();
      })
    );
    panel.replaceChildren(toolbar, versions);
    updateVersionLabel();
    if (record.review_note) panel.append(element("p", { textContent: record.review_note }));
    const area = answers.rooms.find(entry => entry.id === areaId) || answers.rooms[0];
    if (area) {
      areaId = area.id;
      const select = element("select", {}, answers.rooms.map(entry => new Option(entry.name, entry.id)));
      select.value = areaId;
      select.onchange = () => { areaId = select.value; render(); };
      panel.append(element("label", { className: "fld" }, [template.code === "CL-02" ? "Room" : "Section", select]));
      if (enabled && sectionFor(area.type)?.repeatable) {
        const name = element("input", { value: area.name, maxLength: 100 });
        name.onchange = () => {
          area.name = name.value.trim() || sectionFor(area.type).name;
          select.selectedOptions[0].textContent = area.name;
          name.value = area.name;
          changed();
        };
        panel.append(element("div", { className: "cl-actions" }, [
          element("label", { className: "fld" }, [sectionName + " name", name]),
          button("Remove " + sectionName, () => {
            if (!window.confirm("Remove " + area.name + " and its current answers?")) return;
            answers.rooms = answers.rooms.filter(entry => entry.id !== area.id);
            changed();
            render();
          })
        ]));
      }
      panel.append(...(sectionFor(area.type)?.items ?? []).map(spec => itemCard(area, spec, enabled)));
    }
    if (enabled) {
      const type = element("select", {}, repeatable.map(section => new Option(section.name, section.id)));
      panel.append(element("div", { className: "cl-actions" }, [
        ...(repeatable.length ? [element("label", { className: "fld" }, ["Section type to add", type]),
        button(template.code === "CL-02" ? "Add room" : "Add section", () => {
          if (answers.rooms.length >= 100) {
            status.textContent = "A checklist can contain up to 100 " + sectionName + "s.";
            return;
          }
          const next = room(sectionFor(type.value));
          answers.rooms.push(next);
          areaId = next.id;
          changed();
          render();
        })] : []),
        button("Submit for review", () => action("submit"), true)
      ]));
    }
    if (edit && record.status === "submitted") {
      const note = element("textarea", { maxLength: 4000 });
      panel.append(element("label", { className: "fld" }, ["Technical review note", note]),
        element("div", { className: "cl-actions" }, [
          button("Request changes", () => action("request_changes", note.value)),
          button("Verify specifications", () => action("verify", note.value), true)
        ]));
    }
  }

  root.canLeave = async () => {
    if (busy || uploads) {
      status.textContent = "Wait for the current operation to finish.";
      return false;
    }
    return await flush() || window.confirm("Leave the checklist and discard unsaved changes?");
  };
  root.hasUnsavedChanges = () => dirty || busy || uploads > 0 || saving;
  await load();

  async function checkForChanges() {
    if (!root.isConnected) return;
    if (!document.hidden && !busy && !saving) {
      try {
        const [latest] = await api.versions(1);
        if ((latest?.revision ?? 0) > (record?.revision ?? 0)) {
          updateNotice.textContent = "A new revision is available. Reload to see the latest changes.";
        }
      } catch {
        // Keep the current draft available during temporary connectivity issues.
      }
    }
    setTimeout(checkForChanges, 15000);
  }
  setTimeout(checkForChanges, 15000);
}

export async function mountProjectChecklists(root, { client, project, edit }) {
  const title = element("h2", { textContent: "My checklists" });
  const status = element("p", { className: "hint" });
  status.setAttribute("role", "status");
  const content = element("div");
  root.replaceChildren(title, status, content);
  let active;

  async function showCatalog() {
    active = null;
    title.hidden = false;
    content.replaceChildren();
    status.textContent = "Loading checklists…";
    try {
      let catalog;
      if (client) {
        const { data, error } = await client.rpc("portal_checklist_catalog", { project: project.id });
        if (error) throw error;
        catalog = data;
      } else {
        const versions = demoTemplates();
        const templates = [...new Map(versions.slice().reverse().map(row => [row.code, row])).values()]
          .sort((a, b) => a.code.localeCompare(b.code));
        catalog = await Promise.all(templates.map(async template => {
          const [latest] = await backend(null, project.id, template.code, template).versions(1);
          const pinned = versions.find(row => row.code === template.code && row.version === (latest?.template_version || 1));
          return { ...(latest ? pinned : template), status: latest?.status };
        }));
        if (!edit) catalog = catalog.filter(template => template.status);
      }
      status.textContent = catalog.length ? "" : "Your team has yet to assign a checklist.";
      content.replaceChildren(...catalog.map(entry => element("section", { className: "cl-item cl-actions" }, [
        element("div", {}, [
          element("strong", { textContent: entry.code + " · " + entry.title }),
          element("div", { className: "hint", textContent: "Template version " + entry.version + " · " + (labels[entry.status] || "Available to assign") })
        ]),
        button(entry.status ? "Open checklist" : "Open to assign", () => open(entry))
      ])));
    } catch (error) {
      status.textContent = error.message;
      content.replaceChildren(button("Retry", showCatalog));
    }
  }

  async function open(entry) {
    if (active) return;
    const panel = element("div");
    active = panel;
    title.hidden = true;
    content.replaceChildren(button("← My checklists", async () => {
      if (!panel.canLeave || await panel.canLeave()) await showCatalog();
    }), panel);
    try {
      let template = entry;
      if (client) {
        const { data, error } = await client.from("portal_checklist_templates").select("code,title,version,definition")
          .eq("code", entry.code).eq("version", entry.version).single();
        if (error) throw error;
        template = data;
      }
      if (active !== panel || !panel.isConnected) return;
      let showDownloads = true;
      if (entry.code === "CL-02" && !edit) {
        showDownloads = await checklistPublication(client).catch(() => false);
      }
      if (active !== panel || !panel.isConnected) return;
      await mountChecklist(panel, { client, project, edit, template, showDownloads });
    } catch (error) {
      panel.textContent = error.message;
    }
  }

  root.canLeave = () => active?.canLeave?.() ?? true;
  root.hasUnsavedChanges = () => active?.hasUnsavedChanges?.() ?? false;
  await showCatalog();
}
