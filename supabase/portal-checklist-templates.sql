-- Apply after portal-checklists.sql. Reapplying leaves published versions and answers intact.
begin;

create table if not exists public.portal_checklist_templates (
  code text not null check (code ~ '^CL-[0-9]{2,4}$'),
  version integer not null default 1 check (version > 0),
  title text not null check (length(btrim(title)) between 1 and 120),
  definition jsonb not null check (
    jsonb_typeof(definition->'sections') = 'array' and octet_length(definition::text) <= 262144
  ),
  published_at timestamptz not null default now(),
  published_by uuid,
  primary key (code, version)
);
alter table public.portal_checklist_templates enable row level security;
revoke all on public.portal_checklist_templates from anon, authenticated;
grant select on public.portal_checklist_templates to authenticated;
insert into public.portal_checklist_templates (code, title, definition)
values
  ('CL-02', 'Appliances & Fittings', '{"sections":[{"id":"kitchen","name":"Kitchen","repeatable":true,"items":[{"id":"fridge","label":"Refrigerator","fields":{"installation":{"label":"Installation","values":["Built-in","Freestanding"],"type":"select","order":0},"style":{"label":"Door style","values":["French door","Side-by-side","Top freezer","Bottom freezer","Single door"],"type":"select","order":1},"model":{"label":"Brand and model","type":"text","order":2},"width":{"label":"Width (mm)","type":"number","order":3},"depth":{"label":"Depth (mm)","type":"number","order":4},"height":{"label":"Height (mm)","type":"number","order":5},"link":{"label":"Product link","type":"url","order":6},"notes":{"label":"Notes","type":"text","order":7}},"optional":true,"attachments":true},{"id":"hob","label":"Hob","fields":{"type":{"label":"Type","values":["Ceramic","Induction","Gas","Hybrid"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"hood","label":"Hood","fields":{"type":{"label":"Type","values":["Telescopic","Chimney","Cassette","Slimline","Island"],"type":"select","order":0},"ventilation":{"label":"Ventilation","values":["Recirculating","External ducting (subject to feasibility)"],"type":"select","order":1},"model":{"label":"Brand and model","type":"text","order":2},"width":{"label":"Width (mm)","type":"number","order":3},"depth":{"label":"Depth (mm)","type":"number","order":4},"height":{"label":"Height (mm)","type":"number","order":5},"link":{"label":"Product link","type":"url","order":6},"notes":{"label":"Notes","type":"text","order":7}},"optional":true,"attachments":true},{"id":"oven","label":"Oven","fields":{"installation":{"label":"Installation","values":["Built-in","Countertop"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"microwave","label":"Microwave","fields":{"installation":{"label":"Installation","values":["Built-in","Countertop"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"dishwasher","label":"Dishwasher","fields":{"installation":{"label":"Installation","values":["Built-in","Fully integrated","Semi-integrated","Freestanding","Countertop"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"dispenser","label":"Water dispenser","fields":{"connection":{"label":"Connection","values":["Inlet only","Inlet and outlet","No direct connection"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"sink","label":"Kitchen sink","fields":{"mount":{"label":"Mounting","values":["Top mount","Undermount","Flush mount"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"tap","label":"Kitchen tap","fields":{"supply":{"label":"Water supply","values":["Cold water only","Hot and cold water"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"wine","label":"Wine chiller","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"coffee","label":"Coffee machine","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"rice","label":"Rice cooker","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"fryer","label":"Air fryer","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"processor","label":"Ninja or Thermomix","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"kettle","label":"Electric kettle","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"small","label":"Other small appliances","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"fan","label":"Ceiling fan","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true}]},{"id":"living","name":"Living room","repeatable":true,"items":[{"id":"sofa","label":"Sofa","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"type":{"label":"Type","values":["Two-seater","Three-seater","Four-seater","L-shaped","Modular","Recliner"],"type":"select","order":1},"model":{"label":"Brand and model","type":"text","order":2},"width":{"label":"Width (mm)","type":"number","order":3},"depth":{"label":"Depth (mm)","type":"number","order":4},"height":{"label":"Height (mm)","type":"number","order":5},"link":{"label":"Product link","type":"url","order":6},"notes":{"label":"Notes","type":"text","order":7}},"optional":true,"attachments":true},{"id":"tv","label":"Television","fields":{"size":{"label":"Screen size (inches)","type":"number","order":0},"mount":{"label":"Mounting","values":["Wall mounted","On stand","Other"],"type":"select","order":1},"model":{"label":"Brand and model","type":"text","order":2},"width":{"label":"Width (mm)","type":"number","order":3},"depth":{"label":"Depth (mm)","type":"number","order":4},"height":{"label":"Height (mm)","type":"number","order":5},"link":{"label":"Product link","type":"url","order":6},"notes":{"label":"Notes","type":"text","order":7}},"optional":true,"attachments":true},{"id":"soundbar","label":"Soundbar","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"subwoofer","label":"Subwoofer","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"theatre","label":"Home theatre system","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"gaming","label":"Gaming consoles","fields":{"systems":{"label":"Systems","values":["PlayStation","Xbox","Nintendo","Other"],"type":"multi","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"gaming-pc","label":"Gaming PC","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"console","label":"TV console","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"coffee-table","label":"Coffee table","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"side-table","label":"Side table","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"display","label":"Display cabinet","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"projector","label":"Projector","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"robot","label":"Robot vacuum and docking station","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"purifier","label":"Air purifier","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"fan","label":"Ceiling fan","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true}]},{"id":"dining","name":"Dining room","repeatable":true,"items":[{"id":"table","label":"Dining table","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"shape":{"label":"Shape","values":["Round","Rectangular","Square","Oval","Other"],"type":"select","order":1},"seats":{"label":"Seating capacity","type":"number","order":2},"model":{"label":"Brand and model","type":"text","order":3},"width":{"label":"Width (mm)","type":"number","order":4},"depth":{"label":"Depth (mm)","type":"number","order":5},"height":{"label":"Height (mm)","type":"number","order":6},"link":{"label":"Product link","type":"url","order":7},"notes":{"label":"Notes","type":"text","order":8}},"optional":true,"attachments":true},{"id":"bench","label":"Dining bench","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"sideboard","label":"Sideboard","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"pendant","label":"Dining pendant or other light fitting","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true},{"id":"fan","label":"Ceiling fan","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true}]},{"id":"master","name":"Master bedroom","repeatable":true,"items":[{"id":"mattress","label":"Mattress","fields":{"size":{"label":"Size","values":["Single","Super single","Queen","King","Super king","Custom"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"bed","label":"Bed frame","fields":{"source":{"label":"Bed frame source","values":["Off-the-shelf","Custom","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"desk","label":"Study desk","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"chair","label":"Study chair","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"vanity","label":"Vanity or dressing table","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"bedside","label":"Bedside table","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"wardrobe","label":"Wardrobe","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"bookshelf","label":"Bookshelf","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"drawers","label":"Chest of drawers","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"fan","label":"Ceiling fan","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true}]},{"id":"bedroom","name":"Common bedroom","repeatable":true,"items":[{"id":"mattress","label":"Mattress","fields":{"size":{"label":"Size","values":["Single","Super single","Queen","King","Super king","Custom"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"bed","label":"Bed frame","fields":{"source":{"label":"Bed frame source","values":["Off-the-shelf","Custom","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"desk","label":"Study desk","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"chair","label":"Study chair","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"vanity","label":"Vanity or dressing table","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"bedside","label":"Bedside table","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"wardrobe","label":"Wardrobe","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"bookshelf","label":"Bookshelf","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"drawers","label":"Chest of drawers","fields":{"source":{"label":"Furniture source","values":["Off-the-shelf","Custom carpentry","Existing to retain"],"type":"select","order":0},"model":{"label":"Brand and model","type":"text","order":1},"width":{"label":"Width (mm)","type":"number","order":2},"depth":{"label":"Depth (mm)","type":"number","order":3},"height":{"label":"Height (mm)","type":"number","order":4},"link":{"label":"Product link","type":"url","order":5},"notes":{"label":"Notes","type":"text","order":6}},"optional":true,"attachments":true},{"id":"fan","label":"Ceiling fan","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true}]},{"id":"other","name":"Other room","repeatable":true,"items":[{"id":"fan","label":"Ceiling fan","fields":{"model":{"label":"Brand and model","type":"text","order":0},"width":{"label":"Width (mm)","type":"number","order":1},"depth":{"label":"Depth (mm)","type":"number","order":2},"height":{"label":"Height (mm)","type":"number","order":3},"link":{"label":"Product link","type":"url","order":4},"notes":{"label":"Notes","type":"text","order":5}},"optional":true,"attachments":true}]}]}'),
  ('CL-01', 'Household lifestyle and design requirements', '{"sections":[{"id":"general","name":"Household lifestyle and design requirements","repeatable":false,"items":[{"id":"details","label":"Household lifestyle and design requirements","optional":false,"attachments":true,"fields":{"question-1":{"label":"Who will live in the home?","type":"text","order":0},"question-2":{"label":"What daily routines should the home support?","type":"text","order":1},"question-3":{"label":"Which design styles and finishes do you prefer?","type":"text","order":2},"question-4":{"label":"What are your priorities and accessibility needs?","type":"text","order":3}}}]}]}'),
  ('CL-03', 'Storage requirements', '{"sections":[{"id":"general","name":"Storage requirements","repeatable":false,"items":[{"id":"details","label":"Storage requirements","optional":false,"attachments":true,"fields":{"question-1":{"label":"Which rooms need storage?","type":"text","order":0},"question-2":{"label":"What needs to be stored and in what quantity?","type":"text","order":1},"question-3":{"label":"Which items need daily access?","type":"text","order":2},"question-4":{"label":"What storage should be retained?","type":"text","order":3}}}]}]}'),
  ('CL-04', 'Electrical and lighting requirements', '{"sections":[{"id":"general","name":"Electrical and lighting requirements","repeatable":false,"items":[{"id":"details","label":"Electrical and lighting requirements","optional":false,"attachments":true,"fields":{"question-1":{"label":"Where are additional outlets and switches needed?","type":"text","order":0},"question-2":{"label":"Which areas need task, ambient or accent lighting?","type":"text","order":1},"question-3":{"label":"Where are network and charging points needed?","type":"text","order":2},"question-4":{"label":"Which controls or dimmers are required?","type":"text","order":3}}}]}]}'),
  ('CL-05', 'Materials and finishes', '{"sections":[{"id":"general","name":"Materials and finishes","repeatable":false,"items":[{"id":"details","label":"Materials and finishes","optional":false,"attachments":true,"fields":{"question-1":{"label":"Which area or surface is being specified?","type":"text","order":0},"question-2":{"label":"What material, colour and finish are proposed?","type":"text","order":1},"question-3":{"label":"What is the supplier or sample reference?","type":"text","order":2},"question-4":{"label":"What alternatives need review?","type":"text","order":3}}}]}]}'),
  ('CL-06', 'Design confirmation', '{"sections":[{"id":"general","name":"Design confirmation","repeatable":false,"items":[{"id":"details","label":"Design confirmation","optional":false,"attachments":true,"fields":{"question-1":{"label":"Which drawing or design revision are you reviewing?","type":"text","order":0},"question-2":{"label":"Which decisions are confirmed?","type":"text","order":1},"question-3":{"label":"What changes are requested?","type":"text","order":2},"question-4":{"label":"Which decisions are still open?","type":"text","order":3}}}]}]}'),
  ('CL-07', 'Pre-renovation readiness and permits', '{"sections":[{"id":"general","name":"Pre-renovation readiness and permits","repeatable":false,"items":[{"id":"details","label":"Pre-renovation readiness and permits","optional":false,"attachments":true,"fields":{"question-1":{"label":"Which permits or approvals apply?","type":"text","order":0},"question-2":{"label":"What is the permit reference and status?","type":"text","order":1},"question-3":{"label":"When can site access begin?","type":"text","order":2},"question-4":{"label":"What readiness items are outstanding?","type":"text","order":3}}}]}]}'),
  ('CL-08', 'Renovation work inspection', '{"sections":[{"id":"general","name":"Renovation work inspection","repeatable":false,"items":[{"id":"details","label":"Renovation work inspection","optional":false,"attachments":true,"fields":{"question-1":{"label":"Which area and work stage were inspected?","type":"text","order":0},"question-2":{"label":"What work was accepted?","type":"text","order":1},"question-3":{"label":"Which issues require corrective work?","type":"text","order":2},"question-4":{"label":"Who is responsible and when is reinspection due?","type":"text","order":3}}}]}]}'),
  ('CL-09', 'Carpentry quality inspection', '{"sections":[{"id":"general","name":"Carpentry quality inspection","repeatable":false,"items":[{"id":"details","label":"Carpentry quality inspection","optional":false,"attachments":true,"fields":{"question-1":{"label":"Which unit or installation was inspected?","type":"text","order":0},"question-2":{"label":"What did you observe about alignment, hardware and finishes?","type":"text","order":1},"question-3":{"label":"Which defects require correction?","type":"text","order":2},"question-4":{"label":"When should the repairs be rechecked?","type":"text","order":3}}}]}]}'),
  ('CL-10', 'Handover and defects inspection', '{"sections":[{"id":"general","name":"Handover and defects inspection","repeatable":false,"items":[{"id":"details","label":"Handover and defects inspection","optional":false,"attachments":true,"fields":{"question-1":{"label":"What was handed over?","type":"text","order":0},"question-2":{"label":"Which defects were identified and where?","type":"text","order":1},"question-3":{"label":"Who is responsible for rectification?","type":"text","order":2},"question-4":{"label":"What is the agreed completion date?","type":"text","order":3}}}]}]}'),
  ('CL-11', 'Home maintenance', '{"sections":[{"id":"general","name":"Home maintenance","repeatable":false,"items":[{"id":"details","label":"Home maintenance","optional":false,"attachments":true,"fields":{"question-1":{"label":"Which item or finish needs maintenance?","type":"text","order":0},"question-2":{"label":"What care instructions apply?","type":"text","order":1},"question-3":{"label":"How often is maintenance needed?","type":"text","order":2},"question-4":{"label":"Which supplier or service contact is relevant?","type":"text","order":3}}}]}]}'),
  ('CL-12', 'Warranty and after-sales', '{"sections":[{"id":"general","name":"Warranty and after-sales","repeatable":false,"items":[{"id":"details","label":"Warranty and after-sales","optional":false,"attachments":true,"fields":{"question-1":{"label":"Which item is affected and where?","type":"text","order":0},"question-2":{"label":"What issue did you notice and when?","type":"text","order":1},"question-3":{"label":"What warranty or invoice reference applies?","type":"text","order":2},"question-4":{"label":"What resolution are you requesting?","type":"text","order":3}}}]}]}')
on conflict (code, version) do nothing;

alter table public.portal_checklist_revisions add column if not exists template_version integer not null default 1;
do $$
begin
  if not exists (select 1 from pg_constraint
      where conrelid = 'public.portal_checklist_revisions'::regclass and conname = 'portal_revision_template') then
    alter table public.portal_checklist_revisions add constraint portal_revision_template
      foreign key (checklist, template_version) references public.portal_checklist_templates(code, version);
  end if;
end;
$$;

drop policy if exists "read portal checklist templates" on public.portal_checklist_templates;
create policy "read portal checklist templates" on public.portal_checklist_templates
  for select to authenticated using (
    public.portal_is_staff() or exists (
      select 1 from public.portal_checklist_revisions r
      where r.checklist = portal_checklist_templates.code
        and r.template_version = portal_checklist_templates.version
    )
  );

create or replace function public.portal_publish_checklist_template(
  template_code text, expected_version integer, template_title text, template_definition jsonb
) returns public.portal_checklist_templates
language plpgsql security definer set search_path = '' as $$
declare
  latest integer;
  published public.portal_checklist_templates;
  section jsonb;
  item jsonb;
  question record;
  source jsonb;
begin
  if auth.uid() is null or public.portal_is_admin() is not true then
    raise exception 'Only administrators may publish checklist templates' using errcode = '42501';
  end if;
  if template_code is null or template_code !~ '^CL-[0-9]{2,4}$' then
    raise exception 'Use a checklist code like CL-13';
  end if;
  if jsonb_typeof(template_definition->'sections') is distinct from 'array' then
    raise exception 'A template needs at least one section';
  end if;
  if jsonb_array_length(template_definition->'sections') not between 1 and 100
    or exists (
      select 1 from jsonb_array_elements(template_definition->'sections') as entry
      where jsonb_typeof(entry) is distinct from 'object'
        or coalesce(entry->>'id', '') !~ '^[a-z0-9-]{1,64}$'
        or length(coalesce(btrim(entry->>'name'), '')) not between 1 and 100
        or jsonb_typeof(entry->'repeatable') is distinct from 'boolean'
        or jsonb_typeof(entry->'items') is distinct from 'array'
    ) then
    raise exception 'Invalid checklist sections';
  end if;
  if exists (
    select 1 from jsonb_array_elements(template_definition->'sections') as entry
    group by entry->>'id' having count(*) > 1
  ) then
    raise exception 'Section IDs must be unique';
  end if;
  for section in select value from jsonb_array_elements(template_definition->'sections') loop
    if jsonb_array_length(section->'items') = 0 or exists (
      select 1 from jsonb_array_elements(section->'items') as entry
      group by entry->>'id' having count(*) > 1
    ) then
      raise exception 'Each section needs items with unique IDs';
    end if;
    for item in select value from jsonb_array_elements(section->'items') loop
      if jsonb_typeof(item) is distinct from 'object'
        or coalesce(item->>'id', '') !~ '^[a-z0-9-]{1,64}$'
        or length(coalesce(btrim(item->>'label'), '')) not between 1 and 120
        or jsonb_typeof(item->'optional') is distinct from 'boolean'
        or jsonb_typeof(item->'attachments') is distinct from 'boolean'
        or jsonb_typeof(item->'fields') is distinct from 'object' then
        raise exception 'Invalid checklist item';
      end if;
      if item->'fields' = '{}'::jsonb and item->'attachments' = 'false'::jsonb then
        raise exception 'Add questions or enable attachments for each item';
      end if;
      for question in select * from jsonb_each(item->'fields') loop
        if question.key !~ '^[a-z0-9-]{1,64}$' or question.key in ('required', 'files', 'constructor', 'prototype')
          or jsonb_typeof(question.value) is distinct from 'object'
          or length(coalesce(btrim(question.value->>'label'), '')) not between 1 and 150
          or coalesce(question.value->>'type', '') not in ('text', 'number', 'url', 'select', 'multi') then
          raise exception 'Invalid checklist question';
        end if;
        if question.value->>'type' in ('select', 'multi') then
          if jsonb_typeof(question.value->'values') is distinct from 'array' then
            raise exception 'Choice questions need options';
          end if;
          if jsonb_array_length(question.value->'values') < 2 or exists (
            select 1 from jsonb_array_elements(question.value->'values') as options(value)
            where jsonb_typeof(value) is distinct from 'string' or length(btrim(value #>> '{}')) = 0
          ) then
            raise exception 'Choice questions need at least two nonempty options';
          end if;
        end if;
        if question.value ? 'when' then
          source := item->'fields'->(question.value->'when'->>'field');
          if source is null or source ? 'when'
            or coalesce(source->>'type', '') not in ('select', 'multi')
            or (source->'values' ? (question.value->'when'->>'equals')) is not true then
            raise exception 'Display conditions must refer to an option in an unconditional choice question';
          end if;
        end if;
      end loop;
    end loop;
  end loop;
  perform pg_advisory_xact_lock(hashtextextended('m2d-checklist-template:' || template_code, 0));
  select coalesce(max(t.version), 0) into latest from public.portal_checklist_templates t where t.code = template_code;
  if latest is distinct from expected_version then
    raise exception 'This template was published in another session. Reopen the latest version before editing.';
  end if;
  insert into public.portal_checklist_templates (code, version, title, definition, published_by)
    values (template_code, latest + 1, btrim(template_title), template_definition, auth.uid())
    returning * into published;
  return published;
end;
$$;

revoke all on function public.portal_publish_checklist_template(text, integer, text, jsonb) from public;
grant execute on function public.portal_publish_checklist_template(text, integer, text, jsonb) to authenticated;

create or replace function public.portal_checklist_catalog(project uuid default null)
returns table (code text, title text, version integer, status text)
language sql stable security invoker set search_path = '' as $$
  with assigned as (
    select distinct on (r.checklist) r.checklist, r.template_version, r.status
      from public.portal_checklist_revisions r
      where r.project_id = project
      order by r.checklist, r.revision desc
  ), latest as (
    select distinct on (t.code) t.code, t.version
      from public.portal_checklist_templates t
      order by t.code, t.version desc
  )
  select t.code, t.title, t.version, a.status
    from latest l
    left join assigned a on a.checklist = l.code
    join public.portal_checklist_templates t
      on t.code = l.code and t.version = coalesce(a.template_version, l.version)
    where a.checklist is not null or (public.portal_is_staff() and (
      project is null or exists (select 1 from public.projects p where p.id = project and public.portal_can_edit(p))
    ))
    order by t.code;
$$;

revoke all on function public.portal_checklist_catalog(uuid) from public;
grant execute on function public.portal_checklist_catalog(uuid) to authenticated;

create or replace function public.portal_write_checklist(
  project uuid, checklist_code text, expected integer, operation text,
  next_answers jsonb default null, note text default ''
) returns public.portal_checklist_revisions
language plpgsql security definer set search_path = '' as $$
declare
  p public.projects;
  previous public.portal_checklist_revisions;
  result public.portal_checklist_revisions;
  next_status text;
  template public.portal_checklist_templates;
begin
  select * into p from public.projects where id = project for update;
  if auth.uid() is null or p.id is null or public.portal_can_view(p) is not true then
    raise exception 'Project access required' using errcode = '42501';
  end if;

  select * into previous from public.portal_checklist_revisions
    where project_id = project and checklist = checklist_code order by revision desc limit 1;
  if expected is distinct from coalesce(previous.revision, 0) then
    raise exception 'The checklist changed in another session. Reload it before saving.';
  end if;

  select * into template from public.portal_checklist_templates t
    where t.code = checklist_code and (previous.template_version is null or t.version = previous.template_version)
    order by t.version desc limit 1;
  if template.version is null then raise exception 'Unknown checklist template'; end if;

  case operation
    when 'assign' then
      if previous.revision is not null or public.portal_can_edit(p) is not true then
        raise exception 'Only assigned staff can assign a new checklist' using errcode = '42501';
      end if;
      if next_answers ? 'template_version'
        and next_answers->'template_version' is distinct from to_jsonb(template.version) then
        raise exception 'A new template version was published. Return to My checklists and reopen the template.';
      end if;
      next_answers := jsonb_build_object(
        'version', case when checklist_code = 'CL-02' and template.version = 1 then '2.0' else template.version::text end,
        'rooms', coalesce((
          select jsonb_agg(jsonb_build_object('id', gen_random_uuid(), 'type', section->>'id',
            'name', section->>'name', 'items', '{}'::jsonb) order by position)
          from jsonb_array_elements(template.definition->'sections') with ordinality as sections(section, position)
          where section->'repeatable' = 'false'::jsonb
        ), '[]'::jsonb)
      );
      next_status := 'draft';
    when 'save', 'submit' then
      if previous.status is null or previous.status not in ('draft', 'changes_requested') then
        raise exception 'This checklist is not open for editing';
      end if;
      if operation = 'submit' then
        if jsonb_typeof(next_answers->'rooms') is distinct from 'array' then
          raise exception 'Add a section before submitting';
        end if;
        if jsonb_array_length(next_answers->'rooms') = 0 then
          raise exception 'Add a section before submitting';
        end if;
        next_status := 'submitted';
      else
        next_status := previous.status;
      end if;
    when 'request_changes', 'verify' then
      if previous.status is distinct from 'submitted' or public.portal_can_edit(p) is not true then
        raise exception 'Only assigned staff can review a submitted checklist' using errcode = '42501';
      end if;
      if operation = 'request_changes' and coalesce(btrim(note), '') = '' then
        raise exception 'Enter a review note explaining the requested changes';
      end if;
      next_answers := previous.answers;
      next_status := case when operation = 'verify' then 'verified' else 'changes_requested' end;
    else
      raise exception 'Unknown checklist operation';
  end case;

  if jsonb_typeof(next_answers) is distinct from 'object'
    or jsonb_typeof(next_answers->'rooms') is distinct from 'array'
    or octet_length(next_answers::text) > 524288
    or length(coalesce(note, '')) > 4000 then
    raise exception 'Invalid checklist content';
  end if;

  if jsonb_array_length(next_answers->'rooms') > 100
    or exists (
      select 1 from jsonb_array_elements(next_answers->'rooms') as room
      where jsonb_typeof(room) is distinct from 'object'
        or coalesce(room->>'id', '') !~ '^[0-9a-f-]{36}$'
        or not exists (select 1 from jsonb_array_elements(template.definition->'sections') as section
                       where section->>'id' = room->>'type')
        or length(coalesce(room->>'name', '')) not between 1 and 100
        or jsonb_typeof(room->'items') is distinct from 'object'
    ) then
    raise exception 'Invalid checklist rooms';
  end if;

  if exists (
    select 1 from jsonb_array_elements(next_answers->'rooms') as room
    group by room->>'id' having count(*) > 1
  ) or exists (
    select 1 from jsonb_array_elements(template.definition->'sections') as section
    where section->'repeatable' = 'false'::jsonb and (
      select count(*) from jsonb_array_elements(next_answers->'rooms') as room
      where room->>'type' = section->>'id'
    ) <> 1
  ) then
    raise exception 'Checklist section instances do not match the assigned template';
  end if;

  insert into public.portal_checklist_revisions
    (project_id, checklist, revision, status, answers, review_note, created_by, template_version)
  values
    (project, checklist_code, coalesce(previous.revision, 0) + 1, next_status,
     next_answers, case when operation in ('request_changes', 'verify')
       then coalesce(note, '') else coalesce(previous.review_note, '') end, auth.uid(), template.version)
  returning * into result;
  return result;
end;
$$;
revoke all on function public.portal_write_checklist(uuid, text, integer, text, jsonb, text) from public;
grant execute on function public.portal_write_checklist(uuid, text, integer, text, jsonb, text) to authenticated;

-- Qualify the Storage column inside the project lookup: projects also has a name.
drop policy if exists "view checklist attachments" on storage.objects;
create policy "view checklist attachments" on storage.objects for select to authenticated
  using (bucket_id = 'checklist-files' and exists (
    select 1 from public.projects p
    where p.id::text = (storage.foldername(storage.objects.name))[1] and public.portal_can_view(p)
  ));

-- New attachments are scoped to an assignment; legacy CL-02 objects keep their paths.
drop policy if exists "attach to editable checklist" on storage.objects;
create policy "attach to editable checklist" on storage.objects for insert to authenticated
  with check (bucket_id = 'checklist-files' and exists (
    select 1 from public.portal_checklist_revisions r
    where r.project_id::text = (storage.foldername(storage.objects.name))[1]
      and r.checklist = (storage.foldername(storage.objects.name))[2]
      and r.status in ('draft', 'changes_requested')
      and r.revision = (
        select max(latest.revision) from public.portal_checklist_revisions latest
        where latest.project_id = r.project_id and latest.checklist = r.checklist
      )
  ));
commit;
