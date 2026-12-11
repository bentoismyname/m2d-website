#!/usr/bin/env python3
"""Copy the finished website into dist/ (what Netlify publishes). Leaves out the build scripts,
the handover portal, notes and the unused source videos."""
import base64, json, os, re, shutil
from pathlib import Path
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")
PAGES = ["index.html", "about.html", "services.html", "portfolio.html", "blog.html", "contact.html"]
FOLDERS = ["projects", "blog", "services", "assets", "admin", "id", "my"]
SKIP = {"hero-previous.mp4", "hero-source.mp4", "hero2-source.mp4", ".DS_Store"}

portal_url = os.environ.get("M2D_PORTAL_SUPABASE_URL", "").strip()
portal_key = os.environ.get("M2D_PORTAL_SUPABASE_ANON_KEY", "").strip()
if bool(portal_url) != bool(portal_key):
    raise SystemExit("Set both M2D portal Supabase environment variables together.")
if portal_url:
    parsed = urlsplit(portal_url)
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.path not in ("", "/") or parsed.query or parsed.fragment:
        raise SystemExit("M2D_PORTAL_SUPABASE_URL must be an HTTPS project origin.")
    if not portal_key.startswith(("sb_publishable_", "eyJ")):
        raise SystemExit("Use the Supabase publishable or legacy anon key for the portal.")
    if portal_key.startswith("eyJ"):
        try:
            payload = portal_key.split(".")[1]
            role = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4))).get("role")
        except (IndexError, ValueError, AttributeError):
            role = None
        if role != "anon":
            raise SystemExit("Only a Supabase anon JWT may be embedded in the portal.")

shutil.rmtree(DIST, ignore_errors=True)
os.makedirs(DIST)
for p in PAGES:
    shutil.copy2(os.path.join(ROOT, p), DIST)
for f in FOLDERS:
    shutil.copytree(os.path.join(ROOT, f), os.path.join(DIST, f), ignore=lambda d, names: [n for n in names if n in SKIP])
for extra in ("robots.txt", "sitemap.xml", "favicon.ico", "googlec88802cce4d849f0.html"):
    if os.path.exists(os.path.join(ROOT, extra)): shutil.copy2(os.path.join(ROOT, extra), DIST)
staging_preview = (
    os.environ.get("VERCEL_ENV") == "preview"
    and os.environ.get("VERCEL_GIT_COMMIT_REF") == "staging/portal-checklists"
)
if portal_url or staging_preview:
    settings = {"supabaseUrl": portal_url.rstrip("/"), "supabaseAnonKey": portal_key} if portal_url else {}
    config = json.dumps(settings).replace("<", r"\u003c")
    for route in ("id", "my"):
        page = Path(DIST, route, "index.html")
        html = page.read_text(encoding="utf-8")
        marker = '<script src="../admin/config.js"></script>'
        if html.count(marker) != 1:
            raise SystemExit(f"Missing a unique portal configuration script in /{route}/")
        page.write_text(html.replace(marker, marker + f"\n<script>window.M2D_PORTAL_CONFIG = {config};</script>"), encoding="utf-8")

# The live site runs with clean addresses (vercel.json "cleanUrls"), so links drop ".html":
# about.html -> about, ../index.html -> ../, projects/hozon.html#x -> projects/hozon#x
LINK = re.compile(r'(href=")((?:https://(?:www\.)?m2decor\.com)?[^":#?]*?)\.html(?=[#?"])')
def clean_link(m):
    path = re.sub(r"(^|/)index$", r"\1", m.group(2))
    return m.group(1) + (path or "./")
for d, _, fs in os.walk(DIST):
    for f in fs:
        if f.endswith(".html"):
            fp = os.path.join(d, f); t = open(fp, encoding="utf-8").read(); n = LINK.sub(clean_link, t)
            if n != t: open(fp, "w", encoding="utf-8").write(n)
size = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(DIST) for f in fs)
print(f"dist/ ready: {size / 1e6:.0f} MB")
