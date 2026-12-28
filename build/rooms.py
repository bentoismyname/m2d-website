"""Room filters for the public portfolio. Keys refer to files, never gallery positions."""

ROOM_LABELS = {
    "living": "Living room",
    "kitchen": "Kitchen",
    "dining": "Dining area",
    "bedroom": "Bedroom",
    "bathroom": "Bathroom",
    "study": "Study & workspace",
    "entry": "Entry & hallway",
    "storage": "Carpentry & storage",
    "details": "Design details",
}

# Within each image folder, use the file number printed on the original JPG.
# The first tag is the card label. Extra tags let open-plan spaces match either room.
_PHOTOS = {
    "hotel": {
        "01": "bathroom", "02": "study storage", "03": "kitchen details",
        "04": "storage study", "05": "living",
    },
    "japandi": {
        "01": "living", "02": "living", "03": "dining", "04": "bathroom",
        "05": "dining", "06": "dining", "07": "living dining",
    },
    "serenity": {
        "01": "living", "02": "living entry", "03": "living storage",
        "04": "kitchen details", "05": "kitchen storage", "06": "living", "07": "kitchen",
    },
    "hozon": {
        "01": "dining", "02": "storage details", "03": "kitchen storage",
        "04": "entry storage", "05": "dining details", "06": "dining",
        "07": "entry storage", "08": "entry", "09": "kitchen storage", "10": "entry storage",
    },
    "urban": {
        "03": "bathroom", "04": "living", "05": "bathroom", "07": "entry kitchen",
        "09": "dining living", "11": "dining living", "12": "dining", "13": "bedroom", "14": "bedroom storage",
    },
    "chaseki": {
        "01": "living kitchen", "02": "details", "03": "study", "04": "living",
        "05": "kitchen living", "06": "bathroom", "07": "storage details",
        "08": "kitchen living", "09": "living kitchen",
    },
    "cantonment": {
        "01": "living", "02": "living storage", "03": "dining", "04": "bedroom storage",
        "05": "living", "06": "living storage", "07": "dining living", "08": "kitchen",
        "09": "bathroom", "10": "bedroom details", "11": "storage dining", "12": "living",
    },
    "westcoast": {
        "01": "dining living", "02": "dining living", "03": "storage living",
        "04": "dining storage", "05": "kitchen", "06": "bedroom", "07": "bedroom",
        "08": "bathroom", "09": "bathroom", "10": "kitchen details",
        "11": "living dining", "12": "dining living",
    },
    "punggol": {
        "01": "living", "02": "living", "03": "entry storage", "04": "entry living",
        "05": "dining entry", "06": "dining", "07": "entry storage", "08": "living",
        "09": "living", "10": "bedroom storage", "11": "bedroom details", "12": "bathroom",
    },
    "strathmore": {
        "01": "dining living", "02": "dining storage", "03": "dining", "04": "dining",
        "05": "living", "06": "dining entry", "07": "entry", "08": "bathroom",
        "09": "bathroom details", "10": "kitchen", "11": "dining", "12": "dining living",
    },
    "bedok": {
        "01": "kitchen", "02": "kitchen storage", "03": "kitchen dining",
        "04": "bathroom", "05": "bedroom", "06": "entry", "07": "entry storage",
        "08": "entry storage", "09": "entry storage", "10": "kitchen dining",
    },
    "aura": {
        "01": "details", "02": "bedroom", "03": "kitchen", "04": "kitchen storage",
        "05": "bedroom", "06": "details", "07": "details",
    },
    "solenne": {
        "01": "living", "02": "living", "03": "storage", "04": "storage details",
        "05": "kitchen storage", "06": "dining", "07": "dining entry",
        "08": "bathroom", "09": "bathroom details",
    },
    "vesper": {
        "01": "kitchen dining", "02": "dining", "03": "dining living", "04": "dining living",
        "05": "kitchen", "06": "kitchen", "07": "dining kitchen",
        "08": "entry storage", "09": "storage details", "10": "dining kitchen",
    },
    "cadence": {
        "01": "dining living", "02": "dining", "03": "dining", "04": "dining",
        "05": "dining details", "06": "living storage", "07": "living storage",
        "08": "living", "09": "bedroom", "10": "storage details",
        "11": "bathroom", "12": "bathroom",
    },
    "tessera": {
        "01": "dining", "02": "study bedroom storage", "03": "kitchen", "04": "living",
        "05": "living", "06": "living storage", "07": "dining", "08": "details",
        "09": "dining details", "10": "dining", "11": "living", "12": "bedroom",
        "13": "dining details",
    },
    "sienna-lounge": {
        "01": "living dining", "02": "living", "03": "dining details",
        "04": "living dining", "05": "living", "06": "dining living", "07": "living",
        "08": "living details", "09": "storage details", "10": "entry",
        "11": "entry storage", "12": "entry", "13": "bathroom details",
        "14": "details", "15": "kitchen", "16": "bedroom", "17": "bedroom details",
        "18": "bathroom",
    },
    "linen-cove": {
        "01": "living", "02": "living", "03": "living dining", "04": "entry storage",
        "05": "dining storage", "06": "living storage details", "07": "living",
        "08": "living", "09": "living", "10": "kitchen", "11": "bathroom",
        "12": "bathroom storage", "13": "bathroom", "14": "bathroom details",
        "15": "bathroom", "16": "bathroom", "17": "bathroom",
    },
    "quiet-passage": {
        "01": "entry dining", "02": "dining living", "03": "kitchen storage",
        "04": "kitchen", "05": "kitchen", "06": "entry storage", "07": "kitchen storage",
        "08": "entry", "09": "entry storage",
    },
}

# Start with a variety of spaces, one per home. Missing or unpublished picks drop out.
FEATURED = [
    "hotel/05", "hozon/03", "japandi/04", "chaseki/03", "urban/13", "strathmore/01",
    "bedok/01", "cantonment/01", "punggol/03", "westcoast/04", "serenity/07", "aura/02",
]
ROOM_COVERS = {f"assets/img/{stem}.jpg": i for i, stem in enumerate(FEATURED)}

# New, untagged CMS photos still appear in All rooms and in their own style.
PHOTO_ROOMS = {}
for folder, images in _PHOTOS.items():
    prefix = folder + "-" if folder in ("sienna-lounge", "linen-cove", "quiet-passage") else ""
    for number, tags in images.items():
        PHOTO_ROOMS[f"assets/img/{folder}/{prefix}{number}.jpg"] = tags.split()

# WebP file numbers are fixed even if the story is reordered.
for number, tags in {
    "01": "kitchen living", "02": "kitchen living", "03": "living details",
    "04": "living bedroom details", "05": "kitchen living", "06": "kitchen living",
    "07": "details kitchen", "08": "kitchen storage details", "09": "details",
    "10": "living kitchen", "11": "bedroom details", "12": "bedroom storage",
    "13": "living", "14": "kitchen living", "15": "bedroom",
}.items():
    PHOTO_ROOMS[f"assets/img/in-plain-sight/{number}.webp"] = tags.split()

# Back to Back. File numbers stay fixed if the gallery order changes.
for number, tags in {
    "01": "living dining",
    "02": "entry storage dining",
    "03": "dining details",
    "04": "kitchen entry",
    "05": "living dining",
    "06": "entry living storage",
    "07": "living dining storage",
    "08": "dining living",
    "09": "dining details",
    "10": "storage entry details",
    "11": "kitchen",
    "12": "kitchen details",
    "13": "kitchen storage",
    "14": "kitchen details",
    "15": "bedroom",
    "16": "bedroom details",
}.items():
    PHOTO_ROOMS[f"assets/img/back-to-back/{number}.webp"] = tags.split()
