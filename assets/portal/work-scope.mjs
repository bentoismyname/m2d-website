// Stage IDs are stored with project schedules and photo paths. Keep existing IDs stable.
const core = (id, name, ...parts) => [id, name, parts, true];
const option = (id, name, ...parts) => [id, name, parts, false];

export const PHASES = [
  ["prelim", "Preliminaries", [
    core("design", "Design & quotation"),
    core("permits", "Permits & approvals"),
    option("site-survey", "Site survey & condition record", "Verify site dimensions and levels", "Photograph existing finishes and defects", "Locate services and access panels", "Record items to retain"),
    option("site-mobilisation", "Site mobilisation & protection", "Confirm access and delivery route", "Protect lift and common areas", "Protect retained finishes and fixtures", "Confirm waste and housekeeping arrangements"),
    option("procurement", "Samples & long-lead orders", "Approve samples and finishes", "Confirm appliance and fixture specifications", "Confirm lead times and delivery dates", "Log approved substitutions")
  ]],
  ["foundation", "Foundation works", [
    core("hacking", "Hacking & demolition", "Mark authorised removal and retained areas", "Confirm affected services isolated", "Remove finishes and fixtures in scope", "Clear and dispose of debris", "Inspect exposed substrate and openings"),
    option("strip-out", "Salvage & strip-out", "Label retained hardware and appliances", "Remove reusable fixtures", "Store and protect salvaged items", "Record condition and location"),
    option("structural", "Structural works & inspections", "Verify approved drawings and scope", "Coordinate required qualified-person inspections", "Record inspection findings and approvals", "Confirm release for follow-on work"),
    option("damp-treatment", "Damp, mould & leak remediation", "Document affected areas", "Confirm source addressed", "Check substrate dry and sound", "Record before and after condition"),
    option("layout", "Set-out, levels & floor falls", "Mark room lines and openings", "Confirm finished floor levels", "Check drainage falls and thresholds", "Confirm cabinet and equipment clearances"),
    core("me", "M&E works", "Aircon", "Electricals", "Plumbing"),
    option("electrical-rough-in", "Electrical first fix", "Confirm lighting and socket set-out", "Coordinate distribution board and circuits", "Confirm conduit and cable routes", "Photograph concealed routes before closure", "Record electrical checks"),
    option("plumbing-rough-in", "Water supply & plumbing first fix", "Confirm hot and cold points", "Confirm heater and appliance connections", "Check isolation valve and service access", "Record pressure and leak checks", "Photograph concealed pipes"),
    option("drainage", "Waste, drainage & floor traps", "Confirm drain and trap locations", "Check access for maintenance", "Check falls and discharge", "Record water-flow checks"),
    option("aircon-rough-in", "Air-conditioning first fix", "Confirm indoor and outdoor unit locations", "Confirm refrigerant, condensate and control routes", "Check drain fall and maintenance access", "Record concealed routes before closure"),
    option("low-voltage", "Data, AV & security first fix", "Confirm fibre and router position", "Set out network and TV points", "Coordinate speaker and camera wiring", "Label and photograph cable routes"),
    option("gas", "Gas service coordination", "Confirm appliance and outlet location", "Coordinate licensed installer", "Confirm accessible isolation", "Record installer checks and documentation"),
    option("ventilation", "Mechanical ventilation & ductwork", "Confirm extraction and discharge points", "Coordinate duct routes and ceiling clearances", "Check access for servicing", "Record ducting before closure"),
    option("concealed-inspection", "Concealed-service inspection", "Photograph installation before closure", "Verify service routes against drawings", "Confirm access panels and shut-off points", "Record inspection and approval"),
    core("plaster", "Plastering of walls", "Check background and repairs", "Check straightness and corners", "Check surface before finishing"),
    core("ceiling", "False ceiling & partition works", "Confirm framing and backing locations", "Coordinate light, vent and access openings", "Confirm required acoustic or moisture-rated boards", "Inspect concealed work before closure", "Check joints, levels and alignment"),
    option("insulation", "Acoustic & thermal treatment", "Confirm specified insulation and areas", "Check perimeter seals and penetrations", "Photograph work before closure", "Inspect finished continuity"),
    core("wet", "Masonry, waterproofing & tiling", "Check substrate and set-out", "Confirm wet-area falls", "Record waterproofing inspection and water test", "Check tile lines, joints and transitions"),
    option("masonry", "Masonry, kerbs & screed", "Confirm levels and floor build-up", "Check kerbs and thresholds", "Check openings and floor falls", "Inspect before finishes"),
    option("waterproofing", "Wet-area waterproofing & water test", "Inspect substrate, upstands and penetrations", "Record membrane installation", "Record ponding test where required", "Confirm release before tiling"),
    option("tiling", "Wall & floor tiling", "Approve tile layout and cuts", "Check slope and drain alignment", "Check lippage, grout and movement joints", "Protect finished tiling"),
    option("flooring-prep", "Subfloor preparation", "Check flatness and moisture", "Repair cracks and loose areas", "Confirm underlay and transitions", "Release for floor installation"),
    option("flooring", "Timber, vinyl & other dry flooring", "Approve layout and transitions", "Check movement gaps and trims", "Inspect finish and protect floor"),
    core("paint", "Painting works", "Approve colour samples", "Check substrate and primer", "Inspect coverage and cut lines", "Record areas for final touch-up")
  ]],
  ["fittings", "Fittings", [
    core("windows", "Windows", "Measurement", "Installation", "Check operation, locking and seals", "Check drainage and safety hardware"),
    option("grilles", "Window grilles, mesh & restrictors", "Confirm layout and finish", "Check fixings and clearances", "Check operation and access"),
    core("maindoor", "Main door, frame & gate", "Measurement", "Installation", "Confirm approved door, frame and gate specifications", "Check frame alignment and fixings", "Check clearances, latch and hardware"),
    core("doors", "Internal doors, door frames & hardware", "Measurement", "Installation", "Check openings and finished floor levels", "Confirm frame materials, finishes and seals", "Check frame plumb, squareness and fixings", "Check swing, gaps and stops", "Check locks, handles and privacy releases"),
    option("locks", "Digital locks & access hardware", "Confirm door, gate and lock compatibility", "Pair credentials and check emergency access", "Test mechanical override and handover"),
    core("carpentry", "Carpentry works", "Measurement", "Confirm shop drawings and finishes", "Review fabrication", "Installation", "Check alignment, hardware and service access", "Confirm appliance ventilation and clearances"),
    option("kitchen-cabinetry", "Kitchen & pantry cabinetry", "Check carcass levels and anchoring", "Check drawer, hinge and pull-out operation", "Confirm sink, bin and appliance clearances", "Check seals at wet zones and service access"),
    option("wardrobes", "Wardrobes & bedroom storage", "Check internal clearances and divisions", "Check lighting, hinges and tracks", "Check door alignment and drawer travel"),
    option("vanity", "Bathroom vanity & mirror cabinet", "Check cabinet fixing and basin height", "Check protection at wet interfaces", "Confirm trap and isolation access", "Check mirror and integrated lighting"),
    core("stone", "Stone, worktops & splashbacks", "Measurement", "Confirm slab or surface sample and joints", "Installation", "Check cut-outs, edges and support", "Check seals and protect surface"),
    core("glass", "Glass works", "Measurement", "Confirm glass and hardware specifications", "Installation", "Check clearances, seals and operation"),
    option("shower-screens", "Shower screens & bathroom glazing", "Check door swing and clearances", "Check profiles and seals", "Run water check", "Check hardware and handover care"),
    core("fittings", "Lights, sanitaryware & appliance installation", "Confirm approved fittings and appliances delivered", "Install light fittings and test switching", "Install sanitaryware and check for leaks and drainage", "Fit and connect appliances and check operation", "Record installation defects and commissioning results"),
    option("electrical-second-fix", "Switches, sockets & electrical second fix", "Match faceplates and locations to schedule", "Check fixed appliance connections", "Confirm circuit labels and test records", "Check cover plates and finishes"),
    option("lighting", "Lighting, dimmers & LED strips", "Check fittings and colour temperatures", "Check switching groups and dimmer compatibility", "Check accessible drivers", "Test lighting scenes and controls"),
    option("fans", "Ceiling fans & exhaust fans", "Confirm secure mounting and clearances", "Test speed and vibration", "Test switches, remotes and extraction"),
    option("sanitary", "Sanitaryware, taps & bath accessories", "Check WC, basins and shower fittings", "Check water pressure and leaks", "Check traps, seals and drainage", "Check mounting of rails and accessories"),
    option("water-heaters", "Water heaters & pumps", "Confirm model and installed position", "Confirm isolator and servicing access", "Test operation and record readings"),
    option("appliance-install", "Kitchen & laundry appliances", "Check appliance models and cut-outs", "Check ventilation and required clearances", "Connect water, waste, power or gas in scope", "Run manufacturer start-up checks", "Record serial numbers and manuals"),
    option("aircon-install", "Air-conditioning installation & commissioning", "Check mounting and access", "Test cooling and condensate drainage", "Check remotes and controls", "Record commissioning and warranty"),
    option("window-treatments", "Curtains, blinds & tracks", "Confirm measurement and opening clearances", "Install tracks and hardware", "Check travel and stops", "Test motor and remote where fitted"),
    option("smart-home", "Network, AV & smart-home equipment", "Connect devices and label ports", "Test network coverage and controls", "Confirm client account ownership", "Record handover instructions"),
    option("handrails", "Handrail works", "Confirm locations, materials and finish", "Check set-out, clearances and backing", "Install handrails, brackets and end caps", "Inspect alignment, fixings, rigidity and finish"),
    option("fixtures", "Decorative fixtures, shelves & mirrors", "Confirm set-out and mounting", "Check fixings and load guidance", "Check alignment and finish"),
    option("loose-furniture", "Loose furniture & furnishings", "Check delivery condition and specification", "Assemble and position", "Check access, clearances and damage")
  ]],
  ["finishing", "Finishing", [
    option("trims", "Skirting, trims & transitions", "Check mitres and joints", "Check floor transitions and movement gaps", "Seal and touch up as specified"),
    option("sealant", "Sealant, grout & caulking", "Check joints in wet and dry areas", "Check seals at counters and fixtures", "Inspect grout and repair chips"),
    option("touch-up", "Final touch-ups & paint correction", "Check under installed lighting", "Repair scuffs, pinholes and exposed edges", "Check colour consistency and cut lines", "Record completed touch-ups"),
    option("commissioning", "Whole-home testing & commissioning", "Check electrical and lighting operation", "Check water flow, leaks and drainage", "Check ventilation and air-conditioning", "Check appliance and equipment operation", "Record outstanding tests"),
    option("site-rectification", "Quality inspection & defects rectification", "Walk every room and log defects", "Assign owners and dates", "Record rectification evidence", "Reinspect and close completed defects"),
    option("protection-removal", "Protection removal & site reinstatement", "Remove temporary protection", "Check common areas and retained finishes", "Remove tools and debris", "Record site reinstatement"),
    core("clean", "Final cleaning", "Clear construction dust", "Clean joinery, glazing and fittings", "Clean floors and wet areas", "Check traps, filters and access panels", "Complete final walkthrough"),
    option("handover-pack", "Handover documents & warranties", "Compile approved and as-built drawings", "Collect inspection and commissioning records", "Collect manuals, warranties and serial numbers", "Prepare maintenance and service contacts"),
    core("handover", "Handover", "Walk the project with the homeowner", "Demonstrate installed systems", "Return keys, remotes and access cards", "Record acceptance and any open items"),
    option("post-handover", "Post-handover follow-up", "Agree dates for remaining items", "Check rectification and acceptance", "Confirm warranty contact and next service dates")
  ]]
];

export function selectedWork(phases, selected, existing = []) {
  const ids = new Set(existing.map(stage => stage.id));
  return phases.flatMap(([phase, , entries]) => entries
    .filter(([id]) => selected.has(id) && !ids.has(id))
    .map(([id, name, parts]) => ({ phase, id, name, parts })));
}

export function insertWork(phases, existing, additions) {
  const stages = [...existing];
  for (const [phase, , entries] of phases) {
    const order = new Map(entries.map(([id], index) => [id, index]));
    for (const stage of additions.filter(entry => entry.phase === phase)) {
      const next = stages.findIndex(entry => entry.phase === phase && order.get(entry.id) > order.get(stage.id));
      const last = stages.findLastIndex(entry => entry.phase === phase);
      stages.splice(next >= 0 ? next : last >= 0 ? last + 1 : stages.length, 0, stage);
    }
  }
  return stages;
}
