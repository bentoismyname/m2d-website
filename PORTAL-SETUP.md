# M2D client portal: setup

What each address is for, what to switch on once, and how the team uses it day to day.
Code lives on the branch `integration/portal-admin`. Nothing here is live until that branch is published.

| Address | Who | What they do there |
| --- | --- | --- |
| `www.m2decor.com/admin` | Benjamin (owner) | Main login. Website content, plus **Clients & projects**: every renovation in one table. |
| `www.m2decor.com/id` | Benjamin, designers (IDs), supervisors | Update stages, checklists and the handover form. Benjamin sees every project; an ID sees only the projects tagged to them. |
| `www.m2decor.com/my` | Homeowners | Progress tracker, renovation checklists, handover form with sign-off. |

`/admin` and `/id` share one sign-in: once Benjamin is signed in at `/admin`, **Open the renovation portal** takes him straight in.

## Who can sign in

- **Benjamin** is the website owner, which makes him the portal admin automatically.
- **Designers and supervisors** exist only if Benjamin creates them: `/id` > **Team** > add name, email, role and a password.
- **Homeowners** can sign in only if staff added their email to a project. There is no sign-up page. At `/my` they sign in with their email and a password the team sets for them, or they choose **Email me a sign-in code instead** and get a one-time code by email.
  - **Set the password in the portal:** tracker table > **Portal login** column > **Set password** (admin, or the project's designer). At least 8 characters. It is not emailed; tell the homeowner yourself.
  - **Or set it in Supabase:** Authentication > Users > **Add user** > **Create new user**, with the same email as on the project, a password, and **Auto Confirm User** ticked. This only works for an email that has no account yet; a homeowner already added through the portal has one, so use **Set password** for them.
  - A user made in Supabase is only a homeowner. Staff need a role too, so make designers and supervisors under `/id` > **Team**.
- A homeowner sees only their own project. A person who somehow has an account but is on no project sees nothing (this is enforced in the database, not just on the page).

## One-time setup

Do these in order. Steps 1 to 4 can be done before the new code is published; they do not change the live site.

### 1. Database: run one file

Supabase > **SQL Editor** > **New query** > paste all of `supabase/portal-handover.sql` > **Run**.

It adds the handover form, the sign-off records and the summary the tracker table reads. It is safe to run twice.
The earlier files (`portal.sql`, `portal-checklists.sql`, `portal-checklist-templates.sql`) are already applied on the live project.
Until this file is run, the Handover tab shows "not switched on yet" and everything else keeps working.

### 2. Resend: verify the sending domain

1. In Resend > **Domains** > **Add domain**. Use the domain the emails should come from (for example `m2decor.com`).
2. Add the DNS records Resend shows, at wherever the domain's DNS is managed, and wait for **Verified**.
3. Resend > **API Keys** > **Create API key** (permission: *Sending access*). Copy it once; it is used in steps 3 and 5.

### 3. Supabase: send email through Resend

Supabase > **Authentication** > **Emails** > **SMTP Settings** > enable custom SMTP:

| Field | Value |
| --- | --- |
| Sender email | an address on the verified domain, e.g. `portal@m2decor.com` |
| Sender name | `M2D Interior Design` |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | the Resend API key |

Without this, Supabase sends only 2 emails an hour and only to the project's own team members, so homeowners would never get a code.
With it, the limit becomes 30 an hour; raise it under **Authentication > Rate Limits** if that is ever too low.

### 4. Supabase: paste the M2D emails and lock sign-ups

**Authentication > Emails > Templates**. For each row, open the file, copy everything, paste it over the template body, set the subject, save.
To see them all first, open `supabase/templates/preview.html` in a browser.

| Supabase template | File in `supabase/templates/` | Subject |
| --- | --- | --- |
| Magic link or OTP | `m2d-sign-in.html` | `Your M2D sign-in code` |
| Confirm sign up | `m2d-confirm.html` | `Confirm your email for M2D` |
| Invite user | `m2d-invite.html` | `You have been invited to M2D` |
| Reset password | `m2d-reset-password.html` | `Reset your M2D password` |
| Change email address | `m2d-change-email.html` | `Confirm your new email for M2D` |

The one homeowners see every time they sign in is **Magic link or OTP**. The others are for completeness.

Then:

- **Authentication > Sign In / Providers**: turn **Allow new users to sign up** off. From then on an account exists only if the M2D team made it.
- **Authentication > Sign In / Providers > Email**: leave the one-time code at 6 digits and its expiry at 3600 seconds (one hour).
- **Authentication > URL Configuration**: Site URL `https://www.m2decor.com`. Redirect URLs: `https://www.m2decor.com/admin/`, `https://www.m2decor.com/id/`, `https://www.m2decor.com/my/`.

### 5. Vercel: settings for the welcome email

Vercel > the M2D project > **Settings > Environment Variables** (Production), then redeploy:

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | the Resend API key |
| `PORTAL_EMAIL_FROM` | `M2D Interior Design <portal@m2decor.com>` (must be on the verified domain) |
| `PORTAL_EMAIL_REPLY_TO` | optional: where replies should go, e.g. the studio's enquiry address |

`SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are already set.
If the two Resend values are missing, adding a homeowner still works: they get the sign-in code email instead of the welcome email.

## Day to day

1. **New client.** `/id` > **New project** > fill in the homeowner's name and email. The project is tagged to whoever creates it, and the homeowner is emailed the welcome straight away. Benjamin can pick the designer.
2. **Hand a project to another ID.** In the tracker table, change the name in the **Designer** column. The old designer stops seeing it; the new one sees it at once.
3. **Track everything.** `/admin` > **Clients & projects** (or `/id` > **Tracker table**) lists every project with designer, progress, days ahead or behind, site checklist, homeowner checklists, handover status, whether the homeowner has signed in, and last update. Search, filter by designer or status, sort, and **Download CSV**.
4. **Homeowner has not signed in.** The **Portal login** column shows *Not invited*, *Invited* or *Signed in*. **Send invite** / **Send again** re-sends the email. **Set password** gives them a password to sign in with, which works even if emails are not arriving.
5. **Handover.** Open the project > **Handover** tab. Tick the 41 walkthrough items, list defects, set the date. Then either
   - tick **Ready for the homeowner to sign** and the homeowner signs at `/my` on their own phone, or
   - hand over the device and the homeowner signs on the spot (recorded as signed in person, with the staff member as witness).
   The M2D representative signs too. Once both have signed the project shows **Handed over**. **Print or save as PDF** gives a copy.
6. **A mistake after signing.** Only Benjamin can **Reopen handover**. It removes both signatures so the form can be corrected and signed again.

## What has been checked, and what has not

Checked on a local copy, not on the live project:

- Tracker table, reassigning a designer, the handover form, both signatures, the homeowner view and reopening, in demo mode (`/id/?demo`, `/my/?demo`), on desktop and phone widths.
- The database rules in `supabase/portal-handover.sql`, on a local Postgres with stand-ins for Supabase: 33 checks of who can read, edit, sign and reopen (`supabase/tests/handover.test.sql`).
- The invite and login-status API against a pretend Supabase and Resend: 13 checks (`node supabase/tests/portal-users-api.test.mjs`).

Not checked, because it needs the real accounts: a real email arriving through Resend, a real sign-in with a code on the live Supabase project, and the **Clients & projects** page in `/admin` with real data.
After publishing, do one full run with a test email address: create a project, receive the welcome, sign in at `/my`, sign the handover.

## Changing the emails later

Edit `netlify/lib/portal-email.mjs` (the shared design) or `supabase/templates/build.mjs` (the wording), run `node supabase/templates/build.mjs`, then paste the changed files into Supabase again. The welcome email updates on the next deploy.
