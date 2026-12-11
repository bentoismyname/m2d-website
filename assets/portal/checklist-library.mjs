import { roomTypes, roomItems, sharedFields } from "./appliances.mjs";

const orderFields = fields => Object.fromEntries(Object.entries(fields).map(([key, field], order) => [key, { ...field, order }]));

const section = (name, prompts) => ({ id: "general", name, repeatable: false, items: [{
  id: "details", label: name, optional: false, attachments: true,
  fields: Object.fromEntries(prompts.map((label, index) => ["question-" + (index + 1), { label, type: "text", order: index }]))
}] });

const starters = [
  ["CL-01", "Household lifestyle and design requirements", ["Who will live in the home?", "What daily routines should the home support?", "Which design styles and finishes do you prefer?", "What are your priorities and accessibility needs?"]],
  ["CL-03", "Storage requirements", ["Which rooms need storage?", "What needs to be stored and in what quantity?", "Which items need daily access?", "What storage should be retained?"]],
  ["CL-04", "Electrical and lighting requirements", ["Where are additional outlets and switches needed?", "Which areas need task, ambient or accent lighting?", "Where are network and charging points needed?", "Which controls or dimmers are required?"]],
  ["CL-05", "Materials and finishes", ["Which area or surface is being specified?", "What material, colour and finish are proposed?", "What is the supplier or sample reference?", "What alternatives need review?"]],
  ["CL-06", "Design confirmation", ["Which drawing or design revision are you reviewing?", "Which decisions are confirmed?", "What changes are requested?", "Which decisions are still open?"]],
  ["CL-07", "Pre-renovation readiness and permits", ["Which permits or approvals apply?", "What is the permit reference and status?", "When can site access begin?", "What readiness items are outstanding?"]],
  ["CL-08", "Renovation work inspection", ["Which area and work stage were inspected?", "What work was accepted?", "Which issues require corrective work?", "Who is responsible and when is reinspection due?"]],
  ["CL-09", "Carpentry quality inspection", ["Which unit or installation was inspected?", "What did you observe about alignment, hardware and finishes?", "Which defects require correction?", "When should the repairs be rechecked?"]],
  ["CL-10", "Handover and defects inspection", ["What was handed over?", "Which defects were identified and where?", "Who is responsible for rectification?", "What is the agreed completion date?"]],
  ["CL-11", "Home maintenance", ["Which item or finish needs maintenance?", "What care instructions apply?", "How often is maintenance needed?", "Which supplier or service contact is relevant?"]],
  ["CL-12", "Warranty and after-sales", ["Which item is affected and where?", "What issue did you notice and when?", "What warranty or invoice reference applies?", "What resolution are you requesting?"]]
];

export const initialTemplates = [{
  code: "CL-02", title: "Appliances & Fittings", version: 1,
  definition: { sections: Object.entries(roomTypes).map(([id, room]) => ({
    id, name: room.name, repeatable: true,
    items: roomItems(id).map(item => ({
      ...item, optional: true, attachments: true, fields: orderFields({ ...item.fields, ...sharedFields })
    }))
  })) }
}, ...starters.map(([code, title, prompts]) => ({ code, title, version: 1, definition: { sections: [section(title, prompts)] } }))];

export function initialAnswers(template) {
  return {
    version: template.code === "CL-02" && template.version === 1 ? "2.0" : String(template.version),
    rooms: template.definition.sections.filter(section => !section.repeatable).map(section => ({
      id: crypto.randomUUID(), type: section.id, name: section.name, items: {}
    }))
  };
}

export function visibleField(field, answers) {
  if (!field.when) return true;
  const actual = answers[field.when.field];
  return Array.isArray(actual) ? actual.includes(field.when.equals) : actual === field.when.equals;
}

const demoKey = "m2d-checklist-demo-templates";
export function demoTemplates() {
  return [...JSON.parse(localStorage.getItem(demoKey) || "[]"), ...initialTemplates];
}

export function publishDemoTemplate(template) {
  const entries = JSON.parse(localStorage.getItem(demoKey) || "[]");
  const latest = demoTemplates().find(row => row.code === template.code)?.version || 0;
  if (latest !== template.version) throw new Error("This template has changed. Reopen the latest version.");
  const published = { ...template, version: latest + 1 };
  localStorage.setItem(demoKey, JSON.stringify([published, ...entries]));
  return published;
}

export function orderedFields(item) {
  return Object.entries(item.fields).sort(([, a], [, b]) => (a.order ?? 0) - (b.order ?? 0));
}
