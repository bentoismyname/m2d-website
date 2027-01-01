#!/usr/bin/env python3
"""Build the M2D static site.

Content comes from build/content.py (the defaults) with build/cms.json laid over it when it exists.
cms.json is written by build/pull_cms.py from Supabase (the /admin/ CMS), so whatever is edited in the
CMS wins, and anything the CMS has never touched keeps its value from content.py.

    python3 build/build.py
"""
import os, json, re, html, sys, time, datetime, struct, base64, hashlib
from urllib.parse import quote
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content as C
from flexi_layouts import layout_library
from renovation import BTO_SLUG, FLEXI, FLEXI_KEY_COLLECTION_GUIDE, FLEXI_KITCHEN_GUIDE, FLEXI_PATH, FLEXI_PROJECT_VIDEOS, FLEXI_STORAGE_GUIDE, SERVICES

THREE_BEDROOM_GUIDE = "three-bedroom-condo-family-layout"
TWO_BEDROOM_STUDY_GUIDE = "two-bedroom-plus-study-condo-layout"
CONDO_STUDY_GUIDE = "one-bedroom-plus-study-condo-layout"
DUAL_KEY_GUIDE = "dual-key-condo-renovation-singapore"
from press import PRESS as _PRESS, AWARDS as _AWARDS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = html.escape
VER = str(int(time.time()))  # cache-bust css/js on every build
PUBLIC_ORIGIN = C.SITE["url"].rstrip("/")
BUDGET_GUIDE = "renovation-budget-singapore"
FLEXI_DINING_GUIDE = "2-room-flexi-dining-counter-or-table"
SG_TODAY = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)).date().isoformat()

# ============================ CONTENT MODEL ============================
# Fixed-size lists: the page layout is built around exactly this many items.
FIXED = {"stats": 3, "services": 4, "process": 4, "divisions": 4}
LAYOUTS = ("collage", "reveal", "horizontal", "editorial")

def _img_alt(tag):
    m = re.search(r'src="([^"]+)"', tag); a = re.search(r'alt="([^"]*)"', tag)
    return (m.group(1) if m else ""), html.unescape(a.group(1) if a else "")

def _defaults():
    site = {k: v for k, v in C.SITE.items() if k not in ("name", "short", "phone_raw")}
    press = []
    for kind, rows in (("press", _PRESS), ("award", _AWARDS)):
        for key, tag in rows:
            src, alt = _img_alt(tag); press.append(dict(name=alt, img=src, kind=kind))
    return dict(
        site=site, copy=dict(C.COPY), photos=dict(C.PHOTOS),
        stats=[dict(n=n, label=l, suffix=s) for n, l, s in C.STATS],
        services=[dict(line1=c["line1"], line2=c["line2"], sub=c["sub"].replace("<br>", "\n"), text=c["text"], img=c["img"], hover=c["hover"]) for c in C.SERVICE_COLS],
        team=[dict(name=t["name"], role=t["role"], group=t.get("group", "core"), img=t["img"], lede=t["lede"], bio=t["bio"],
                   link=C.SITE.get(t["link_key"], "") if t.get("link_key") else "", link_label=t.get("link_label", "")) for t in C.TEAM],
        story=[dict(year=s["year"], title=s["title"], img=s.get("img", ""), wide=s.get("wide", False), text=s["text"]) for s in C.STORY],
        reviews=[dict(name=n, role=r, text=q) for n, r, q in C.REVIEWS],
        process=[dict(n=n, title=t, items=list(items)) for n, t, items in C.PROCESS],
        faq_home=[dict(q=q, a=a) for q, a in C.FAQ_HOME],
        faq_about=[dict(q=q, a=a) for q, a in C.FAQ_ABOUT],
        ig=[dict(img=i) for i in C.IG_ITEMS],
        videos=[dict(id=v["id"], title=v["title"], text=v["text"]) for v in C.VIDEOS],
        work_photos=[dict(img=p, caption=c) for p, c in C.WORK_PHOTOS],
        press=press,
        divisions=[dict(name=n) for n, c in C.DIVISIONS],
    )

def _default_projects():
    out = []
    for i, p in enumerate(C.PROJECTS):
        caps = C.PROJECT_CAPTIONS.get(p["slug"], {})
        out.append(dict(
            slug=p["slug"], name=p["name"], place=p["place"], year=p["year"], type=p["type"], area=p["area"], rooms=p["rooms"],
            tagline=p["tagline"], paras=list(p["paras"]), credits=[dict(k=k, v=v) for k, v in p["credits"]],
            layout=C.PROJECT_LAYOUT.get(p["slug"], "editorial"),
            images=[dict(src=f'assets/img/{p["folder"]}/{n}.jpg', caption=caps.get(n, "")) for n in p["gallery"]],
            cover=p["cover"], portrait=p["portrait"], home=i < 6, enabled=True, tone=C.PROJECT_TONE.get(p["slug"], "")))
    return out

def _default_posts():
    rows = json.load(open(os.path.join(ROOT, "build", "posts.json"), encoding="utf-8"))
    return [dict(slug=p["slug"], title=p["title"], desc=p["desc"], date=p["date"], cover=p.get("cover", ""), body=p["body"],
                 words=p.get("words"), status="published", cats=p.get("cats", []), seo_title="", seo_desc="") for p in rows]

def _words(body):
    return len(re.sub(r"<[^>]+>", " ", body or "").split())

def _slug(s):
    s = str(s or "").strip()
    if re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", s): return s          # already a clean web address: keep it exactly
    return re.sub(r"[^a-z0-9]+", "-", s.lower().replace("&", " and ")).strip("-")[:90]

with open(os.path.join(ROOT, "build", "after-hours.json"), encoding="utf-8") as story_file:
    AFTER_HOURS = json.load(story_file)

with open(os.path.join(ROOT, "build", "high-ground.json"), encoding="utf-8") as story_file:
    HIGH_GROUND = json.load(story_file)

with open(os.path.join(ROOT, "build", "in-plain-sight.json"), encoding="utf-8") as story_file:
    IN_PLAIN_SIGHT = json.load(story_file)

with open(os.path.join(ROOT, "build", "back-to-back.json"), encoding="utf-8") as story_file:
    BACK_TO_BACK = json.load(story_file)

def load_content():
    d, projects, posts = _defaults(), _default_projects(), _default_posts()
    path = os.path.join(ROOT, "build", "cms.json")
    if os.path.exists(path):
        cms = json.load(open(path, encoding="utf-8"))
        for k, v in (cms.get("content") or {}).items():
            if k in ("site", "copy", "photos") and isinstance(v, dict):
                d[k].update({kk: vv for kk, vv in v.items() if vv is not None})
            elif k in d and isinstance(v, list):
                if k in FIXED:   # keep the layout's item count: missing items fall back to the defaults
                    v = [v[i] if i < len(v) and v[i] else d[k][i] for i in range(FIXED[k])]
                d[k] = v
        # Retire the old division copy even when a published CMS snapshot still contains it.
        for key in ("services.title", "services.lede", "seo.desc.services"):
            if re.search(r"four|\bworkshop\b", d["copy"][key], re.I):
                d["copy"][key] = C.COPY[key]
        for key in ("seo.desc.home", "seo.desc.about", "seo.desc.portfolio", "seo.desc.blog", "seo.desc.contact", "seo.desc.services"):
            if not str(d["copy"][key]).strip() or d["copy"][key] == C.COPY["seo.default_desc"]:
                d["copy"][key] = C.COPY[key]
        if re.match(r"^(?:three|four) divisions", d["copy"]["services.title"], re.I):
            d["copy"]["services.title"] = C.COPY["services.title"]
        if d["copy"]["about.ph_title"] == "Our design philosophy":
            d["copy"]["about.ph_title"] = C.COPY["about.ph_title"]
        for story in d["story"]:
            if re.search(r"four divisions|interior design workshop", story.get("title", "") + " " + story.get("text", ""), re.I):
                story.update(title=C.STORY[-1]["title"], text=C.STORY[-1]["text"])
        if isinstance(cms.get("projects"), list):
            cms_projects = cms["projects"]
            cms_slugs = {_slug(project.get("slug") or project.get("name")) for project in cms_projects}
            local_projects = ("sienna-lounge", "linen-cove", "quiet-passage")
            projects = [*cms_projects, *(project for project in projects
                                        if project["slug"] in local_projects and project["slug"] not in cms_slugs)]
        if isinstance(cms.get("posts"), list):
            cms_posts = cms["posts"]
            cms_slugs = {_slug(post.get("slug") or post.get("title")) for post in cms_posts}
            local_guides = ("2-room-bto-concealed-bedroom-door", "2-room-flexi-projector-or-tv", BUDGET_GUIDE, FLEXI["guide"], FLEXI_KITCHEN_GUIDE, FLEXI_STORAGE_GUIDE, FLEXI_KEY_COLLECTION_GUIDE, FLEXI_DINING_GUIDE, DUAL_KEY_GUIDE, CONDO_STUDY_GUIDE, TWO_BEDROOM_STUDY_GUIDE, THREE_BEDROOM_GUIDE)
            posts = [*cms_posts, *(post for post in posts if post["slug"] in local_guides and post["slug"] not in cms_slugs)]
    if not any(item.get("slug") == "after-hours" for item in projects):
        projects.insert(0, AFTER_HOURS["project"])
    if not any(item.get("slug") == "high-ground" for item in projects):
        projects.insert(0, HIGH_GROUND["project"])
    if not any(item.get("slug") == "in-plain-sight" for item in projects):
        projects.insert(0, IN_PLAIN_SIGHT["project"])
    if not any(item.get("slug") == "back-to-back" for item in projects):
        projects.insert(0, BACK_TO_BACK["project"])
    d["copy"]["portfolio.issue"] = d["copy"].get("portfolio.issue", "").replace("2022–2026", "2020–2026")
    # projects: tidy up, drop hidden ones and any without photos
    tessera = next(p for p in C.PROJECTS if p["slug"] == "tessera")
    clean = []
    built_in_captions = {
        (p["slug"], photo["src"]): photo["caption"]
        for p in _default_projects()
        for photo in p["images"]
        if photo["caption"]
    }
    for p in projects:
        imgs = [i if isinstance(i, dict) else dict(src=i, caption="") for i in (p.get("images") or [])]
        imgs = [i for i in imgs if i.get("src")]
        if not imgs or p.get("enabled") is False: continue
        slug = _slug(p.get("slug") or p.get("name")) or "project"
        if p.get("design_style") is None:
            p["design_style"] = C.PROJECT_STYLES.get(slug, "")
        q = dict(p, images=imgs, slug=slug)
        q["images"] = [
            dict(photo, caption=photo.get("caption") or built_in_captions.get((q["slug"], photo["src"].lstrip("/")), ""))
            for photo in imgs
        ]
        for k in ("name", "place", "year", "type", "area", "rooms", "tagline"): q[k] = str(p.get(k) or "")
        if q["slug"] == "tessera":
            for key in ("type", "area", "rooms"):
                q[key] = q[key] or tessera[key]
            if q["tagline"] in ("", "A grid of timber panels wraps the dining room, where a glass-block counter catches the light and a long bench invites you to stay."):
                q["tagline"] = tessera["tagline"]
        q["paras"] = [x for x in (p.get("paras") or []) if str(x).strip()] or [q["tagline"] or q["name"]]
        q["credits"] = [c if isinstance(c, dict) else dict(k=c[0], v=c[1]) for c in (p.get("credits") or [])]
        q["layout"] = p.get("layout") if p.get("layout") in LAYOUTS else "editorial"
        q["cover"] = p.get("cover") or imgs[0]["src"]
        # Keep the 480px dining shot in the story and use the full-size angle for the cover.
        if slug == "urban-fusion" and q["cover"].lstrip("/") == "assets/img/urban/11.jpg":
            q["cover"] = "assets/img/urban/09.jpg"
        q["portrait"] = p.get("portrait") or imgs[min(1, len(imgs) - 1)]["src"]
        clean.append(q)
    # posts: only published ones whose date has come (Singapore time), newest first
    live = []
    for p in posts:
        if (p.get("status") or "published") != "published": continue
        if str(p.get("date") or "") > SG_TODAY: continue
        q = dict(p); q["slug"] = _slug(p.get("slug") or p.get("title")) or "post"
        q["words"] = int(p.get("words") or 0) or _words(p.get("body"))
        q["desc"] = p.get("desc") or ""; q["cover"] = p.get("cover") or ""; q["cats"] = p.get("cats") or []
        live.append(q)
    live.sort(key=lambda p: str(p.get("date") or ""), reverse=True)
    d["site"]["phone_raw"] = re.sub(r"\D", "", d["site"].get("phone", "")) or C.SITE["phone_raw"]
    return d, clean, live, projects, posts

D, PROJ, POSTS, ALL_PROJECTS, ALL_POSTS = load_content()
SITE, COPY, PHOTOS = D["site"], D["copy"], D["photos"]
NAV = C.NAV
DIV_COLOURS = [c for n, c in C.DIVISIONS]
SVC_COLOURS = [c["colour"] for c in C.SERVICE_COLS]
# Keep the Workshop slot in the CMS so it can be restored with its existing content.
WORKSHOP_COLOUR = next(c["colour"] for c in C.SERVICE_COLS if c["key"] == "workshop")
RATIOS = json.load(open(os.path.join(ROOT, "build", "ratios.json")))

# ---------- text and photo helpers ----------
def TX(s): return E(str(s or "")).replace("\n", "<br>")          # plain text, line breaks kept
def T(k): return TX(COPY.get(k, ""))
def LINES(k): return [E(x) for x in str(COPY.get(k, "")).split("\n") if x.strip()]
def U(path, r=""):                                                 # a photo path relative to the page
    path = str(path or "")
    return path if re.match(r"^(https?:|data:|/)", path) else r + path
def P(k, r=""): return U(PHOTOS.get(k, ""), r)

def thumb(path):
    m = re.match(r"^assets/img/([^/]+)/(\d+)\.jpg$", path or "")
    if m and os.path.exists(os.path.join(ROOT, f"assets/img/thumb/{m.group(1)}-{m.group(2)}.jpg")): return f"assets/img/thumb/{m.group(1)}-{m.group(2)}.jpg"
    m = re.match(r"^assets/img/cms/([^/]+)$", path or "")
    if m and os.path.exists(os.path.join(ROOT, f"assets/img/cms/thumb/{m.group(1)}")): return f"assets/img/cms/thumb/{m.group(1)}"
    return path

def _dims(fp):
    """Width and height of a local JPEG / PNG / WebP without any image library."""
    try:
        with open(fp, "rb") as f: b = f.read(65536 * 4)
        if b[:8] == b"\x89PNG\r\n\x1a\n": return struct.unpack(">II", b[16:24])
        if b[:4] == b"RIFF" and b[8:12] == b"WEBP":
            if b[12:16] == b"VP8X": return 1 + int.from_bytes(b[24:27], "little"), 1 + int.from_bytes(b[27:30], "little")
            if b[12:16] == b"VP8 ": w, h = struct.unpack("<HH", b[26:30]); return w & 0x3FFF, h & 0x3FFF
            if b[12:16] == b"VP8L": bits = int.from_bytes(b[21:25], "little"); return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
        if b[:2] == b"\xff\xd8":
            i = 2
            while i < len(b) - 9:
                if b[i] != 0xFF: i += 1; continue
                mk = b[i + 1]
                if mk in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                    h, w = struct.unpack(">HH", b[i + 5:i + 9]); return w, h
                i += 2 + struct.unpack(">H", b[i + 2:i + 4])[0]
    except Exception:
        pass
    return None

def ratio(path):
    m = re.match(r"^assets/img/([^/]+)/(\d+)\.jpg$", path or "")
    if m and f"{m.group(1)}/{m.group(2)}" in RATIOS: return RATIOS[f"{m.group(1)}/{m.group(2)}"]
    d = _dims(os.path.join(ROOT, path)) if path and not re.match(r"^(https?:|data:|/)", path) else None
    return round(d[0] / d[1], 4) if d and d[1] else 1.33

ICON_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7 17L17 7M8 7h9v9"/></svg>'
ICON_DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 4v16m0 0l-6-6m6 6l6-6"/></svg>'
ICON_IG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.2.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.2.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2-.1-1.2-.1-1.6-.1-4.8s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4 1.2-.1 1.6-.1 4.8-.1M12 0C8.7 0 8.3 0 7.1.1 5.8.1 4.9.3 4.1.6c-.8.3-1.5.7-2.1 1.4C1.3 2.6.9 3.3.6 4.1.3 4.9.1 5.8.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.1 1.3.3 2.2.6 2.9.3.8.7 1.5 1.4 2.1.6.7 1.3 1.1 2.1 1.4.8.3 1.6.5 2.9.6 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c1.3-.1 2.2-.3 2.9-.6.8-.3 1.5-.7 2.1-1.4.7-.6 1.1-1.3 1.4-2.1.3-.8.5-1.6.6-2.9.1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.1-1.3-.3-2.2-.6-2.9-.3-.8-.7-1.5-1.4-2.1C21.4 1.3 20.7.9 19.9.6 19.1.3 18.2.1 16.9.1 15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 100 12.4 6.2 6.2 0 000-12.4zM12 16a4 4 0 110-8 4 4 0 010 8zm6.4-11.8a1.4 1.4 0 100 2.9 1.4 1.4 0 000-2.9z"/></svg>'
ICON_FB = '<svg viewBox="0 0 24 24"><path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.7V4.4c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5V14h2.7v8h3.3z"/></svg>'
ICON_TT = '<svg viewBox="0 0 24 24"><path d="M16.6 5.8c-1-.7-1.6-1.8-1.6-3h-3.2v13.1a2.7 2.7 0 11-2.7-2.8c.3 0 .6 0 .8.1V9.9a6 6 0 00-.8-.1 6 6 0 106 6V9.3a7.5 7.5 0 004.4 1.4V7.5c-1.1 0-2.1-.6-2.9-1.7z"/></svg>'
ICON_YT = '<svg viewBox="0 0 24 24"><path d="M23 7.2c-.3-1-1-1.8-2-2C19.2 4.7 12 4.7 12 4.7s-7.2 0-9 .5c-1 .3-1.8 1-2 2C.5 9 .5 12 .5 12s0 3 .5 4.8c.3 1 1 1.8 2 2 1.8.5 9 .5 9 .5s7.2 0 9-.5c1-.3 1.8-1 2-2 .5-1.8.5-4.8.5-4.8s0-3-.5-4.8zM9.7 15.1V8.9l6 3.1-6 3.1z"/></svg>'
ICON_WA = '<svg viewBox="0 0 24 24"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.3 5L2 22l5.2-1.4c1.4.8 3.1 1.2 4.8 1.2 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.3c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 013.7 12 8.3 8.3 0 1112 20.3z"/></svg>'
ICON_USER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="8.2" r="3.7"/><path d="M4.6 20c.5-3.7 3.5-5.9 7.4-5.9s6.9 2.2 7.4 5.9"/></svg>'
ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg>'
ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6L6 18"/></svg>'
ICON_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 5l-7 7 7 7"/></svg>'
ICON_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5l7 7-7 7"/></svg>'
GOOGLE_LOGO = '<span class="rv__g"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>Google</span>'
STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l3 7 7.5.6-5.7 4.9 1.8 7.3L12 18l-6.6 3.8 1.8-7.3L1.5 9.6 9 9z"/></svg>'

def business_json_ld():
    address = {"@type": "PostalAddress", "streetAddress": SITE["address"], "addressCountry": "SG"}
    singapore_address = re.fullmatch(r"(.+?),?\s+Singapore\s+(\d{6})", SITE["address"].strip(), re.I | re.S)
    if singapore_address:
        address.update(streetAddress=singapore_address[1].rstrip(", "), addressLocality="Singapore",
                       postalCode=singapore_address[2])

    data = {
        "@context": "https://schema.org",
        "@type": "HomeAndConstructionBusiness",
        "@id": f"{PUBLIC_ORIGIN}/#business",
        "name": "M2 Decor Pte Ltd",
        "alternateName": C.SITE["name"],
        "url": f"{PUBLIC_ORIGIN}/",
        "logo": f"{PUBLIC_ORIGIN}/assets/img/logo.png",
        "telephone": f"+{SITE['phone_raw']}",
        "email": SITE["email"],
        "address": address,
        "hasMap": SITE["google_reviews"],
        "sameAs": [SITE[key] for key in ("instagram", "facebook", "tiktok", "youtube") if SITE.get(key)],
    }
    hours = SITE.get("hours", "").split("\n", 1)[0].lower()
    if re.fullmatch(r"mon\s*[-–—]\s*sat,?\s+10\s*am\s*[-–—]\s*7\s*pm", hours.strip()):
        data["openingHoursSpecification"] = {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            "opens": "10:00:00",
            "closes": "19:00:00",
        }

    payload = json.dumps(data, ensure_ascii=False).replace("<", r"\u003c")
    return f'<script type="application/ld+json">{payload}</script>'


# ============================ MY FAVOURITES ============================
ICON_HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5 3.9 12.6C-2.1 6.4 6.5-.8 12 5.8c5.5-6.6 14.1.6 8.1 6.8Z"/></svg>'


def favourite_key(project, photo=""):
    # Short, URL-safe references to public items. Sorting the gallery or editing
    # a caption should never change which image a saved link points to.
    identity = project["slug"] + "\n" + photo.lstrip("/")
    digest = hashlib.sha256(identity.encode("utf-8")).digest()
    return base64.urlsafe_b64encode(digest[:6]).decode("ascii")


def save_project(p, labelled=False):
    kind = "fav-project" if labelled else "fav-pin"
    label = '<span>Save project</span>' if labelled else ""
    return (f'<button class="fav-toggle {kind}" type="button" hidden data-save="{favourite_key(p)}" '
            f'data-item="{E(p["name"])}" aria-pressed="false">{ICON_HEART}{label}</button>')


def gallery_sources(project):
    """Match the viewer order and show repeated covers only once."""
    sources = [image["src"] for image in project["images"]]
    if project["layout"] in ("editorial", "collage"):
        sources.insert(0, project["cover"])
    return list(dict.fromkeys(sources))


def favourites_data(*, details=False):
    """Share only published projects. The enquiry page needs IDs, names and photo numbers."""
    homes = []
    used = set()
    for p in PROJ:
        key = favourite_key(p)
        home = dict(id=key, name=p["name"], photos=[])
        if details:
            home.update(url=f'projects/{p["slug"]}', image=thumb(p["cover"]),
                        info=[v for v in (p["type"].replace("Residential · ", ""), p["area"]) if v and v != "TBC"])
        for number, source in enumerate(gallery_sources(p), 1):
            photo = dict(id=favourite_key(p, source), number=number)
            if details:
                photo.update(image=thumb(source))
            home["photos"].append(photo)
        for entry in [home, *home["photos"]]:
            if entry["id"] in used:
                raise ValueError(f'Duplicate favourite reference in {p["slug"]}')
            used.add(entry["id"])
        homes.append(home)
    data = json.dumps(homes, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    return f'<script type="application/json" id="favourites-data">{data}</script>'


def photo_note_option(*, enquiry=False):
    extra = ('<details hidden><summary>Review notes</summary><p></p></details>' if enquiry else
             '<small>For WhatsApp and enquiries. Copied links leave notes out.</small>')
    return f'''<div class="fav-share-notes" hidden>
      <label><input type="checkbox" autocomplete="off"><span>Include photo notes</span></label>
      {extra}
    </div>'''


def favourites_page():
    body = f'''
<section class="favs container" aria-labelledby="fav-title">
  <div class="favs__heading">
    <div>
      <a class="fav-back" href="portfolio.html">{ICON_L} Portfolio</a>
      <h1 id="fav-title"><span>My favourites</span><i>.</i></h1>
    </div>
    <p class="favs__note"><span>Saved in this browser only.</span>
      <a class="favs__friend" target="_blank" rel="noopener" hidden>Share with a friend on WhatsApp ↗</a>
    </p>
  </div>
  <noscript>Enable JavaScript to save and view favourites.</noscript>
  <div class="favs__empty" hidden>
    <img src="assets/img/hozon/01.jpg" alt="">
    <div>
      <h2>Start your shortlist</h2>
      <p>Tap the heart on a project or photo to save it here. No sign-in needed.</p>
      <a class="btn" href="portfolio.html">Browse projects {ICON_ARROW}</a>
    </div>
  </div>
  <div class="favs__tools" hidden>
    <div class="favs__counts"></div>
    <div class="favs__actions">
      <button class="fav-action fav-copy" type="button">Copy link</button>
      <a class="fav-action fav-enquire" href="contact.html#enquiry">Send enquiry {ICON_ARROW}</a>
      <a class="fav-action fav-whatsapp" href="{E(whatsapp_url())}" rel="noopener" target="_blank">{ICON_WA} WhatsApp M2D</a>
    </div>
  </div>
  {photo_note_option()}
  <div class="favs__manual" hidden>
    <label>Copy this shortlist link <input type="text" readonly></label>
  </div>
  <div class="favs__grid"></div>
  <a class="link fav-more" href="portfolio.html" hidden>Explore more projects {ICON_ARROW}</a>
  <template id="fav-card">
    <article class="fav-card">
      <a><div class="fav-card__image"><img loading="lazy" alt=""></div>
        <span class="fav-card__kind"></span>
        <h2></h2><span class="fav-card__info"></span>
      </a>
    </article>
  </template>
  <template id="fav-note">
    <div class="fav-note">
      <p dir="auto" hidden></p>
      <button type="button" aria-haspopup="dialog">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
          <path d="m15 5 4 4M4 20l4-1L21 6a2.83 2.83 0 0 0-4-4L4 15z"/>
        </svg>
        <span>Add note</span>
      </button>
    </div>
  </template>
  <dialog class="fav-editor" aria-labelledby="fav-editor-title" aria-describedby="fav-editor-photo">
    <form>
      <div class="fav-editor__header">
        <img alt="">
        <div>
          <p id="fav-editor-photo"></p>
          <h2 id="fav-editor-title">Add a note</h2>
        </div>
      </div>
      <textarea aria-labelledby="fav-editor-title" aria-describedby="fav-editor-help" rows="4" maxlength="240" dir="auto" placeholder="What do you like about this photo?" autofocus></textarea>
      <div class="fav-editor__meta">
        <span id="fav-editor-help">Saved in this browser. You choose when to share.</span>
        <span class="fav-editor__count"></span>
      </div>
      <p class="fav-editor__error" role="alert" hidden></p>
      <div class="fav-editor__actions">
        <button type="button" class="fav-editor__delete">Delete note</button>
        <button type="button" class="fav-editor__cancel">Cancel</button>
        <button type="submit" class="fav-action">Save note</button>
      </div>
    </form>
  </dialog>
</section>
{favourites_data(details=True)}
'''
    return shell("My Favourites · M2 Decor", body, path="/favourites", body_class="is-favourites",
                 extra_head='<meta name="robots" content="noindex,follow">')


def favourites_enquiry():
    return f'''<div class="fav-attach" hidden>
      <input type="hidden" name="favourites" disabled>
      <button type="button" class="fav-attach__add">{ICON_HEART} <span></span></button>
      <div class="fav-attach__selection" hidden>
        {ICON_HEART}
        <div><strong>My favourites</strong><span></span>
          <a target="_blank" rel="noopener">View shortlist ↗</a></div>
        <button type="button" aria-label="Remove shortlist from enquiry">{ICON_X}</button>
      </div>
      <input type="hidden" name="favourite_notes" disabled>
      {photo_note_option(enquiry=True)}
    </div>'''


def project_url(project):
    return f'{PUBLIC_ORIGIN}/projects/{project["slug"]}'

def whatsapp_url(project=None):
    url = f'https://wa.me/{SITE["phone_raw"]}'
    if not project:
        return url
    message = (f'Hi M2D! I like your {project["name"]} project. '
               f'Could we discuss something similar for my home?\n\n{project_url(project)}')
    return url + "?text=" + quote(message, safe="")

def contact_href(root, project=None, *, enquiry=False):
    url = root + "contact.html"
    if project:
        url += f'?project={project["slug"]}'
    return url + "#enquiry" if project or enquiry else url

def shell(title, body, root="", transparent=False, desc="", extra_head="", extra_body="", body_class="", *, path, project=None):
    if path == "/":
        extra_head += '<meta name="google-site-verification" content="-HVmLvqyDkVsd2ALK6pWMGSwFVF5CyNbk0240A7MP94">\n'
    if path in ("/portfolio", "/rooms"):
        extra_head += f'<link rel="stylesheet" href="{root}assets/css/portfolio.css?v={VER}">'
    if project or path in ("/portfolio", "/rooms", "/favourites", "/contact"):
        extra_head += f'<link rel="stylesheet" href="{root}assets/css/favourites.css?v={VER}">'
    if project and project["slug"] == "aura":
        extra_head += f'<link rel="stylesheet" href="{root}assets/css/aura-plans.css?v={VER}">'
    whatsapp = E(whatsapp_url(project))
    contact_link = contact_href(root, project)
    nav = "".join(f'<a href="{root}{h}">{E(t)}</a>' for t, h in NAV if h != "contact.html")
    links = [f'<a href="{contact_link if h == "contact.html" else root+h}">{E(t)}</a>' for t, h in NAV]
    hcls = "header header--transparent" if transparent else "header"
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc or COPY.get('seo.default_desc', ''))}">
<link rel="canonical" href="{E(PUBLIC_ORIGIN + path)}">
{business_json_ld() if path in ("/", "/contact") else ""}
<link rel="icon" href="{root}assets/img/logo-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{root}assets/css/style.css?v={VER}">
{extra_head}
</head>
<body class="{body_class}">
<header class="{hcls}">
  <div class="container">
    <a class="header__logo" href="{root}index.html" aria-label="M2D Interior Design and Consultancy, home"><img src="{root}assets/img/logo.png" alt="M2D"><img class="header__tag" src="{root}assets/img/m2d-tagline-idc.svg" alt="Interior Design and Consultancy"></a>
    <nav class="header__nav">{nav}</nav>
    <a class="header__cta" href="{contact_link}">{T("nav.enquire")} {ICON_ARROW}</a>
    <a class="fav-nav" href="{root}favourites.html" rel="nofollow" aria-label="My favourites" title="My favourites">{ICON_HEART}<span hidden></span></a>
    <a class="login-ic" href="{root}my/" rel="nofollow" aria-label="{T("nav.login")}" title="{T("nav.login")}">{ICON_USER}</a>
    <button class="burger" aria-label="Menu"><span></span><span></span><span></span></button>
  </div>
</header>
<div class="menu">
  <button class="menu__close" aria-label="Close menu">{ICON_X}</button>
  <div class="menu__links">{"".join(links)}</div>
  <div class="menu__foot"><a class="menu__login" href="{root}my/" rel="nofollow">{ICON_USER}{T("nav.login")}</a><a href="{whatsapp}">WhatsApp {E(SITE['phone'])}</a><a href="mailto:{SITE['email']}">{E(SITE['email'])}</a><a href="{SITE['instagram']}" target="_blank" rel="noopener">@{E(SITE['ig_handle'])}</a></div>
</div>
<div class="fav-status" role="status" hidden></div>
<main>
{body}
</main>
{footer(root, links)}
<a class="wa" href="{whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp us">{ICON_WA}</a>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="{root}assets/js/main.js?v={VER}"></script>
<script src="{root}assets/js/floor-plan-tracking.js?v={VER}"></script>
{extra_body}
<script defer src="{root}assets/js/favourites.js?v={VER}"></script>
</body>
</html>'''

def footer(root, links):
    # each division opens its own site, like the carpentry site's footer: orange = this site, brown = carpentry, red = Benjamin's workshop site
    div_links = [f"{root}index.html", SITE.get("carpentry_url", ""), SITE.get("workshop_url", ""), ""]
    def div(d, c, href):
        inner = f'<i style="background:{c}"></i>{E(d["name"])}'
        if not href: return f'<span>{inner}</span>'
        ext = ' target="_blank" rel="noopener"' if href.startswith("http") else ""
        return f'<a href="{href}"{ext}>{inner}</a>'
    divs = "".join(div(d, c, h) for d, c, h in zip(D["divisions"], DIV_COLOURS, div_links) if c != WORKSHOP_COLOUR)
    return f'''<footer class="footer">
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <a class="footer__logo" href="{root}index.html"><img src="{root}assets/img/m2d-lockup-idc.svg" alt="M2D Interior Design and Consultancy"></a>
        <p>{T("footer.text")}</p>
        <div class="footer__divs">{divs}</div>
      </div>
      <div><h4>{T("footer.h_info")}</h4><ul>{"".join(f'<li>{link}</li>' for link in links)}<li><a href="{root}favourites.html" rel="nofollow">My favourites</a></li><li><a class="footer__login" href="{root}my/" rel="nofollow">{ICON_USER}{T("nav.login")}</a></li></ul></div>
      <div><h4>{T("footer.h_enquire")}</h4><ul>
        <li><a href="tel:+{SITE['phone_raw']}">{E(SITE['phone'])}</a></li>
        <li><a href="mailto:{SITE['email']}">{E(SITE['email'])}</a></li>
        <li>{E(SITE['address']).replace(', #', ',<br>#', 1)}</li>
        <li style="margin-top:14px"><div class="socials">
          <a href="{SITE['instagram']}" target="_blank" rel="noopener" aria-label="Instagram">{ICON_IG}</a>
          <a href="{SITE['facebook']}" target="_blank" rel="noopener" aria-label="Facebook">{ICON_FB}</a>
          <a href="{SITE['tiktok']}" target="_blank" rel="noopener" aria-label="TikTok">{ICON_TT}</a>
          <a href="{SITE['youtube']}" target="_blank" rel="noopener" aria-label="YouTube">{ICON_YT}</a>
        </div></li>
      </ul></div>
    </div>
    <div class="footer__bot"><span>{T("footer.copyright")}</span><span>{T("footer.right")}</span></div>
  </div>
</footer>'''

def cta(root, key="cta.home", project=None):
    target = contact_href(root, project, enquiry=True)
    return f'''<section class="cta section--tight" style="padding:0">
  <div class="cta__bg"><img src="{P(key, root)}" alt=""></div>
  <div class="container">
    <h2 class="h-xl" data-reveal>{T("cta.title")}</h2>
    <div class="cta__side" data-reveal>
      <p>{T("cta.text")}</p>
      <a class="btn btn--light" href="{target}">{T("cta.button")} {ICON_ARROW}</a>
    </div>
  </div>
</section>'''

def faq(items):
    return '<div class="faq">' + "".join(f'<details><summary>{E(f["q"])}<i></i></summary><div class="faq__a"><p>{E(f["a"])}</p></div></details>' for f in items) + '</div>'

def post_card(p, root, feature=False):
    cat = ",".join(cats_for(p))
    d = fmt_date(p["date"])
    cls = "post post--feature" if feature else "post"
    return f'''<a class="{cls}" href="{root}blog/{p["slug"]}.html" data-cat="{cat}">
  <div class="post__media"><img src="{U(cover_of(p), root)}" alt="" loading="lazy"></div>
  <div><div class="post__meta"><span>{d}</span><span>{read_time(p)}</span></div>
  <h3 style="margin-top:10px">{E(p["title"])}</h3>
  <p style="margin-top:10px">{E(p["desc"])}</p></div>
</a>'''

CATS = ("hdb", "condo", "landed", "styles", "renovation", "lighting")
def cats_for(p):
    chosen = [c for c in (p.get("cats") or []) if c in CATS]
    if chosen: return chosen
    t = (p["title"] + " " + p["desc"]).lower(); c = []
    if "hdb" in t or "bto" in t or "resale" in t: c.append("hdb")
    if "condo" in t: c.append("condo")
    if "landed" in t or "terrace" in t: c.append("landed")
    if any(k in t for k in ("renovation", "guidelines", "budget")): c.append("renovation")
    if any(k in t for k in ("japandi", "scandinavian", "minimalist", "contemporary", "industrial", "wabi", "style", "colour", "60-30-10", "cosy")): c.append("styles")
    if "light" in t: c.append("lighting")
    return c or ["styles"]

def fmt_date(d):
    try: return datetime.date.fromisoformat(d).strftime("%d %b %Y")
    except: return d
def read_time(p): return f'{max(2, round(p["words"]/220))} min read'
def cover_of(p): return p["cover"] or "assets/img/hozon/01.jpg"

def home_projects():
    """The six works on the home page: the ones ticked "show on home page" first, topped up in portfolio order."""
    picked = [p for p in PROJ if p.get("home")][:6]
    return picked + [p for p in PROJ if p not in picked][:6 - len(picked)]

# ============================ SERVICE PANELS (home + services page) ============================
def svc_panels(r, home=False):
    """The public division panels. A panel links to its own page once it has a link (CMS: Pages > Home > Services);
    on the home page a panel without one goes to the Services page."""
    out = ""
    for c, col in zip(D["services"], SVC_COLOURS):
        if col == WORKSHOP_COLOUR: continue
        link = (c.get("link") or "").strip() or ("services.html" if home else "")
        tag, attrs = ("a", f' href="{U(link, r)}"') if link else ("div", "")
        more = f'<span class="svc__more">{T("home.svc_more")} {ICON_ARROW}</span>' if link else ""
        out += f'''<{tag} class="svc"{attrs} style="--c:{col}" data-clip>
      <img class="svc__img" src="{U(c["img"], r)}" alt="{E(c["line1"])} {E(c["line2"])}" loading="lazy">
      <img class="svc__img svc__img--hover" src="{U(c["hover"], r)}" alt="" loading="lazy">
      <div class="svc__tint"></div>
      <div class="svc__logo"><img src="{r}assets/img/logo.png" alt="M2D"><span>{TX(c["sub"])}</span></div>
      <p class="svc__text">{E(c["text"])}</p>
      {more}
      <h2 class="svc__name"><span>{E(c["line1"])}</span><span>{E(c["line2"])}</span></h2>
    </{tag}>'''
    return out

# ============================ HOME ============================
def home():
    r = ""
    partners = "".join(f'<div class="marquee__item marquee__item--{"award" if x.get("kind") == "award" else "logo"}"><img src="{U(x["img"], r)}" alt="{E(x["name"])}"></div>' for x in sorted(D["press"], key=lambda x: x.get("kind") == "award") if x.get("img"))
    ig = "".join(f'<a class="ig__item" href="{SITE["instagram"]}" target="_blank" rel="noopener"><img src="{U(thumb(i["img"]), r)}" alt="" loading="lazy" fetchpriority="low">{ICON_IG}</a>' for i in D["ig"] if i.get("img"))
    services = svc_panels(r, home=True)
    stats = "".join(f'<div class="stat" data-reveal class="d{i}"><div class="stat__n"><span data-count="{re.sub(r"[^0-9.]", "", str(s["n"])) or 0}">0</span><sup>{E(s["suffix"])}</sup></div><div class="stat__l">{E(s["label"])}</div></div>' for i, s in enumerate(D["stats"]))
    letters = "abcdef"
    works = "".join(f'''<a class="work work--{letters[i]}" href="{r}projects/{p["slug"]}.html" data-reveal>
      <span class="work__idx">{i+1:02d}</span>
      <div class="work__media" data-clip><img src="{U(p["portrait"] if letters[i] in "bce" else p["cover"], r)}" alt="{E(p["name"])}" loading="lazy"></div>
      <div class="work__meta"><h3>{E(p["name"])}</h3><span>{E(p["place"])} · {E(p["year"])}</span></div>
      <div class="work__tag">{E(p["area"])} · {E(p["type"])}</div>
    </a>''' for i, p in enumerate(home_projects()))
    vids = "".join(f'''<a class="vid" href="https://www.youtube.com/watch?v={E(v["id"])}" data-yt="{E(v["id"])}" data-title="{E(v["title"])}" draggable="false">
      <div class="vid__frame"><img src="https://i.ytimg.com/vi/{E(v["id"])}/hqdefault.jpg" alt="" loading="lazy"><div class="vid__play"><i>{ICON_PLAY}</i></div></div>
      <h3>{E(v["title"])}</h3><p>{E(v["text"])}</p></a>''' for v in D["videos"] if v.get("id"))
    reviews = "".join(f'<figure class="slide"><blockquote>{E(v["text"])}</blockquote><figcaption><b>{E(v["name"])}</b>{E(v["role"])}</figcaption></figure>' for v in D["reviews"])
    steps = "".join(f'<div class="step" data-reveal class="d{i}"><div class="num-outline">{E(s["n"])}</div><h3>{E(s["title"])}</h3><ul>{"".join(f"<li>{E(x)}</li>" for x in s["items"] if str(x).strip())}</ul></div>' for i, s in enumerate(D["process"]))
    posts = "".join(post_card(p, r) for p in POSTS[:3])
    hero_title = "".join(f'<span class="line"><span>{x}</span></span>' for x in LINES("home.hero_title"))
    def rev_plat(key, name, logo, url, out_of, n=0):
        try: score = float(T(f"home.rev_{key}_score"))
        except ValueError: score = 0
        fill = max(0, min(100, score / out_of * 100))
        stars = f'<span class="rv__stars" aria-hidden="true"><span>{STAR*5}</span><span style="width:{fill:.1f}%">{STAR*5}</span></span>'
        out = f'<small>/{out_of}</small>' if out_of != 5 else ''
        return f'''<a class="rv__plat" data-reveal="left" href="{url}" target="_blank" rel="noopener" aria-label="{name}: {T(f"home.rev_{key}_score")} out of {out_of}, {T(f"home.rev_{key}_count")} reviews">
        <span class="rv__logo">{logo}</span>
        <span class="rv__score">{T(f"home.rev_{key}_score")}{out}</span>{stars}
        <span class="rv__count">{T(f"home.rev_{key}_count")} reviews</span>
        <span class="rv__go">Read reviews {ICON_ARROW}</span></a>'''
    plats = "".join([
        rev_plat("google", "Google", GOOGLE_LOGO, SITE["google_reviews_tab"], 5, 0),
        rev_plat("hometrust", "Hometrust", f'<img src="{U("assets/img/reviews/hometrust.png", r)}" alt="Hometrust">', SITE["hometrust"], 10, 1),
        rev_plat("qanvast", "Qanvast", f'<img src="{U("assets/img/reviews/qanvast.svg", r)}" alt="Qanvast">', SITE["qanvast"], 5, 2),
    ])
    sats = "".join(f'\n    <figure class="rh__sat rh__sat--{i}"><img src="{P(f"home.rh_sat{i}", r)}" loading="lazy" alt=""></figure>' for i in range(1, 7))
    body = f'''
<div class="preloader" aria-hidden="true" hidden>
  <div class="pl__layer pl__layer--orange">
    <div class="pl__mark">
      <span class="pl__ghost pl__ghost--ink"></span><span class="pl__ghost pl__ghost--green"></span><span class="pl__ghost pl__ghost--red"></span><span class="pl__ghost pl__ghost--brown"></span>
      <div class="pl__logo"><span class="pl__piece"><img src="assets/img/logo-m.png" alt=""></span><span class="pl__piece"><img src="assets/img/logo-2.png" alt=""></span><span class="pl__piece"><img src="assets/img/logo-d.png" alt="M2D"></span></div>
    </div>
    <div class="pl__tag"><img src="assets/img/m2d-tagline-idc.svg" alt="{T("home.preloader_tag")}"></div>
  </div>
</div>
<section class="hero">
  <div class="hero__media">
    <video muted playsinline aria-hidden="true" poster="{P("home.hero_poster", r)}"
      data-src="{P("home.hero_video", r)}" data-end="{P("home.hero_end", r)}"></video>
  </div>
  <div class="hero__shade"></div>
  <div class="container hero__content">
    <h1 class="hero__title">{hero_title}</h1>
    <div class="hero__aside">
      <p>{T("home.hero_text")}</p>
      <a class="btn" href="portfolio.html">{T("home.hero_button")} {ICON_ARROW}</a>
    </div>
  </div>
</section>
<script>
  // Start with the homepage markup, independently of the gallery scripts and video network speed.
  (() => {{
    const intro = document.querySelector('.preloader');
    const hero = document.querySelector('.hero');
    const video = hero.querySelector('video');
    const params = new URLSearchParams(location.search);
    let seen = false;
    try {{
      seen = sessionStorage.getItem('m2d-intro') === '1';
      sessionStorage.setItem('m2d-intro', '1');
    }} catch {{}}
    if ((seen && !params.has('intro')) || params.has('static') || matchMedia('(prefers-reduced-motion: reduce)').matches) {{
      video.poster = video.dataset.end || video.poster;
      intro.remove();
      return;
    }}

    // The logo's fade starts playback. The text and controls never wait for the video.
    intro.addEventListener('animationstart', event => {{
      if (event.target !== intro || !video.dataset.src) return;
      video.playbackRate = 1; // natural speed: smooth, not rushed
      video.play().catch(() => {{ /* Keep the poster when autoplay is blocked. */ }});
    }});
    intro.addEventListener('animationend', event => {{
      if (event.target === intro) intro.remove();
    }});
    if (video.dataset.src) {{
      video.preload = 'auto';
      video.src = video.dataset.src;
    }}
    hero.classList.add('is-opening');
    intro.hidden = false;
  }})();
</script>

<section id="intro" class="section" style="padding-bottom:0">
  <div class="container">
    <div class="marquee-head marquee-head--center"><h2 class="h-md" data-reveal>{T("home.featured_title")}</h2></div>
  </div>
  <div class="marquee" style="margin-top:22px" data-reveal="fade"><div class="marquee__track">{partners}{partners}</div></div>
</section>

<section class="ig">
  <div class="container ig__head">
    <div data-reveal="left"><span class="eyebrow">{T("home.ig_eyebrow")}</span><div class="ig__handle" style="margin-top:12px">@<b>{E(SITE["ig_handle"])}</b></div></div>
    <a class="link" href="{SITE['instagram']}" target="_blank" rel="noopener" data-reveal="right">{T("home.ig_follow")} {ICON_ARROW}</a>
  </div>
  <div class="ig__track" data-reveal="fade">{ig}{ig}</div>
</section>

<section class="mag mag--services">
  <div class="container">
    <div class="mag__title">
      <div class="tag" data-reveal>{T("home.svc_tag")}</div>
      <div class="word1" data-reveal="left">{T("home.svc_word1")}</div>
      <div class="word2" data-reveal="right">{T("home.svc_word2")}</div>
      <img class="logo-mini" src="assets/img/logo.png" alt="">
    </div>
  </div>
  <div class="svc-grid">{services}</div>
  <p style="margin:24px auto;text-align:center"><a class="link" href="services/{FLEXI_PATH}.html">Explore 2-room Flexi renovation {ICON_ARROW}</a></p>
</section>

<section class="section section--orange">
  <div class="container">
    <div class="sec-head"><div><span class="eyebrow">{T("home.why_eyebrow")}</span><h2 class="h-lg" style="margin-top:14px">{T("home.why_title")}</h2></div>
    <p class="lede" style="color:rgba(255,255,255,.85)">{T("home.why_text")}</p></div>
    <div class="stats">{stats}</div>
  </div>
</section>

<section class="rh">
  <div class="rh__stage">
    <div class="rh__head"><span class="eyebrow">{T("home.rh_eyebrow")}</span><h2 class="h-xl">{T("home.rh_title")}</h2></div>{sats}
    <a class="rh__main" href="portfolio.html"><img src="{P("home.rh_main", r)}" loading="lazy" alt="{T("home.rh_main_alt")}">
      <span class="rh__cta"><span class="rh__cta-title"><span class="rh__cta-line">{T("portfolio.title")}</span></span><span class="btn btn--light">{T("home.rh_button")} {ICON_ARROW}</span></span>
    </a>
  </div>
</section>

<section class="section section--stone">
  <div class="container">
    <div class="sec-head"><div><span class="eyebrow">{T("home.yt_eyebrow")}</span><h2 class="h-lg" style="margin-top:14px">{T("home.yt_title")}</h2></div><a class="link" href="{SITE['youtube']}" target="_blank" rel="noopener">{T("home.yt_link")} {ICON_ARROW}</a></div>
  </div>
  <div class="wk wk--vids" data-wk><div class="wk__track">{vids}</div></div>
</section>

<section class="section">
  <div class="container rv">
    <div class="rv__head" data-reveal>
      <h2 class="h-lg">{T("home.rev_title")}</h2>
      <p class="body">{T("home.rev_text")}</p>
    </div>
    <div class="rv__plats">{plats}</div>
    <div class="slider rv__slider" data-reveal>
      <div class="slider__track">{reviews}</div>
    </div>
  </div>
</section>

<section class="section section--stone">
  <div class="container">
    <div class="sec-head"><div><span class="eyebrow">{T("home.proc_eyebrow")}</span><h2 class="h-lg" style="margin-top:14px">{T("home.proc_title")}</h2></div><a class="link" href="about.html">{T("home.proc_link")} {ICON_ARROW}</a></div>
    <div class="steps">{steps}</div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="sec-head"><div><span class="eyebrow">{T("home.blog_eyebrow")}</span><h2 class="h-lg" style="margin-top:14px">{T("home.blog_title")}</h2></div><a class="btn" href="blog.html">{T("home.blog_button")} {ICON_ARROW}</a></div>
    <div class="posts">{posts}</div>
  </div>
</section>

<section class="section section--stone">
  <div class="container grid grid-2" style="align-items:start">
    <div data-reveal><span class="eyebrow">{T("home.faq_eyebrow")}</span><h2 class="h-lg" style="margin-top:14px">{T("home.faq_title")}</h2><p class="body" style="max-width:380px;margin-top:22px;text-align:left">{T("home.faq_text")}</p><a class="btn" href="contact.html" style="margin-top:28px">{T("home.faq_button")} {ICON_ARROW}</a></div>
    <div data-reveal>{faq(D["faq_home"])}</div>
  </div>
</section>

{cta(r)}
'''
    return shell(COPY.get("seo.title.home", ""), body, r, transparent=True, desc=COPY.get("seo.desc.home", ""), path="/")

# ============================ ABOUT ============================
def about():
    r = ""
    divs = "".join(f'<div class="story__div" style="background:{c}"><img src="assets/img/logo.png" alt="M2D"><span>{E(d["name"])}</span></div>' for d, c in zip(D["divisions"], DIV_COLOURS) if c != WORKSHOP_COLOUR)
    story_rows = ""
    for s in D["story"]:
        founder_link = ' <a href="https://www.benjamintoh.com/blog/why-i-founded-m2d-interior-design?utm_source=m2decor.com&amp;utm_medium=referral&amp;utm_campaign=benjamin_network" style="text-decoration:underline">Read Benjamin Toh’s story of founding M2D</a>.' if s["year"] == "Father & son" else ""
        media = f'<div class="story__divs">{divs}</div>' if s.get("divs") or not s.get("img") else f'<div class="mag__frame{" mag__frame--wide" if s.get("wide") else ""}"><img src="{U(s["img"], r)}" alt="" loading="lazy"></div>'
        story_rows += f'''<div class="mag__row">
      <div class="mag__media" data-reveal="left">{media}</div>
      <div class="mag__text" data-reveal="right"><span class="eyebrow orange">{E(s["year"])}</span><h3 class="dash" style="margin-top:14px">{E(s["title"])}</h3><p class="body">{E(s["text"])}{founder_link}</p></div>
    </div>'''
    photos = "".join(f'<figure class="wk__item"><img src="{U(p["img"], r)}" alt="{E(p.get("caption") or "")}" loading="lazy" draggable="false"></figure>' for p in D["work_photos"] if p.get("img"))
    steps = "".join(f'<div class="step" data-reveal><div class="num-outline">{E(s["n"])}</div><h3>{E(s["title"])}</h3><ul>{"".join(f"<li>{E(x)}</li>" for x in s["items"] if str(x).strip())}</ul></div>' for s in D["process"])
    people = ""
    for t in D["team"]:
        people += f'''<article class="tp" data-name="{E(t["name"])}" data-role="{E(t["role"])}" data-lede="{E(t["lede"])}" data-bio="{E(t["bio"])}" data-group="{"core" if t.get("group") == "core" else "creative"}" tabindex="0">
      <div class="tp__cap"><b>{E(t["name"])}</b><span>{E(t["role"])}</span><em>Read it</em></div>
      <div class="tp__media" data-clip><img src="{U(t["img"], r)}" alt="{E(t["name"])}" loading="lazy"></div>
    </article>'''
    corner_tl = "".join(f"<i>{x}</i>" for x in LINES("about.corner_tl"))
    ao_phs = "".join(f'<figure class="ao__ph ao__ph--{i}"><img src="{P(f"about.op{i}", r)}" alt="" loading="eager"></figure>' for i in range(1, 5) if PHOTOS.get(f"about.op{i}"))
    # the opener: the hero video (plays as it expands) or, without one, the photo
    if PHOTOS.get("about.hero_video"):
        v = PHOTOS["about.hero_video"]
        big, small = v[:-4] + "-2560.mp4", v[:-4] + "-1280.mp4"
        if v.endswith(".mp4") and os.path.exists(os.path.join(ROOT, big)) and os.path.exists(os.path.join(ROOT, small)):
            # a prepared clip comes in three sizes (name.mp4, name-2560.mp4, name-1280.mp4): big screens, desktops, phones
            srcs = (f'<source src="{U(big, r)}" type="video/mp4" media="(min-width:1600px)">'
                    f'<source src="{U(v, r)}" type="video/mp4" media="(min-width:901px)">'
                    f'<source src="{U(small, r)}" type="video/mp4">')
        else:
            srcs = f'<source src="{P("about.hero_video", r)}" type="video/mp4">'
        ao_media = f'<video class="ao__video" muted playsinline preload="auto" poster="{P("about.hero_poster", r)}" aria-label="M2D interior design and renovation">{srcs}</video>'
    else:
        ao_media = f'<img src="{P("about.hero", r)}" alt="{T("about.hero_alt")}">'
    corner_br = "".join(f"<i>{x}</i>" for x in LINES("about.corner_br"))
    body = f'''
<section class="about-open">
  <div class="ao__stage">
    {ao_phs}
    <div class="ao__img">{ao_media}<span class="ao__corner ao__corner--tag">{corner_br}</span><span class="ao__corner ao__corner--about">{corner_tl}</span></div>
    <span class="ao__label">{T("about.label")}</span>
    <div class="ao__panel">
      <span class="eyebrow">{T("about.ph_eyebrow")}</span>
      <h1>{T("about.ph_title")}</h1>
      <p class="body">{T("about.ph_p1")}</p>
      <p class="body">{T("about.ph_p2")}</p>
      <div class="dots"><i></i><i></i><i></i><i></i></div>
      <div class="ao__cap">{T("about.ph_cap")}</div>
    </div>
  </div>
</section>

<section class="team-hero">
  <div class="team-hero__bg"><img src="{P("about.team", r)}" alt="{T("about.team_alt")}"></div>
  <div class="container">
    <span class="eyebrow">{T("about.th_eyebrow")}</span>
    <h2 class="h-xl">{T("about.th_title")}</h2>
    <div class="mv">
      <div class="mv__item" data-reveal><h3>{T("about.mission_title")}</h3><p>{T("about.mission_text")}</p></div>
      <div class="mv__item" data-reveal><h3>{T("about.vision_title")}</h3><p>{T("about.vision_text")}</p></div>
    </div>
  </div>
</section>

<section class="team-ed">
  <div class="container">
    <div class="sec-head" style="margin-bottom:0"><div><span class="eyebrow">{T("about.team_eyebrow")}</span><h2 class="h-lg" style="margin-top:14px">{T("about.team_title")}</h2></div><p class="lede">{T("about.team_lede")}</p></div>
    <span class="team-ed__vert">{T("about.team_vert")}</span>
    <div class="team-ed__ghost"><span>Our</span><span class="ink team-ed__which">creative team</span></div>
    <div class="team-ed__list" style="margin-top:clamp(40px,6vw,90px)">{people}</div>
  </div>
</section>
<div class="spread" aria-modal="true" role="dialog">
  <div class="spread__book">
    <button class="spread__close" aria-label="Close">{ICON_X}</button>
    <div class="spread__photo"><img src="" alt=""><span class="sig"></span></div>
    <div class="spread__page">
      <img class="spread__logo" src="assets/img/logo.png" alt="M2D">
      <div class="spread__role"></div>
      <h3 class="spread__title"><span></span><b></b></h3>
      <p class="spread__lede"></p>
      <div class="spread__body"></div>
      <div class="spread__foot"><div></div><div><button class="spread__prev">Previous</button><button class="spread__next">Next</button></div></div>
    </div>
  </div>
</div>

<section class="mag mag--story">
  <div class="container">
    <div class="mag__title">
      <div class="tag" data-reveal>{T("about.story_tag")}</div>
      <div class="word1" data-reveal="left">{T("about.story_word1")}</div>
      <div class="word2" data-reveal="right">{T("about.story_word2")}</div>
      <img class="logo-mini" src="assets/img/logo.png" alt="">
    </div>
    {story_rows}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="sec-head"><div><span class="eyebrow">{T("about.work_eyebrow")}</span><h2 class="h-lg" style="margin-top:14px">{T("about.work_title")}</h2></div><p class="lede">{T("about.work_lede")}</p></div>
  </div>
  <div class="wk" data-wk><div class="wk__track">{photos}</div></div>
</section>

<section class="section section--stone">
  <div class="container">
    <div class="sec-head"><div><span class="eyebrow">{T("about.proc_eyebrow")}</span><h2 class="h-lg" style="margin-top:14px">{T("about.proc_title")}</h2></div></div>
    <div class="steps">{steps}</div>
  </div>
</section>

<section class="section">
  <div class="container grid grid-2" style="align-items:start">
    <div data-reveal><span class="eyebrow">{T("about.faq_eyebrow")}</span><h2 class="h-lg" style="margin-top:14px">{T("about.faq_title")}</h2></div>
    <div data-reveal>{faq(D["faq_about"])}</div>
  </div>
</section>
{cta(r, "cta.about")}
'''
    return shell(COPY.get("seo.title.about", ""), body, r, desc=COPY.get("seo.desc.about", ""), path="/about")

# ============================ PORTFOLIO ============================
# ---------- Portfolio browsing ----------
def floor_area(area):
    """Return whole square feet for filtering. Prefer the published ft² figure when both units exist."""
    text = area.lower().replace(",", "")
    for units, factor in ((r"sq\.?\s*(?:ft|feet)|ft²|square feet", 1),
                          (r"sq\.?\s*m|m²|square met(?:res|ers)", 10.7639)):
        match = re.search(r"(\d+(?:\.\d+)?)\s*(?:" + units + r")\b", text)
        if match:
            feet = round(float(match[1]) * factor)
            return feet or None
    return None

def portfolio_views(active):
    views = (("portfolio", "By project"), ("rooms", "By room"))
    links = []
    for page, label in views:
        current = ' aria-current="page"' if page == active else ""
        links.append(f'<a href="{page}.html"{current}>{label}</a>')
    return '<nav class="portfolio-views" aria-label="Browse portfolio">' + "".join(links) + '</nav>'


def portfolio_styles(project):
    return {_slug(tag): tag.strip() for tag in project["design_style"].split(",") if _slug(tag)}


def options(items):
    return "".join(f'<option value="{E(key)}">{E(label)}</option>' for key, label in items)


def field(key, label, default, choices):
    return (f'<label class="pfm__field"><span>{label}</span>'
            f'<select name="{key}" aria-controls="portfolio-grid"><option value="">{default}</option>'
            f'{choices}</select></label>')


def room_portfolio():
    """Mix photos from different homes while retaining their original gallery numbers."""
    from itertools import zip_longest
    from rooms import PHOTO_ROOMS, ROOM_COVERS, ROOM_LABELS

    styles, available = {}, set()
    galleries = []
    for home in PROJ:
        tags = portfolio_styles(home)
        styles.update(tags)
        name = E(home["name"])
        notes = {img["src"]: img.get("caption", "") for img in home["images"]}
        cards = []
        for number, source in enumerate(gallery_sources(home), 1):
            rooms = PHOTO_ROOMS.get(source.lstrip("/"), [])
            available.update(rooms)
            label = ROOM_LABELS[rooms[0]] if rooms else "Interior"
            alt = notes.get(source) or f'{label} at {home["name"]}'
            priority = ROOM_COVERS.get(source.lstrip("/"), len(ROOM_COVERS))
            cards.append((priority, f'''<article class="room-card" data-room="{" ".join(rooms)}" data-style="{" ".join(tags)}">
  <div class="room-card__frame">
    <img loading="lazy" decoding="async" src="{E(thumb(source))}" data-full="{E(source)}"
         data-photo-id="{favourite_key(home, source)}" data-photo-label="{name} photo {number}" alt="{E(alt)}">
  </div>
  <span class="room-card__kind">{E(label)}</span>
  <a class="room-card__project" href="projects/{E(home["slug"])}.html">{name} {ICON_ARROW}</a>
  <span class="room-card__style">{E(" · ".join(tags.values()))}</span>
</article>'''))
        galleries.append(cards)

    items = [card for row in zip_longest(*galleries) for card in row if card]
    items.sort(key=lambda item: item[0])
    choices = options((k, v) for k, v in ROOM_LABELS.items() if k in available)
    body = f'''
<section class="mag pfm pfm--rooms">
  <header class="mag__top container">
    <div class="mag__mast"><span>{T("portfolio.issue")}</span></div>
    <div class="pfm__intro">
      <h1 class="mag__h1">Browse by room<i>.</i></h1>
      <p class="mag__lede">Tap a heart to save photos to <a href="favourites.html" rel="nofollow">My Favourites</a>. No&nbsp;sign-in&nbsp;needed.</p>
    </div>
    {portfolio_views("rooms")}
    <div class="pfm__bar" role="group" aria-label="Filter photos" hidden>
      {field("room", "Room", "All rooms", choices)}
      {field("style", "Design style", "All styles", options(sorted(styles.items())))}
      <div class="pfm__summary">
        <output aria-live="polite" aria-atomic="true">{len(items)} photos</output>
        <button type="button" disabled>Clear filters</button>
      </div>
    </div>
  </header>
  <div class="container">
    <noscript><style>.room-grid[hidden]{{display:grid}}</style></noscript>
    <div class="room-grid" id="portfolio-grid" hidden>{"".join(card for _, card in items)}</div>
    <button type="button" class="room-more" aria-controls="portfolio-grid" hidden>Show more photos</button>
    <button class="pfm__back" type="button" hidden>Back to filters {ICON_ARROW}</button>
    <div class="pfm__empty" hidden>
      <h2 class="h-md">No matching photos</h2>
      <p>Try another room or design style.</p>
      <button type="button" class="link">Show all photos {ICON_ARROW}</button>
    </div>
  </div>
</section>
'''
    return shell("Browse by Room · Singapore Interior Design Ideas · M2 Decor", body,
                 desc="Explore photos from M2D homes by room and design style. Save your favourites or view each full project.",
                 path="/rooms", body_class="is-mag is-rooms")


def portfolio():
    """Build the filter choices from published homes only."""
    types = {"hdb": "HDB (all)", "bto": "HDB BTO", "flexi": "HDB Flexi",
             "condo": "Condominium", "landed": "Landed", "other": "Other"}
    areas = [(600, "under-600", "Under 600 sq ft"), (1000, "600-999", "600–999 sq ft"),
             (1200, "1000-1199", "1,000–1,199 sq ft"), (float("inf"), "1200-plus", "1,200+ sq ft")]
    layouts, styles = {}, {}

    def card(i, p):
        kind = p["type"].lower()
        categories, sizes = [], []
        if "hdb" in kind or "bto" in kind or "flexi" in kind:
            categories.append("hdb")
            if "bto" in kind: categories.append("bto")
            if "flexi" in kind: categories.append("flexi")
            rooms = re.search(r"(\d+)[\s-]*room", kind + " " + p["rooms"].lower())
            if rooms:
                key = f"hdb-{rooms[1]}"
                layouts[key] = f"{rooms[1]}-room HDB"
                sizes.append(key)
        elif "condo" in kind:
            categories.append("condo")
            # A converted home's current layout can differ from its original unit type.
            beds = re.search(r"(\d+)[\s-]*bed", p["rooms"].lower() + " " + kind)
            if beds:
                key = f"condo-{beds[1]}"
                layouts[key] = f"{beds[1]}-bed condo"
                sizes.append(key)
        else:
            categories.append("landed" if "landed" in kind else "other")

        area = floor_area(p["area"])
        if area:
            sizes.append(next(key for limit, key, label in areas if area < limit))
        tags = portfolio_styles(p)
        styles.update(tags)
        details = [f"{area:,} sq ft"] if area else []
        details.extend(tags.values())
        facts = "".join(f"<span>{E(label)}</span>" for label in details)
        type_label = p["type"].replace("Residential · ", "")
        if p["rooms"].lower().startswith("converted to "):
            type_label += " · " + p["rooms"]
        href = f'projects/{p["slug"]}.html'
        cls = "pfc pfc--cover" if i == 0 else ("pfc pfc--wide" if i in (1, 6) else "pfc")
        img = p["cover"]
        src = U(img if i in (0, 1, 6) else thumb(img))
        alt = E(", ".join(filter(None, (p["name"], p["place"]))))
        lazy = "" if i == 0 else ' loading="lazy"'
        available_types.update(categories)
        available_sizes.update(sizes)
        return (f'<article class="{cls}" data-type="{" ".join(categories)}" '
                f'data-size="{" ".join(sizes)}" data-style="{" ".join(tags)}" data-reveal>'
                f'<a class="pfc__open" href="{href}" aria-label="View {E(p["name"])}"></a>'
                f'<figure class="pfc__media"><img src="{src}" alt="{alt}"{lazy}>{save_project(p)}</figure>'
                f'<div class="pfc__text">'
                f'<div class="pfc__kick"><span>Cover story</span><span>{E(type_label)}</span></div>'
                f'<div class="pfc__head"><h2 class="pfc__name">{E(p["name"])}</h2></div>'
                f'<div class="pfc__facts">{facts}</div>'
                f'<p class="pfc__quote">{E(p.get("tagline", ""))}</p>'
                f'<div class="pfc__meta"><span>{E(p["place"])}</span><span>{E(p.get("year", ""))}</span></div>'
                f'<span class="mag__go">{T("portfolio.read")} {ICON_ARROW}</span></div></article>')

    available_types, available_sizes = set(), set()
    cards = "".join(card(i, p) for i, p in enumerate(PROJ))

    property_options = options((k, v) for k, v in types.items() if k in available_types)
    ranges = options((key, label) for _, key, label in areas if key in available_sizes)
    size_options = f'<optgroup label="Floor area">{ranges}</optgroup>' if ranges else ""
    for prefix, label in (("hdb-", "HDB layout"), ("condo-", "Condo layout")):
        group = options((k, layouts[k]) for k in sorted(layouts) if k.startswith(prefix))
        if group:
            size_options += f'<optgroup label="{label}">{group}</optgroup>'
    style_options = options(sorted(styles.items()))
    body = f'''
<section class="mag pfm">
  <header class="mag__top container">
    <div class="mag__mast"><span>{T("portfolio.issue")}</span></div>
    <div class="pfm__intro">
      <h1 class="mag__h1">{T("portfolio.title")}<i>.</i></h1>
      <p class="mag__lede">{T("portfolio.lede")}</p>
    </div>
    {portfolio_views("portfolio")}
    <div class="pfm__bar" role="group" aria-label="Filter projects" hidden>
      {field("type", "Property type", "All properties", property_options)}
      {field("size", "Home size", "All sizes", size_options)}
      {field("style", "Design style", "All styles", style_options)}
      <div class="pfm__summary">
        <output aria-live="polite" aria-atomic="true">{len(PROJ)} homes</output>
        <button type="button" disabled>Clear filters</button>
      </div>
    </div>
  </header>
  <div class="container">
    <div class="pfg" id="portfolio-grid">{cards}</div>
    <button class="pfm__back" type="button" hidden>Back to filters {ICON_ARROW}</button>
    <div class="pfm__empty" hidden>
      <h2 class="h-md">No matching homes</h2>
      <p>Try a different size, property type or style.</p>
      <button type="button" class="link">Show all homes {ICON_ARROW}</button>
    </div>
  </div>
</section>
'''
    return shell(COPY.get("seo.title.portfolio", ""), body, desc=COPY.get("seo.desc.portfolio", ""), body_class="is-mag", path="/portfolio")


def project(idx):
    p = PROJ[idx]; r = "../"
    g = p["images"]
    layout = p["layout"]
    def photo_attrs(source):
        return f'src="{E(U(source, r))}" data-photo-id="{favourite_key(p, source)}"'
    def caption(n):
        text = str(n.get("caption") or "").strip()
        return f'<figcaption class="project-photo-caption">{E(text)}</figcaption>' if text else ""
    cover_note = next((str(n.get("caption") or "").strip() for n in g if n["src"] == p["cover"]), "")
    cover_caption = f'<p class="container project-cover-caption">{E(cover_note)}</p>' if cover_note else ""
    credits = "".join(f'<dt>{E(c.get("k", ""))}</dt><dd>{E(c.get("v", ""))}</dd>' for c in p["credits"])
    paras = p["paras"]
    facts = E(" · ".join(value for value in (p["type"], p["area"]) if value and value != "TBC"))
    if p["slug"] == "high-ground":
        facts += " · First storey · 3.2 m ceiling"
    place_date = E(" · ".join(filter(None, (p["place"], p["year"]))))
    name_date = E(" · ".join(filter(None, (p["name"], p["year"]))))
    meta = f'      <div class="meta">{"<br>".join(filter(None, (place_date, facts)))}</div>' if place_date or facts else ""
    prev = PROJ[(idx - 1) % len(PROJ)]; nxt = PROJ[(idx + 1) % len(PROJ)]
    published = {entry["slug"]: entry for entry in PROJ}
    related_cards = []
    for slug, reason in C.PROJECT_RELATED.get(p["slug"], ()):
        other = published.get(slug)
        if not other:
            continue
        cover = U(thumb(other["cover"]), r)
        related_cards.append(f'''<a class="project-related__card" href="{E(slug)}.html">
          <img src="{cover}" alt="" loading="lazy" decoding="async">
          <div><h3>{E(other["name"])} <span aria-hidden="true">↗</span></h3><p>{E(reason)}</p></div>
        </a>''')
    related = f'''<section class="container project-related" aria-labelledby="project-related-title">
      <h2 id="project-related-title">Explore similar projects</h2>
      <div class="project-related__grid">{"".join(related_cards)}</div>
    </section>''' if related_cards else ""
    tour = FLEXI_PROJECT_VIDEOS.get(p["slug"])
    video_link = f'<p><a class="link" href="{E(tour)}">Watch {E(p["name"])} on YouTube {ICON_ARROW}</a></p>' if tour else ""
    flexi_links = ""
    if p["slug"] in FLEXI["project_notes"]:
        guide = next((post for post in POSTS if post["slug"] == FLEXI["guide"]), None)
        guide_link = f'<a class="link" href="{r}blog/{guide["slug"]}.html">Read the 2-room Flexi layout guide {ICON_ARROW}</a>' if guide else ""
        if p["slug"] in ("aura", "sienna-lounge") and any(post["slug"] == FLEXI_DINING_GUIDE for post in POSTS):
            anchor, label = ("#plans", "Compare the Sienna Lounge floor plans") if p["slug"] == "sienna-lounge" else ("", "Dining counter or table in a 2-room Flexi flat?")
            guide_link += f'<a class="link" href="{r}blog/{FLEXI_DINING_GUIDE}.html{anchor}">{label} {ICON_ARROW}</a>'
        flexi_links = f'''<nav class="renovation-related" aria-label="2-room Flexi resources">
  {guide_link}
  <a class="link" href="{r}services/{FLEXI_PATH}.html">Explore 2-room Flexi renovation {ICON_ARROW}</a>
</nav>'''
    resale_link = ""
    if p["slug"] == "linen-cove":
        resale_link = f'<p><a class="link" href="{r}services/hdb-resale-renovation.html">Explore HDB resale renovation {ICON_ARROW}</a></p>'
    three_bedroom_link = ""
    if p["slug"] == "urban-fusion" and any(post["slug"] == THREE_BEDROOM_GUIDE for post in POSTS):
        three_bedroom_link = f'<p><a class="link" href="{r}blog/{THREE_BEDROOM_GUIDE}.html">Read our 3-bedroom condo layout guide</a></p>'
    two_bedroom_link = ""
    if p["slug"] == "japandi-spirit" and any(post["slug"] == TWO_BEDROOM_STUDY_GUIDE for post in POSTS):
        two_bedroom_link = f'<p><a class="link" href="{r}blog/{TWO_BEDROOM_STUDY_GUIDE}.html">Read our 2-bedroom plus study condo layout guide</a></p>'
    study_link = ""
    if p["slug"] == "chaseki" and any(post["slug"] == CONDO_STUDY_GUIDE for post in POSTS):
        study_link = f'<p><a class="link" href="{r}blog/{CONDO_STUDY_GUIDE}.html">Read our 1-bedroom plus study condo layout guide</a></p>'
    dual_key_link = ""
    if p["slug"] == "tessera" and any(post["slug"] == DUAL_KEY_GUIDE for post in POSTS):
        dual_key_link = f'<p><a class="link" href="{r}blog/{DUAL_KEY_GUIDE}.html">Read our dual-key condo renovation guide {ICON_ARROW}</a></p>'
    nav = f'''<section class="container" style="margin-top:clamp(56px,8vw,120px)">
{video_link}
{flexi_links}
{resale_link}
{dual_key_link}
{study_link}
{two_bedroom_link}
{three_bedroom_link}
  <div class="proj-nav">
    <a href="{prev["slug"]}.html"><span>Previous</span><b>{E(prev["name"])}</b></a>
    <a href="{nxt["slug"]}.html"><span>Next</span><b>{E(nxt["name"])}</b></a>
  </div>
</section>'''
    def text_rows(photos):
        """Each paragraph sits beside a photo, alternating sides. Returns (rows html, photos left over)."""
        n = min(len(paras), len(photos))
        if not n: return "", photos
        texts = [paras[i] for i in range(n)]
        if len(paras) > n: texts[-1] = " ".join([texts[-1]] + paras[n:])
        out = ""
        for i in range(n):
            side = "pa__row--r" if i % 2 else ""
            out += f'<div class="pa__row {side}"><figure data-clip><img {photo_attrs(photos[i]["src"])} alt="{E(p["name"])}, {E(p["place"])}" loading="lazy">{caption(photos[i])}</figure><div class="pa__row-txt" data-reveal><p class="body">{E(texts[i])}</p></div></div>'
        return out, photos[n:]
    title = f'{p["name"]} · M2D Portfolio'

    headings = C.PROJECT_STORY_HEADINGS.get(p["slug"], ())
    def story_paragraphs(start, end):
        parts = []
        for i in range(start, end):
            if i % 2 == 0 and i // 2 < len(headings):
                parts.append(f'<h2 class="project-story-heading">{E(headings[i // 2])}</h2>')
            parts.append(f'<p class="body">{E(paras[i])}</p>')
        return "".join(parts)

    def story_blocks(photos, *, animate=True):
        """Spread story paragraphs and photos across the same alternating rows."""
        patterns = {5: "e", 4: "a", 3: "b", 2: "d", 1: "s"}
        if not photos:
            return f'<div class="cl__block cl__block--textonly"><div class="cl__text">{story_paragraphs(0, len(paras))}</div></div>'
        count = max(min(len(paras), len(photos)), (len(photos) + 4) // 5)
        photo_count, extra_photos = divmod(len(photos), count)
        text_count, extra_texts = divmod(len(paras), count)
        photo_start = text_start = 0
        blocks = []
        for i in range(count):
            size = photo_count + (i < extra_photos)
            length = text_count + (i < extra_texts)
            group = photos[photo_start:photo_start + size]
            copy = story_paragraphs(text_start, text_start + length)
            photo_start += size
            text_start += length
            alt = E(", ".join(filter(None, (p["name"], p["place"]))))
            tiles = "".join(f'<figure class="mz__t"><img {photo_attrs(n["src"])} alt="{alt}" loading="lazy">{caption(n)}</figure>' for n in group)
            motion = " data-mz" if animate else ""
            mosaic = f'<div class="mz mz--{patterns[size]}"{motion}>{tiles}</div>'
            side = "cl__block--r" if i % 2 else ""
            text = f'<div class="cl__text" data-reveal>{copy}</div>' if copy else ""
            blocks.append(f'<div class="cl__block {side}{" cl__block--solo" if not text else ""}">{text}{mosaic}</div>')
        if p["slug"] == "aura":
            # Keep the comparison after the counter story and out of the photo gallery.
            with open(os.path.join(ROOT, "build", "aura-plans.html"), encoding="utf-8") as plans:
                blocks.insert(2, plans.read())
        return "".join(blocks)

    if layout == "collage":
        story_style = ""
        custom = {"after-hours": AFTER_HOURS, "high-ground": HIGH_GROUND,
                  "in-plain-sight": IN_PLAIN_SIGHT, "back-to-back": BACK_TO_BACK}.get(p["slug"])
        if custom and g == custom["project"]["images"]:
            story_style = custom["style"]
            blocks = custom["blocks"].format(**{
                f"photo{i}": photo_attrs(img["src"]) for i, img in enumerate(g)
            })
        else:
            blocks = story_blocks(g)
        body = f'''
<section class="proj-hero proj-hero--collage">
  <div class="container">
    <div class="proj-hero__top">
      <div><span class="eyebrow proj-hero__eyebrow">{T("portfolio.title")}</span><h1 class="display">{E(p["name"])}</h1><p class="lede proj-hero__tag">{E(p["tagline"])}</p>{save_project(p, labelled=True)}</div>
{meta}
    </div>
  </div>
  <div class="container proj-hero__coverwrap"><div class="proj-cover" data-clip><img {photo_attrs(p["cover"])} alt="{E(p["name"])}"></div></div>
</section>
{cover_caption}
<div class="cl-wrap"><section id="story" class="container cl">{blocks}</section></div>
{related}
{nav}
{cta(r, "cta.project", p)}
'''
        return shell(title, body, r, desc=p["tagline"], body_class="is-collage", extra_head=story_style, path=f'/projects/{p["slug"]}', project=p)

    if layout == "reveal":
        main_n = g[0]; corners_n = (g[1:5] + g[1:5])[:4]; rest = g[5:] if len(g) > 5 else g[1:]
        spread = "".join(f'<figure class="pa__ph pa__ph--{i+1}"><img {photo_attrs(n["src"])} alt="">{caption(n)}</figure>' for i, n in enumerate(corners_n))
        rows, left = text_rows(rest)
        for i, n in enumerate(left):
            side = "pa__row--r" if (i + len(paras)) % 2 else ""
            rows += f'<div class="pa__row pa__row--solo {side}"><figure data-clip><img {photo_attrs(n["src"])} alt="{E(p["name"])}" loading="lazy">{caption(n)}</figure></div>'
        body = f'''
<section class="pa">
  <div class="pa__side">
    <span class="eyebrow no-line">{name_date}</span>
    <h1 class="pa__title">{E(p["place"])}</h1>
    <p>{E(p["tagline"])}</p>
    <div class="meta">{facts}</div>{save_project(p, labelled=True)}
  </div>
  <figure class="pa__main"><img {photo_attrs(main_n["src"])} alt="{E(p["name"])}">{caption(main_n)}</figure>
  {spread}
</section>
<section id="story" class="container pa__rows">{rows}</section>
{related}
{nav}
{cta(r, "cta.project", p)}
'''
        return shell(title, body, r, desc=p["tagline"], body_class="is-reveal", path=f'/projects/{p["slug"]}', project=p)

    if layout == "horizontal":
        panels = f'''<div class="hs__panel hs__panel--title" style="--bg:url('{g[0]["src"] if g[0]["src"].startswith(("http","/")) else "/" + g[0]["src"]}')"><span class="eyebrow">{name_date}</span><h1 class="display">{E(p["place"])}</h1><p class="lede">{E(p["tagline"])}</p><div class="meta">{facts}</div>{save_project(p, labelled=True)}</div>'''
        k = 0
        for i, n in enumerate(g):
            if i % 3 == 0 and k < len(paras):
                panels += f'<div class="hs__panel hs__panel--txt"><p class="body">{E(paras[k])}</p></div>'; k += 1
            tall = "hs__panel--tall" if i % 3 == 1 else ""
            first = " hs__panel--first" if i == 0 else ""
            panels += f'<div class="hs__panel hs__panel--img {tall}{first}"><figure><img {photo_attrs(n["src"])} alt="{E(p["name"])}, {E(p["place"])}" loading="lazy">{caption(n)}</figure></div>'
        panels += f'<div class="hs__panel hs__panel--end"><a class="hs__next" href="{nxt["slug"]}.html"><span>Next project</span><b>{E(nxt["name"])}</b></a></div>'
        body = f'''
<section class="hs">
  <div class="hs__wrap"><div class="hs__track">{panels}</div></div>
  <div class="hs__bar"><i></i></div>
</section>
{related}
{nav}
{cta(r, "cta.project", p)}
'''
        return shell(title, body, r, desc=p["tagline"], body_class="is-horizontal", path=f'/projects/{p["slug"]}', project=p)

    # Editorial pages use the same story rows, with the cover shown only in the hero.
    cover_idx = next((i for i, photo in enumerate(g) if photo["src"] == p["cover"]), None)
    photos = g if cover_idx is None else g[:cover_idx] + g[cover_idx + 1:]
    blocks = story_blocks(photos, animate=False)
    body = f'''
<section class="proj-hero">
  <div class="container">
    <div class="proj-hero__top">
      <div><span class="eyebrow proj-hero__eyebrow">{T("portfolio.title")}</span><h1 class="display">{E(p["name"])}</h1><p class="lede proj-hero__tag">{E(p["tagline"])}</p>{save_project(p, labelled=True)}</div>
{meta}
    </div>
  </div>
  <div class="container" style="margin-top:clamp(28px,4vw,60px)"><div class="proj-cover" data-clip><img {photo_attrs(p["cover"])} alt="{E(p["name"])}"></div></div>
</section>
{cover_caption}
<div class="cl-wrap"><section id="story" class="container cl">{blocks}</section></div>
{related}
{nav}
{cta(r, "cta.project", p)}
'''
    return shell(title, body, r, desc=p["tagline"], path=f'/projects/{p["slug"]}', project=p)

# ============================ SERVICES ============================
def services_page():
    r = ""
    cards = "".join(f'''<a class="renovation-card" href="services/{slug}.html">
      <img src="{U(service["image"])}" alt="" loading="lazy">
      <h3 class="h-md">{E(service["name"])}</h3>
      <p class="body">{E(service["summary"])}</p>
      <span class="link" aria-hidden="true">Explore {E(service["name"])} {ICON_ARROW}</span>
    </a>''' for slug, service in SERVICES.items())
    body = f'''
<section class="chero">
  <div class="chero__bg"><img src="{P("services.hero", r)}" alt=""></div>
  <div class="container chero__in">
    <span class="eyebrow">{T("services.eyebrow")}</span>
    <h1 class="display">{T("services.title")}</h1>
    <p class="lede">{T("services.lede")}</p>
  </div>
</section>
<section class="svc-page">
  <div class="svc-grid">{svc_panels(r)}</div>
</section>
<section class="section" id="hdb-renovation">
  <div class="container">
    <div class="sec-head"><h2 class="h-lg">Renovation by home type</h2></div>
    <div class="renovation-grid">{cards}</div>
  <p style="margin:24px auto;text-align:center"><a class="link" href="services/{FLEXI_PATH}.html">Explore 2-room Flexi renovation {ICON_ARROW}</a></p>
  </div>
</section>
{cta(r, "cta.home")}
'''
    return shell(COPY.get("seo.title.services", ""), body, r, desc=COPY.get("seo.desc.services", ""), path="/services")

def renovation_page(slug, service):
    is_flexi = slug == FLEXI_PATH
    r = "../../" if is_flexi else "../"
    sections = "".join(f"<h2>{E(title)}</h2><p>{E(text)}</p>" for title, text in service["sections"])
    projects = {p["slug"]: p for p in PROJ}
    project_keys = service["projects"]
    if is_flexi:
        flexi_projects = (key for key, project in projects.items()
                          if re.search(r"\b2[\s-]*room\s+flexi\b", project["type"], re.I))
        project_keys = dict.fromkeys((*project_keys, *flexi_projects))
    examples = []
    for key in project_keys:
        if key not in projects:
            continue
        project = projects[key]
        name = E(" · ".join(filter(None, (project["name"], project["place"]))))
        note = service.get("project_notes", {}).get(key)
        detail = f"<p>{E(note)}</p>" if note else ""
        tour = FLEXI_PROJECT_VIDEOS.get(key) if is_flexi else None
        video_link = f'<p><a href="{E(tour)}">Watch {E(project["name"])} on YouTube</a></p>' if tour else ""
        examples.append(f'<li><a href="{r}projects/{key}.html">{name}</a>{detail}{video_link}</li>')
    project_block = f"<h2>Explore renovation projects</h2><ul>{''.join(examples)}</ul>" if examples else ""
    guide = next((p for p in POSTS if p["slug"] == service.get("guide")), None)
    guide_link = f'''<p><a href="{r}blog/{guide["slug"]}.html">{E(guide["title"])}</a></p>''' if guide else ""
    kitchen_link = ""
    if is_flexi and any(post["slug"] == FLEXI_KITCHEN_GUIDE for post in POSTS):
        kitchen_link = f'<p><a href="{r}blog/{FLEXI_KITCHEN_GUIDE}.html">Read our 2-room Flexi kitchen design guide</a></p>'
    storage_link = ""
    if is_flexi and any(post["slug"] == FLEXI_STORAGE_GUIDE for post in POSTS):
        storage_link = f'<p><a href="{r}blog/{FLEXI_STORAGE_GUIDE}.html">Read our 2-room Flexi storage ideas</a></p>'
    checklist_link = ""
    if is_flexi and any(post["slug"] == FLEXI_KEY_COLLECTION_GUIDE for post in POSTS):
        checklist_link = f'<p><a href="{r}blog/{FLEXI_KEY_COLLECTION_GUIDE}.html">Read our 2-room Flexi key collection checklist</a></p>'
    three_bedroom_link = ""
    if slug == "condo-interior-design" and any(post["slug"] == THREE_BEDROOM_GUIDE for post in POSTS):
        three_bedroom_link = f'<p><a href="{r}blog/{THREE_BEDROOM_GUIDE}.html">Read our 3-bedroom condo layout guide</a></p>'
    two_bedroom_link = ""
    if slug == "condo-interior-design" and any(post["slug"] == TWO_BEDROOM_STUDY_GUIDE for post in POSTS):
        two_bedroom_link = f'<p><a href="{r}blog/{TWO_BEDROOM_STUDY_GUIDE}.html">Read our 2-bedroom plus study condo layout guide</a></p>'
    study_link = ""
    if slug == "condo-interior-design" and any(post["slug"] == CONDO_STUDY_GUIDE for post in POSTS):
        study_link = f'<p><a href="{r}blog/{CONDO_STUDY_GUIDE}.html">Read our 1-bedroom plus study condo layout guide</a></p>'
    dual_key_link = ""
    if slug == "condo-interior-design" and any(post["slug"] == DUAL_KEY_GUIDE for post in POSTS):
        dual_key_link = f'<p><a href="{r}blog/{DUAL_KEY_GUIDE}.html">Read our dual-key condo renovation guide</a></p>'
    parent_link = f"services/{BTO_SLUG}.html" if is_flexi else "services.html#hdb-renovation"
    parent_label = "BTO renovation" if is_flexi else "Services / Renovation by home type"
    flexi_link = ""
    if slug == BTO_SLUG:
        flexi_link = f'''<h2>2-room Flexi BTO</h2>
      <p>Plan a compact kitchen, storage and a flexible living area around your floor plan.</p>
      <p><a href="{r}services/{FLEXI_PATH}.html">Explore 2-room Flexi renovation</a></p>'''
    related_services = "".join(
        f'<a class="link" href="{r}services/{key}.html">{E(item["name"])} {ICON_ARROW}</a>'
        for key, item in SERVICES.items() if key != slug and (not is_flexi or key == BTO_SLUG)
    )
    floor_plan_link = ""
    featured_example = ""
    planner = budget = ""
    if is_flexi:
        with open(os.path.join(ROOT, "build", "flexi-planner.html"), encoding="utf-8") as f:
            planner = f.read()
        with open(os.path.join(ROOT, "build", "flexi-budget.html"), encoding="utf-8") as f:
            budget = f.read()
        if any(post["slug"] == BUDGET_GUIDE for post in POSTS):
            budget += f'<p><a href="{r}blog/{BUDGET_GUIDE}.html">Plan the rest of your renovation budget</a></p>'
        floor_plan_link = f'''<div><a class="btn btn--orange" href="https://wa.me/{SITE["phone_raw"]}" data-floor-plan-whatsapp>Share your floor plan {ICON_ARROW}</a></div>'''
        cases = (
            ("aura", "Where will you watch a film?",
             "At Aura, a plain wall doubles as a projection screen. The trade-off is storage. Before filling that wall with cabinets, mark the image area and list what you still need to put away. Can the remaining cabinets take it?"),
            ("sienna-lounge", "Do you need a separate dining table?",
             "In the 490 sq ft Sienna Lounge, a curved tiled counter beside the sofa gives the owner a place to eat. A fixed counter keeps the floor open, but you cannot pull it out for extra guests. Try placing your usual dinner on a surface of the same size before you commit."),
        )
        for key, question, explanation in cases:
            project = projects.get(key)
            if not project or not re.search(r"2[ -]*room[ -]*flexi", project["type"], re.I):
                continue
            photo = '' if project['cover'] == service['image'] else f'''<img src="{U(project['cover'], r)}" loading="lazy" alt="{E(project['name'])} — 2-room Flexi interior" style="width:100%;height:auto">'''
            featured_example += f'''<h2>{E(question)}</h2>
      {photo}
      <p>{E(explanation)}</p><p><a href="{r}projects/{key}.html">Explore {E(project['name'])}</a></p>'''
        if any(post["slug"] == FLEXI_DINING_GUIDE for post in POSTS):
            featured_example += f'<p><a href="{r}blog/{FLEXI_DINING_GUIDE}.html#plans">Compare the original HDB floor plan and M2D layout for Sienna Lounge</a></p>'
        project_block = project_block.replace("Explore renovation projects", "More details and tours of Flexi and other 2-room BTO homes")
    body = f'''
<section class="chero renovation-detail">
  <div class="chero__bg"><img src="{U(service["image"], r)}" alt=""></div>
  <div class="container chero__in">
    <a class="eyebrow" href="{r}{parent_link}">{parent_label}</a>
    <h1 class="display">{E(service["heading"])}</h1>
    <p class="lede">{E(service["intro"])}</p>
{floor_plan_link}
  </div>
</section>
<section class="section renovation-detail">
  <div class="container article">
    <div class="article__body">
      {flexi_link}
      {'<p><a href="#flexi-cost">Jump to the 2-room Flexi cost guide and worksheet</a></p>' if is_flexi else ""}
      {layout_library() if is_flexi else ""}
      {planner}
      {featured_example}
      {budget}
      {sections}
      <h2>Planning your renovation</h2>
      <p>{E(service["planning"])}</p>
      {guide_link}
      {dual_key_link}
      {study_link}
      {two_bedroom_link}
      {three_bedroom_link}
      {kitchen_link}
      {storage_link}
      {checklist_link}
      {project_block}
    </div>
    <div class="article__foot">
      <nav class="renovation-related" aria-label="Other renovation services">{related_services}</nav>
      <a class="link" href="{r}contact.html">Discuss your renovation {ICON_ARROW}</a>
    </div>
  </div>
</section>
'''
    title = "2-Room Flexi Renovation & Interior Design Singapore | M2D Interior" if is_flexi else f'{service["heading"]} Singapore · M2 Decor'
    return shell(title, body, r,
                 desc=service["description"], path=f"/services/{slug}")


# ============================ BLOG ============================
def blog():
    r = ""
    cards = (post_card(POSTS[0], r, feature=True) + "".join(post_card(p, r) for p in POSTS[1:])) if POSTS else ""
    filters = [("all", "All"), ("hdb", "HDB & BTO"), ("condo", "Condo"), ("landed", "Landed"), ("styles", "Styles"), ("renovation", "Renovation"), ("lighting", "Lighting")]
    fb = "".join(f'<button data-filter="{k}" class="{"is-active" if k=="all" else ""}">{v}</button>' for k, v in filters)
    body = f'''
<section class="page-hero">
  <div class="container">
    <span class="eyebrow">{T("blog.eyebrow")}</span>
    <div class="page-hero__row">
      <h1 class="display">{T("blog.title")}</h1>
      <p class="lede">{T("blog.lede")}</p>
    </div>
  </div>
</section>
<section class="container" style="padding-bottom:clamp(60px,8vw,120px)">
  <div class="filters">{fb}</div>
  <div class="posts">{cards}</div>
</section>
{cta(r, "cta.blog")}
'''
    return shell(COPY.get("seo.title.blog", ""), body, r, desc=COPY.get("seo.desc.blog", ""), path="/blog")

def post_page(p):
    r = "../"
    body_html = p["body"] or ""
    body_html = body_html[body_html.find("<"):] if "<" in body_html else body_html
    body_html = re.sub(r'<p>\s*Updated:[^<]*</p>', '', body_html)
    body_html = re.sub(r'^(\s*<p>[^<]{0,60}min read[^<]*</p>)', '', body_html)
    body_html = body_html.replace('src="/assets/', f'src="{r}assets/').replace('href="/', f'href="{r}')
    if p["slug"] == FLEXI_DINING_GUIDE and 'id="plans"' in body_html:
        body = f'<article class="flexi-feature">{body_html}</article>'
        return shell(p.get("seo_title") or f'{p["title"]} · M2D Journal', body, r,
                     desc=p.get("seo_desc") or p["desc"], path=f'/blog/{p["slug"]}', body_class="flexi-dining",
                     extra_head=f'<link rel="stylesheet" href="{r}assets/css/flexi-dining.css?v={VER}">',
                     extra_body=f'<script src="{r}assets/js/flexi-dining.js?v={VER}"></script>')
    if p["slug"] == BUDGET_GUIDE:
        resale = "what-goes-into-a-4-room-hdb-resale-renovation"
        if not any(post["slug"] == resale for post in POSTS):
            body_html = body_html.replace(f'<a href="{r}blog/{resale}.html">resale renovation guide</a>', "resale renovation guide")
    if p["slug"] == FLEXI["guide"] and any(post["slug"] == FLEXI_KITCHEN_GUIDE for post in POSTS):
        body_html += f'<p>Planning the kitchen? See our <a href="{r}blog/{FLEXI_KITCHEN_GUIDE}.html">2-room Flexi kitchen design ideas</a> for appliance clearances, worktop space and cabinets.</p>'
    if p["slug"] == FLEXI["guide"] and any(post["slug"] == FLEXI_STORAGE_GUIDE for post in POSTS):
        body_html += f'<p>Planning built-ins? See our <a href="{r}blog/{FLEXI_STORAGE_GUIDE}.html">2-room Flexi storage ideas</a> for entrance cabinets, wardrobes and clear walkways.</p>'
    if p["slug"] == FLEXI["guide"] and any(post["slug"] == FLEXI_KEY_COLLECTION_GUIDE for post in POSTS):
        body_html += f'<p>Getting your keys soon? Use our <a href="{r}blog/{FLEXI_KEY_COLLECTION_GUIDE}.html">2-room Flexi key collection checklist</a> to prepare for handover and your first renovation meeting.</p>'
    related = [x for x in POSTS if x["slug"] != p["slug"] and set(cats_for(x)) & set(cats_for(p))][:3] or [x for x in POSTS if x["slug"] != p["slug"]][:3]
    rel = "".join(post_card(x, r) for x in related)
    service_link = next((f'''<p>Planning your own project? Explore our <a href="{r}services/{slug}.html">{E(service["name"])} service</a>.</p>'''
                         for slug, service in SERVICES.items() if service["guide"] == p["slug"]), "")
    body = f'''
<article class="page-hero" style="padding-bottom:0">
  <div class="container article">
    <span class="eyebrow">{" · ".join(c.upper() for c in cats_for(p))}</span>
    <h1 class="h-xl" style="margin-top:18px;text-transform:none;letter-spacing:0;font-size:clamp(30px,4.2vw,58px)">{E(p["title"])}</h1>
    <div class="article__meta"><span>{fmt_date(p["date"])}</span><span>{read_time(p)}</span><span>M2D Journal</span></div>
    <div class="article__hero" data-clip><img src="{U(cover_of(p), r)}" alt=""></div>
    <div class="article__body">{body_html}{service_link}</div>
    <div class="article__foot"><a class="link" href="{r}blog.html">{ICON_L} Back to journal</a><a class="link" href="{r}contact.html">Talk to us {ICON_ARROW}</a></div>
  </div>
</article>
<section class="section"><div class="container"><div class="sec-head"><span class="eyebrow">Keep reading</span></div><div class="posts">{rel}</div></div></section>
{cta(r)}
'''
    return shell(p.get("seo_title") or f'{p["title"]} · M2D Journal', body, r, desc=p.get("seo_desc") or p["desc"], path=f'/blog/{p["slug"]}')

# ============================ CONTACT ============================
def contact():
    r = ""
    # Only public projects can be referenced by the enquiry form.
    references = [dict(slug=p["slug"], name=p["name"], photo=thumb(p["cover"]),
                       url=project_url(p), whatsapp=whatsapp_url(p)) for p in PROJ]

    def choice(key, label, prompt, options):
        items = "".join(f"<option>{E(option)}</option>" for option in options)
        return f'<div class="field"><label for="f-{key}">{E(label)}</label><select id="f-{key}" name="{key}"><option value="">{E(prompt)}</option>{items}</select></div>'

    body = f'''
<section class="chero">
  <div class="chero__bg"><img src="{P("contact.hero", r)}" alt=""></div>
  <div class="container chero__in">
    <span class="eyebrow">{T("contact.eyebrow")}</span>
    <h1 class="display">{T("contact.title")}</h1>
    <p class="lede">{T("contact.lede")}</p>
  </div>
</section>
<section class="container contact">
  <form class="form" id="enquiry" method="post" aria-label="Renovation enquiry" data-to="{E(SITE['email'])}" data-thanks="{T("contact.form_thanks")}" data-error="{T("contact.form_error")}" data-sending="{T("contact.form_sending")}" data-wait="{T("contact.form_wait")}">
    {favourites_enquiry()}
    <div class="form__project" data-projects="{E(json.dumps(references, ensure_ascii=False))}" hidden>
      <img width="76" height="64" alt="">
      <div><span>Inspired by</span><strong></strong></div>
      <button type="button" aria-label="Remove project reference">{ICON_X}</button>
    </div>
    <fieldset>
      <legend>Your details <small>* Required</small></legend>
      <div class="form__fields">
        <div class="field"><label for="f-name">Name *</label><input id="f-name" name="name" autocomplete="name" pattern=".*\\S.*" required></div>
        <div class="field"><label for="f-phone">Phone number *</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" pattern=".*[0-9].*" required></div>
        <div class="field"><label for="f-email">Email *</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>
        {choice("preferred", "Preferred contact", "No preference", ["WhatsApp", "Phone call", "Email"])}
      </div>
    </fieldset>
    <fieldset>
      <legend>Renovation plans</legend>
      <div class="form__fields">
        {choice("property", "Property type", "Select property", ["HDB BTO", "HDB (resale)", "Condominium", "Landed", "Commercial", "Other"])}
        {choice("budget", "Budget (SGD)", "Select range", ["Under $30,000", "$30,000 – $50,000", "$50,000 – $80,000", "$80,000 – $120,000", "$120,000+", "Still deciding"])}
        {choice("keys", "Key collection", "Select timing", ["Already have keys", "Within 3 months", "In 3–6 months", "In 6–12 months", "Over a year away", "Not sure yet"])}
        {choice("source", "How did you find us?", "Select source", ["Google", "Instagram", "TikTok", "YouTube", "Facebook", "Friend / referral", "Other"])}
        <div class="field field--full"><label for="f-msg">Tell us about your home</label><textarea id="f-msg" name="message" placeholder="Room sizes, favourite styles or anything you’d like to change…"></textarea></div>
      </div>
    </fieldset>
    <noscript>Please enable JavaScript to send the form, or use the WhatsApp link below.</noscript>
    <div class="form__trap" aria-hidden="true"><label>Leave this empty<input name="_honey" tabindex="-1" autocomplete="off"></label></div>
    <div class="form__foot"><p class="form__note">{T("contact.form_note")} <a href="https://wa.me/{SITE['phone_raw']}" target="_blank" rel="noopener">WhatsApp us</a>.</p><button class="btn btn--orange" type="submit" disabled>{T("contact.form_send")} {ICON_ARROW}</button></div>
    <p class="form__status" role="status" aria-live="polite" hidden></p>
  </form>
  <div class="contact__info">
    <h2 class="h-md">Get in touch</h2>
    <div class="contact__block"><h4>{T("contact.h_wa")}</h4><a href="https://wa.me/{SITE['phone_raw']}" target="_blank" rel="noopener">WhatsApp us</a> <span aria-hidden="true">·</span> <a href="tel:+{E(SITE['phone_raw'])}">{E(SITE['phone'])}</a></div>
    <div class="contact__block"><h4>{T("contact.h_email")}</h4><a href="mailto:{SITE['email']}">{E(SITE['email'])}</a></div>
    <div class="contact__block"><h4>{T("contact.h_studio")}</h4><p>{E(SITE['address']).replace(', #', ',<br>#', 1)}</p></div>
    <div class="contact__block"><h4>{T("contact.h_hours")}</h4><p>{TX(SITE.get('hours', ''))}</p></div>
    <div class="contact__block"><h4>{T("contact.h_follow")}</h4><div class="socials">
      <a href="{SITE['instagram']}" target="_blank" rel="noopener" aria-label="Instagram">{ICON_IG}</a>
      <a href="{SITE['facebook']}" target="_blank" rel="noopener" aria-label="Facebook">{ICON_FB}</a>
      <a href="{SITE['tiktok']}" target="_blank" rel="noopener" aria-label="TikTok">{ICON_TT}</a>
      <a href="{SITE['youtube']}" target="_blank" rel="noopener" aria-label="YouTube">{ICON_YT}</a></div></div>
  </div>
</section>
<div class="map"><iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=M2%20Decor%20Pte%20Ltd&ll=1.454737,103.7983522&z=17&hl=en&output=embed" title="M2 Decor Pte Ltd on Google Maps"></iframe></div>
'''
    return shell(COPY.get("seo.title.contact", ""), body, r, desc=COPY.get("seo.desc.contact", ""), extra_body=favourites_data(), body_class="is-contact", path="/contact")

# ============================ WRITE ============================
def w(path, s):
    full = os.path.join(ROOT, path); os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, "w", encoding="utf-8").write(s); print("wrote", path)

def site_assets():
    """Every photo already on the website, for the CMS photo picker."""
    out = []
    base = os.path.join(ROOT, "assets", "img")
    for dp, dn, fn in os.walk(base):
        rel = os.path.relpath(dp, ROOT).replace(os.sep, "/")
        if "/thumb" in rel or rel.endswith("/press"): continue
        for f in sorted(fn):
            if re.search(r"\.(jpe?g|png|webp)$", f, re.I) and not f.startswith("logo"): out.append(f"{rel}/{f}")
    return sorted(out)

def write_sitemap():
    """sitemap.xml + robots.txt so Google finds every page on the live address."""
    base = PUBLIC_ORIGIN
    today = SG_TODAY
    urls = [("/", today, "1.0"), ("/about", today, "0.8"), ("/services", today, "0.9"), ("/portfolio", today, "0.9"), ("/rooms", today, "0.8"), ("/blog", today, "0.8"), ("/contact", today, "0.7")]
    urls += [(f"/services/{slug}", "", "0.9") for slug in (*SERVICES, FLEXI_PATH)]
    urls += [(f"/projects/{p['slug']}", today, "0.8") for p in PROJ]
    urls += [(f"/blog/{p['slug']}", str(p.get("date") or today)[:10], "0.6") for p in POSTS]
    xml = "".join(
        f"<url><loc>{base}{u}</loc>" + (f"<lastmod>{d}</lastmod>" if d else "") + f"<priority>{pr}</priority></url>"
        for u, d, pr in urls
    )
    open(os.path.join(ROOT, "sitemap.xml"), "w").write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{xml}</urlset>\n')
    open(os.path.join(ROOT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /id/\nDisallow: /my/\n\nSitemap: {base}/sitemap.xml\n")
    print(f"wrote sitemap.xml ({len(urls)} pages) + robots.txt")

def write_seed():
    """admin/seed.json: the site's current content, which the CMS starts from (and imports into Supabase)."""
    seed = dict(generated=datetime.datetime.now(datetime.timezone.utc).isoformat(), content=D, projects=ALL_PROJECTS, posts=ALL_POSTS,
                budget_guide=BUDGET_GUIDE,
                assets=site_assets(), divisions=[dict(name=d["name"], colour=c) for d, c in zip(D["divisions"], DIV_COLOURS)],
                service_colours=SVC_COLOURS, layouts=list(LAYOUTS), cats=list(CATS))
    full = os.path.join(ROOT, "admin", "seed.json"); os.makedirs(os.path.dirname(full), exist_ok=True)
    json.dump(seed, open(full, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("wrote admin/seed.json")

def prune(folder, keep):
    """Remove pages of projects or posts that were deleted or renamed in the CMS."""
    d = os.path.join(ROOT, folder)
    if not os.path.isdir(d): return
    for f in os.listdir(d):
        if f.endswith(".html") and f not in keep: os.remove(os.path.join(d, f)); print("removed", f"{folder}/{f}")

if __name__ == "__main__":
    w("index.html", home()); w("about.html", about()); w("portfolio.html", portfolio()); w("blog.html", blog()); w("contact.html", contact()); w("services.html", services_page())
    w("rooms.html", room_portfolio())
    w("favourites.html", favourites_page())
    for slug, service in SERVICES.items(): w(f"services/{slug}.html", renovation_page(slug, service))
    w(f"services/{FLEXI_PATH}.html", renovation_page(FLEXI_PATH, FLEXI))
    for i in range(len(PROJ)): w(f"projects/{PROJ[i]['slug']}.html", project(i))
    for p in POSTS: w(f"blog/{p['slug']}.html", post_page(p))
    prune("projects", {f"{p['slug']}.html" for p in PROJ}); prune("blog", {f"{p['slug']}.html" for p in POSTS})
    write_sitemap()
    write_seed()
