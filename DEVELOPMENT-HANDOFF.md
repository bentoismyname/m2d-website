# Development handoff

This branch preserves the working source from the local `portfolio-editorial-copy` checkout as of 12 December 2026. Its base is `13e8a92` (sixteen expanded portfolio stories). GitHub `main` at `5e1104d` already contains that base and 30 subsequent commits. GitHub’s branch named `portfolio-editorial-copy` was at `cd3125f` when checked.

## Resume development

1. Open the repository root in Codex and read `AGENTS.md`.
2. Preview this branch with the local commands there. Review GitHub `main` alongside this checkpoint before merging or deploying.
3. Reconcile the remaining changes in a separate integration branch. There are overlapping edits in `assets/css/style.css`, `assets/portal/portal.css`, `assets/portal/portal.js` and `build/build.py`. Keep the portfolio captions and related projects from `main` when reconciling the site output. Review both sides of `build/package.py` as well.

## Work in this checkpoint

- Website sources cover Linen Cove, Quiet Passage and Sienna Lounge; HDB 2-room Flexi and BTO service and guide content; and floor-plan click reporting. GitHub `main` already has identical copies of many of the website files. Build before previewing because some checked-in HTML predates the local source changes.
- Staff project work scope, homeowner invitations and checklist template editing live in `assets/portal/`. The local workflow adds versioned assignments, homeowner submissions and staff review. See the README for the Supabase migration order and Auth configuration.
- Both branches include administrator controls for publishing the standalone CL-02 worksheet. GitHub `main` uses that setting to show or hide the standalone download links in the homeowner portal. This checkpoint renders the assigned checklist library in that panel. Decide how those workflows should coexist before integrating, including how the publication setting should affect existing homeowners.
- Verify local routes and the demo flows. For live checks, use a development Supabase project and test staff and homeowner sign-in, invitations, existing CL-02 revisions, template assignment, review and file access. Verify CMS overrides and floor-plan reporting with configured services.

The static build and packaging, JavaScript syntax checks, and all seven standalone portal API tests passed for this checkpoint. The authenticated integrated portal, production hosting, and database migrations still need verification.

The original photo and video files under the capitalized `projects/` folders, five standalone HTML drafts, and the editorial copy file beside the original checkout are in a separate private transfer archive. The optimized site media and source content needed for the normal build are in Git. Keep the private material alongside the project when transferring it.
