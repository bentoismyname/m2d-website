"""Public renovation services and their clean URL slugs."""

BTO_SLUG = "bto-interior-design"
FLEXI_SLUG = "2-room-flexi-renovation"
FLEXI_PATH = f"{BTO_SLUG}/{FLEXI_SLUG}"
FLEXI_KITCHEN_GUIDE = "2-room-flexi-kitchen-design"
FLEXI_STORAGE_GUIDE = "2-room-flexi-storage-ideas"
FLEXI_KEY_COLLECTION_GUIDE = "2-room-flexi-key-collection-renovation-checklist"

FLEXI_PROJECT_VIDEOS = {
    "hotel-at-home": "https://www.youtube.com/watch?v=qZxBEMZ4Q_k",
    "sienna-lounge": "https://www.youtube.com/watch?v=V_uxxEhO0s8",
    "quiet-passage": "https://www.youtube.com/watch?v=4_4Cxiz2JME",
}

FLEXI = {
    "heading": "2-Room Flexi Renovation",
    "description": "Explore 2-room Flexi renovation in Singapore with M2D Interior. Compare two completed homes, kitchen layouts and built-in storage made in our own workshop.",
    "intro": "How do you want to use your 2-room Flexi flat at the busiest time of day? At M2D Interior, we plan your kitchen, storage and lighting around that routine, then make the built-ins in our own workshop in Singapore.",
    "image": "assets/img/aura/02.jpg",
    "sections": [
        ("Start with your flat’s floor plan", "HDB brochures show examples with 36 and 46 sqm of internal floor area. Check your own floor plan and measure the flat before choosing furniture or cabinet depths. We look at door swings, appliance clearances and the routes you use most often."),
        ("Make room for the routines that matter", "Decide where you will eat, work and relax before fixing the furniture layout. If your plan has a flexible area, we can help you choose whether to use it for dining, a study or occasional guests."),
        ("Build storage where you use it", "Plan kitchen storage around what you cook and wardrobe storage around what you wear. We design the built-ins alongside lighting and power points so each part works with the layout."),
    ],
    "planning": "Bring your HDB floor plan, any selected finishes and a rough budget. Tell us whether you need space to work from home, host guests or move around more comfortably. We can discuss where to invest in carpentry and what is worth retaining.",
    "projects": ("aura", "sienna-lounge", "hotel-at-home", "quiet-passage"),
    "guide": "2-room-flexi-interior-design-ideas",
    "project_notes": {
        "quiet-passage": "A 48 sqm 2-room BTO with a living-area wardrobe that conceals the bedroom door.",
        "sienna-lounge": "A 490 sq ft 2-room Flexi with a curved tiled counter, a flush-panelled hallway and layered lighting.",
        "aura": "A 48 sqm 2-room Flexi project in Sengkang, with a curved counter, a narrow kitchen lined with flush cabinetry and a wall that doubles as a projector screen.",
        "hotel-at-home": "A compact 2-room BTO in Anchorvale, with different ceiling heights to define the shared spaces and layered lighting for the living room and bedroom.",
    },
}


SERVICES = {
    BTO_SLUG: {
        "name": "BTO renovation",
        "heading": "BTO Interior Design & Renovation",
        "description": "Plan your BTO renovation in Singapore with M2 Decor. Explore practical layouts, finishes and in-house carpentry for 2-room Flexi and 3- to 5-room HDB flats.",
        "summary": "Plan your first home around daily routines, storage and the finishes you want to live with.",
        "intro": "From key collection to handover, M2 Decor plans and renovates BTO flats in Singapore with one design and build team and our own carpentry workshop.",
        "image": "assets/img/serenity/06.jpg",
        "sections": [
            ("3-room BTO", "Make a compact layout work harder with full-height storage, a dining area sized for your household and clear paths between rooms."),
            ("4-room BTO", "Plan the living and dining rooms together, then decide where you need a work area, more kitchen preparation space or storage near the entrance."),
            ("5-room BTO", "Use the extra floor area to create distinct zones for hosting, study and family time. Plan lighting and electrical points around how each zone will be used."),
        ],
        "planning": "Bring your floor plan and let us know which finishes and fittings come with your flat. We can plan what to retain, where to put your renovation budget and how the design and site work fit around key collection.",
        "projects": ("embrace-serenity", "nimbus"),
        "guide": "5-room-bto-interior-design-ideas-that-balance-space-style-and-function",
    },
    "hdb-resale-renovation": {
        "name": "HDB resale renovation",
        "heading": "HDB Resale Renovation",
        "description": "Renovate your resale HDB flat in Singapore with M2 Decor. Plan what to retain, update the layout and integrate custom carpentry with one design and build team.",
        "summary": "Decide what to keep, what to repair and how to adapt an existing flat to your household.",
        "intro": "M2 Decor renovates resale HDB flats in Singapore. We assess the existing home, plan the changes with you and coordinate the site work and in-house carpentry.",
        "image": "assets/img/bedok/01.jpg",
        "sections": [
            ("Assess what’s already there", "Start with a walkthrough to discuss the condition of existing floors, wiring, plumbing and built-ins. Identify what can be retained and where repairs or replacement may be needed."),
            ("Plan the layout and scope", "Review how you’ll use the kitchen, bathrooms and bedrooms. We can assess proposed hacking and discuss approvals before the scope and schedule are finalised."),
            ("Design storage around the flat", "Plan new cabinetry around the existing structure and service points. Our workshop makes built-ins to suit the layout, from kitchen cabinets to wardrobes and entry storage."),
        ],
        "planning": "Share the floor plan, photos of the existing flat and your target move-in date. A site visit helps us discuss what to keep and sequence the work before you commit to a renovation scope.",
        "projects": ("rattan", "sonata", "linen-cove"),
        "project_notes": {
            "linen-cove": "A 1,370 sq ft HDB Executive Apartment at Edgefield Plains, with rounded timber joinery and a recessed coffee counter beside the dining area.",
        },
        "guide": "what-goes-into-a-4-room-hdb-resale-renovation",
    },
    "condo-interior-design": {
        "name": "Condo renovation",
        "heading": "Condo Interior Design & Renovation",
        "description": "Plan your condo renovation in Singapore with M2 Decor. Explore practical layouts, finishes and in-house carpentry for compact condos and family homes.",
        "summary": "Make better use of your condo’s floor plan with space planning, tailored storage and finishes.",
        "intro": "M2 Decor designs and renovates condos in Singapore, from compact apartments to larger family homes. Our design and build team plans the layout, coordinates site work and makes custom carpentry in our own workshop.",
        "image": "assets/img/chaseki/09.jpg",
        "sections": [
            ("Compact condos", "Keep circulation clear, and use fitted storage around awkward corners or structural columns. Plan furniture dimensions early so the living and dining areas can work together."),
            ("Family condos", "Define zones for cooking, dining, work and quiet time. Position lighting and power points around those routines and plan storage where it’s used."),
            ("New and resale condos", "For a new condo, review which developer finishes and fittings suit your plans. For a resale unit, assess the existing kitchen, bathrooms and built-ins to decide which items to keep or replace."),
        ],
        "planning": "Bring your floor plan and the condo management’s renovation guidelines to your consultation. We can use them to plan the scope, account for access and work-hour restrictions, and discuss the sequence of your renovation.",
        "projects": ("tessera", "chaseki", "japandi-spirit", "urban-fusion"),
        "guide": "small-condo-design-tips-furniture-strategies-storage-solutions-and-visual-flow",
    },
    "landed-interior-design": {
        "name": "Landed house renovation",
        "heading": "Landed House Renovation",
        "description": "Plan your landed house renovation in Singapore with M2 Decor. Explore interior design, layout changes and in-house carpentry for terrace and semi-detached homes.",
        "summary": "Plan room layouts, finishes and custom carpentry across the floors of your terrace, semi-detached or detached home.",
        "intro": "M2 Decor designs and renovates landed house interiors in Singapore. Our design and build team plans spaces across floors, coordinates interior works and makes custom carpentry in our own workshop.",
        "image": "assets/img/blog/f2da98c335.jpg",
        "sections": [
            ("Terrace houses", "Plan the route from the entrance to the kitchen and back of the house. In a narrow terrace, lighting, furniture placement and built-in storage can define each room while keeping a clear path through the home."),
            ("Semi-detached and detached houses", "Plan shared and private spaces across floors. Start with daily routines, then decide how the stairs, hallways and entrances should connect the kitchen, family rooms and bedrooms."),
            ("Renovating an older landed home", "Assess the existing finishes, electrical and plumbing layouts, and built-ins before deciding what to retain. Floor area, site condition, the number of rooms and the extent of layout changes will shape the quote and timeline."),
        ],
        "planning": "Share floor plans for each level, photos of the existing house and your priorities. At the consultation we can discuss the scope, from finishes and carpentry to a whole-home interior renovation, and identify items that need a separate assessment.",
        "projects": (),
        "guide": "5-zoning-tips-for-narrow-terrace-house-designs",
    },
}
