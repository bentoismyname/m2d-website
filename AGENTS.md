# Working on M2D

- Run development commands from the repository root. Use Python 3.11 (the Netlify build version) and Node.js 18 or newer for JavaScript checks and the standalone portal.
- Start with [DEVELOPMENT-HANDOFF.md](DEVELOPMENT-HANDOFF.md) for branch status and open work. See [README.md](README.md) for the site and [CMS-SETUP.md](CMS-SETUP.md) for Supabase and deployment.
- Make website content changes in `build/content.py`, `build/renovation.py` or `build/posts.json`. Change generator markup in `build/build.py`. The build rewrites public HTML, sitemap, CMS seed data and managed redirects. Inspect those diffs after building.
- Run `python3 build/build.py` and `python3 -m http.server 8871` from a development checkout. A local `build/cms.json` can override source defaults. Run `python3 build/package.py` to check packaging into `dist/`.
- The integrated staff and homeowner portals are under `id/` and `my/`, with shared code in `assets/portal/`. Use `/id/?demo` and `/my/?demo` on the same local origin for the browser demo. The standalone handover app in `portal/` has its own README and tests.
- Use a development Supabase project for authenticated portal verification. Keep service-role credentials and local data outside version control. Check both `vercel.json` and `netlify.toml` when changing deployment routes.

## Cross-device Git workflow

This workflow is for `handoff/cross-device-2026-12-12`. Leave `main` untouched.

1. At the start of a work session, before editing, check the current branch and working tree. If the handoff branch is checked out and the tree is clean, run `git pull --ff-only origin handoff/cross-device-2026-12-12`, then read `DEVELOPMENT-HANDOFF.md`. If the checkout is on another branch, has local changes, or cannot fast-forward, report what you found and wait for direction before editing.
2. When Benjamin says he is done, review the diff and staged changes, run the relevant checks, and create a local commit for the session’s work on the handoff branch. Leave unrelated edits, credentials, private files, and backups out of the commit. Report the commit hash and checks.
3. Ask for explicit approval before each push. Name the commit or commits that would be published. After approval, push only the handoff branch to `origin`.
