import { demoTemplates, orderedFields, publishDemoTemplate } from "./checklist-library.mjs";

const types = {
  text: "Text", number: "Number or dimension", url: "Product link",
  select: "Single choice", multi: "Multiple choice"
};
const choices = new Set(["select", "multi"]);
const id = () => crypto.randomUUID();
const newSection = () => ({ id: id(), name: "", repeatable: false, items: [] });
const newItem = () => ({ id: id(), label: "", optional: false, attachments: false, fields: {} });
const optionsFrom = text => [...new Set(text.split("\n").map(row => row.trim()).filter(Boolean))];

function node(tag, props = {}, ...children) {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
}
function button(text, handler, primary = false) {
  return node("button", { type: "button", textContent: text, onclick: handler, className: primary ? "btn primary" : "btn" });
}
function text(label, value, change, maxLength) {
  return node("label", { className: "fld" }, label,
    node("input", { value, maxLength, oninput: e => change(e.target.value) }));
}
function check(label, checked, change) {
  return node("label", { className: "cl-toggle" },
    node("input", { type: "checkbox", checked, onchange: e => change(e.target.checked) }), label);
}
function dropdown(label, values, value, change) {
  const input = node("select", { onchange: e => change(e.target.value) },
    ...values.map(([key, title]) => new Option(title, key)));
  input.value = value;
  return node("label", { className: "fld" }, label, input);
}

function validate(template) {
  template.code = template.code.trim().toUpperCase();
  template.title = template.title.trim();
  if (!/^CL-[0-9]{2,4}$/.test(template.code)) throw new Error("Enter a code such as CL-13.");
  if (!template.title) throw new Error("Enter a template title.");
  if (!template.definition.sections.length) throw new Error("Add at least one section.");
  for (const section of template.definition.sections) {
    section.name = section.name.trim();
    if (!section.name || !section.items.length) throw new Error("Name every section and add at least one item to it.");
    for (const item of section.items) {
      item.label = item.label.trim();
      const fields = orderedFields(item);
      if (!item.label || (!fields.length && !item.attachments)) {
        throw new Error("Name every item and add a question or allow attachments.");
      }
      for (const [key, field] of fields) {
        field.label = field.label.trim();
        if (!field.label) throw new Error("Enter a label for every question.");
        if (choices.has(field.type) && (field.values?.length || 0) < 2) {
          throw new Error("Add at least two options for " + field.label + ".");
        }
        if (field.when) {
          const source = item.fields[field.when.field];
          if (field.when.field === key || !source || source.when || !choices.has(source.type) ||
              !source.values?.includes(field.when.equals)) {
            throw new Error("Update the display condition for " + field.label + ".");
          }
        }
      }
    }
  }
}

export async function mountTemplateEditor(root, { client }) {
  const heading = node("h1", { textContent: "Checklist templates" });
  const status = node("p", { className: "hint" });
  status.setAttribute("role", "status");
  const body = node("div", { className: "card cl" });
  root.replaceChildren(heading, status, body);
  let draft;
  let dirty = false;
  let busy = false;
  let expanded = new Map();

  async function list() {
    draft = null;
    expanded = new Map();
    dirty = false;
    status.textContent = "Loading templates…";
    body.replaceChildren();
    try {
      let catalog;
      if (client) {
        const { data, error } = await client.rpc("portal_checklist_catalog");
        if (error) throw error;
        catalog = data;
      } else {
        catalog = [...new Map(demoTemplates().reverse().map(row => [row.code, row])).values()]
          .sort((a, b) => a.code.localeCompare(b.code));
      }
      status.textContent = "";
      body.replaceChildren(button("New template", () => {
        draft = { code: "", title: "", version: 0, definition: { sections: [newSection()] } };
        draw();
      }, true), ...catalog.map(row => node("div", { className: "cl-actions cl-item" },
        node("strong", { textContent: row.code + " · " + row.title }),
        node("span", { className: "hint", textContent: "Version " + row.version }),
        button("Edit template", () => open(row)))));
    } catch (failure) {
      status.textContent = failure.message;
      body.replaceChildren(button("Retry", list));
    }
  }

  async function open(row) {
    if (busy) return;
    busy = true;
    body.inert = true;
    status.textContent = "Loading template…";
    try {
      if (client) {
        const { data, error } = await client.from("portal_checklist_templates")
          .select("code,title,version,definition").eq("code", row.code).eq("version", row.version).single();
        if (error) throw error;
        draft = data;
      } else {
        draft = structuredClone(row);
      }
      status.textContent = "";
      expanded = new Map();
      draw();
    } catch (failure) {
      status.textContent = failure.message;
    } finally {
      body.inert = false;
      busy = false;
    }
  }

  const mark = () => { dirty = true; };
  function redraw(change) { change(); mark(); draw(); }

  function question(item, key, field, index) {
    const sources = orderedFields(item).filter(([other, source]) => other !== key && choices.has(source.type) && !source.when);
    const specific = [];
    if (choices.has(field.type)) {
      const options = node("textarea", {
        value: (field.values || []).join("\n"), rows: 3, maxLength: 4000,
        oninput: e => { field.values = optionsFrom(e.target.value); mark(); }
      });
      specific.push(node("label", { className: "fld" }, "Options, one per line", options));
    }
    const selected = item.fields[field.when?.field];
    if (sources.length || field.when) specific.push(
      dropdown("Show question", [["", "Always"], ...sources.map(([id, source]) => [id, "When " + (source.label || "untitled question") + " matches"])],
        field.when?.field || "", value => redraw(() => {
          if (value) field.when = { field: value, equals: "" };
          else delete field.when;
        }))
    );
    if (field.when) {
      const values = () => [["", "Select an option"], ...(selected?.values || []).map(value => [value, value])];
      const match = dropdown("Matching option", values(), field.when.equals, value => { field.when.equals = value; mark(); });
      match.firstElementChild.onfocus = event => {
        const select = event.target;
        select.replaceChildren(...values().map(([key, title]) => new Option(title, key)));
        select.value = field.when.equals;
      };
      specific.push(match);
    }
    const label = text("Question " + (index + 1), field.label, value => { field.label = value; mark(); }, 150);
    return node("fieldset", { className: "template-question" }, node("legend", { textContent: "Question " + (index + 1) }),
      node("div", { className: "form-grid" }, label,
        dropdown("Answer type", Object.entries(types), field.type, value => redraw(() => {
          field.type = value;
          if (!choices.has(value)) delete field.values;
        })),
        ...specific),
      button("Remove question", () => redraw(() => { delete item.fields[key]; })));
  }

  function itemEditor(section, item, index) {
    const fields = orderedFields(item);
    return details(item.id, item.label || "Item " + (index + 1), "template-item", !item.label,
      text("Item name", item.label, value => { item.label = value; mark(); }, 120),
      check("Show questions only when this item is selected", item.optional, value => { item.optional = value; mark(); }),
      check("Allow photo or PDF attachments", item.attachments, value => { item.attachments = value; mark(); }),
      ...fields.map(([key, field], i) => question(item, key, field, i)),
      node("div", { className: "cl-actions" },
        button("Add question", () => redraw(() => {
          item.fields[id()] = { label: "", type: "text", order: Math.max(0, ...fields.map(([, field]) => field.order || 0)) + 1 };
        })),
        button("Remove item", () => redraw(() => { section.items = section.items.filter(row => row !== item); }))));
  }

  function details(id, title, className, defaultOpen, ...children) {
    const group = node("details", { className, open: expanded.get(id) ?? defaultOpen },
      node("summary", { textContent: title }), ...children);
    group.dataset.templateGroup = id;
    return group;
  }

  function draw() {
    for (const group of body.querySelectorAll("[data-template-group]")) {
      expanded.set(group.dataset.templateGroup, group.open);
    }
    body.replaceChildren(
      node("h2", { textContent: draft.version ? "Edit " + draft.code : "New template" }),
      node("p", { className: "hint", textContent: "Publishing creates a version for new assignments. Existing assignments keep their template version." }),
      node("div", { className: "form-grid" },
        draft.version ? node("p", { textContent: draft.code + " · Version " + draft.version })
          : text("Checklist code", draft.code, value => { draft.code = value; mark(); }, 7),
        text("Template title", draft.title, value => { draft.title = value; mark(); }, 120)),
      ...draft.definition.sections.map((section, i) => details(section.id, section.name || "Section " + (i + 1),
        "template-section", !section.name || i === 0,
        text("Section name", section.name, value => { section.name = value; mark(); }, 100),
        check("Repeatable section", section.repeatable, value => { section.repeatable = value; mark(); }),
        ...section.items.map((item, index) => itemEditor(section, item, index)),
        node("div", { className: "cl-actions" },
          button("Add item", () => redraw(() => section.items.push(newItem()))),
          button("Remove section", () => redraw(() => {
            draft.definition.sections = draft.definition.sections.filter(row => row !== section);
          }))))),
      node("div", { className: "cl-actions" },
        button("Add section", () => redraw(() => draft.definition.sections.push(newSection()))),
        button("Publish template", publish, true),
        button("Back to templates", () => { if (root.canLeave()) return list(); })));
  }

  async function publish() {
    if (busy) return;
    busy = true;
    body.inert = true;
    try {
      const next = structuredClone(draft);
      validate(next);
      if (client) {
        const { error } = await client.rpc("portal_publish_checklist_template", {
          template_code: next.code, expected_version: next.version,
          template_title: next.title, template_definition: next.definition
        });
        if (error) throw error;
      } else {
        publishDemoTemplate(next);
      }
      await list();
      status.textContent = next.code + " version " + (next.version + 1) + " published.";
    } catch (failure) {
      status.textContent = failure.message;
      status.scrollIntoView({ block: "nearest" });
    } finally {
      body.inert = false;
      busy = false;
    }
  }

  root.canLeave = () => !busy && (!dirty || window.confirm("Discard unpublished template changes?"));
  root.hasUnsavedChanges = () => busy || dirty;
  await list();
}
