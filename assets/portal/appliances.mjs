const choice = (label, values, type = "select") => ({ label, values: values.split("|"), type });
const field = (label, type = "text") => ({ label, type });
const furniture = choice("Furniture source", "Off-the-shelf|Custom carpentry|Existing to retain");
const item = (id, label, fields = {}) => ({ id, label, fields });
const piece = (id, label, fields = {}) => item(id, label, { source: furniture, ...fields });
const bedroom = [
  item("mattress", "Mattress", { size: choice("Size", "Single|Super single|Queen|King|Super king|Custom") }),
  item("bed", "Bed frame", { source: choice("Bed frame source", "Off-the-shelf|Custom|Existing to retain") }),
  piece("desk", "Study desk"), piece("chair", "Study chair"), piece("vanity", "Vanity or dressing table"),
  piece("bedside", "Bedside table"), piece("wardrobe", "Wardrobe"),
  piece("bookshelf", "Bookshelf"), piece("drawers", "Chest of drawers")
];

export const roomTypes = {
  kitchen: { name: "Kitchen", items: [
    item("fridge", "Refrigerator", {
      installation: choice("Installation", "Built-in|Freestanding"),
      style: choice("Door style", "French door|Side-by-side|Top freezer|Bottom freezer|Single door")
    }),
    item("hob", "Hob", { type: choice("Type", "Ceramic|Induction|Gas|Hybrid") }),
    item("hood", "Hood", {
      type: choice("Type", "Telescopic|Chimney|Cassette|Slimline|Island"),
      ventilation: choice("Ventilation", "Recirculating|External ducting (subject to feasibility)")
    }),
    item("oven", "Oven", { installation: choice("Installation", "Built-in|Countertop") }),
    item("microwave", "Microwave", { installation: choice("Installation", "Built-in|Countertop") }),
    item("dishwasher", "Dishwasher", {
      installation: choice("Installation", "Built-in|Fully integrated|Semi-integrated|Freestanding|Countertop")
    }),
    item("dispenser", "Water dispenser", { connection: choice("Connection", "Inlet only|Inlet and outlet|No direct connection") }),
    item("sink", "Kitchen sink", { mount: choice("Mounting", "Top mount|Undermount|Flush mount") }),
    item("tap", "Kitchen tap", { supply: choice("Water supply", "Cold water only|Hot and cold water") }),
    item("wine", "Wine chiller"), item("coffee", "Coffee machine"), item("rice", "Rice cooker"),
    item("fryer", "Air fryer"), item("processor", "Ninja or Thermomix"), item("kettle", "Electric kettle"),
    item("small", "Other small appliances")
  ] },
  living: { name: "Living room", items: [
    piece("sofa", "Sofa", { type: choice("Type", "Two-seater|Three-seater|Four-seater|L-shaped|Modular|Recliner") }),
    item("tv", "Television", { size: field("Screen size (inches)", "number"), mount: choice("Mounting", "Wall mounted|On stand|Other") }),
    item("soundbar", "Soundbar"), item("subwoofer", "Subwoofer"), item("theatre", "Home theatre system"),
    item("gaming", "Gaming consoles", { systems: choice("Systems", "PlayStation|Xbox|Nintendo|Other", "multi") }),
    item("gaming-pc", "Gaming PC"), piece("console", "TV console"), piece("coffee-table", "Coffee table"),
    piece("side-table", "Side table"), piece("display", "Display cabinet"), item("projector", "Projector"),
    item("robot", "Robot vacuum and docking station"), item("purifier", "Air purifier")
  ] },
  dining: { name: "Dining room", items: [
    piece("table", "Dining table", {
      shape: choice("Shape", "Round|Rectangular|Square|Oval|Other"), seats: field("Seating capacity", "number")
    }),
    piece("bench", "Dining bench"), piece("sideboard", "Sideboard"), item("pendant", "Dining pendant or other light fitting")
  ] },
  master: { name: "Master bedroom", items: bedroom },
  bedroom: { name: "Common bedroom", items: bedroom },
  other: { name: "Other room", items: [] }
};

export function roomItems(type) {
  return [...(Object.hasOwn(roomTypes, type) ? roomTypes[type].items : []), item("fan", "Ceiling fan")];
}

export const sharedFields = {
  model: field("Brand and model"),
  width: field("Width (mm)", "number"),
  depth: field("Depth (mm)", "number"),
  height: field("Height (mm)", "number"),
  link: field("Product link", "url"),
  notes: field("Notes")
};
