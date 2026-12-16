// Writes the M2D email templates from the shared design in netlify/lib/portal-email.mjs.
//   node supabase/templates/build.mjs
// Paste each m2d-*.html file into Supabase: Authentication > Emails > Templates (see PORTAL-SETUP.md).
// preview.html shows all of them with sample values; it is for looking at, not for pasting.
import { writeFileSync } from "node:fs";
import { emailShell, welcomeEmail } from "../../netlify/lib/portal-email.mjs";

const here = new URL("./", import.meta.url);
const ignore = "If you did not ask for this, you can ignore this email. Nobody can sign in without the code.";

const templates = {
  // Supabase template "Magic link or OTP": every sign-in at /my (and "email me a link" at /admin)
  "m2d-sign-in.html": { subject: "Your M2D sign-in code", html: emailShell({
    title: "Your M2D sign-in code", preheader: "Enter this code on the M2D sign-in page, or use the one-tap link. It expires in one hour.",
    heading: "Your sign-in code",
    paragraphs: ["Enter this code on the M2D sign-in page to open your renovation."],
    code: "{{ .Token }}",
    notes: [`Prefer a link? <a href="{{ .ConfirmationURL }}" style="color:#A3521A;font-weight:bold;">Sign in with one tap</a>.`,
      "The code and the link work once and expire in one hour. You can always ask for a new one on the sign-in page.", ignore] }) },
  // Supabase template "Confirm sign up": only used if an account has not been confirmed yet
  "m2d-confirm.html": { subject: "Confirm your email for M2D", html: emailShell({
    title: "Confirm your email for M2D", preheader: "Enter this code on the M2D sign-in page to confirm your email.",
    heading: "Confirm your email",
    paragraphs: ["Enter this code on the M2D sign-in page to confirm your email and open your renovation."],
    code: "{{ .Token }}",
    notes: ["The code works once and expires in one hour.", ignore] }) },
  // Supabase template "Invite user": used when someone is invited from the Supabase dashboard
  "m2d-invite.html": { subject: "You have been invited to M2D", html: emailShell({
    title: "You have been invited to M2D", preheader: "Your M2D team has invited you. Open the link to get started.",
    heading: "You have been invited",
    paragraphs: ["Your M2D team has invited you to the M2D renovation portal, where you can follow your project, complete your checklists and sign your handover form."],
    button: { url: "{{ .ConfirmationURL }}", label: "Accept the invitation" },
    notes: ["This link works once and expires in 24 hours. After that, go to www.m2decor.com/my and enter this email address to get a sign-in code.", "If you were not expecting this, please tell your M2D designer."] }) },
  // Supabase template "Reset password": staff accounts only (homeowners have no password)
  "m2d-reset-password.html": { subject: "Reset your M2D password", html: emailShell({
    title: "Reset your M2D password", preheader: "Choose a new password for your M2D staff account.",
    heading: "Reset your password",
    paragraphs: ["We received a request to reset the password for your M2D staff account. Open the link below to choose a new one."],
    button: { url: "{{ .ConfirmationURL }}", label: "Choose a new password" },
    notes: ["This link works once and expires in one hour.", "If you did not ask for this, you can ignore this email. Your password stays the same."] }) },
  // Supabase template "Change email address"
  "m2d-change-email.html": { subject: "Confirm your new email for M2D", html: emailShell({
    title: "Confirm your new email for M2D", preheader: "Confirm the new email address for your M2D account.",
    heading: "Confirm your new email",
    paragraphs: ["Please confirm that you want to use <strong>{{ .NewEmail }}</strong> for your M2D account."],
    button: { url: "{{ .ConfirmationURL }}", label: "Confirm new email" },
    notes: ["If you did not ask for this change, please tell your M2D designer."] }) },
};

for (const [file, t] of Object.entries(templates)) writeFileSync(new URL(file, here), t.html);

// The welcome email is sent by the portal itself; a copy is written so it can be looked at.
const welcome = welcomeEmail({ projectName: "Tampines BTO · Blk 618C", designerName: "Alicia" });
writeFileSync(new URL("m2d-welcome.sample.html", here), welcome.html);

const sample = html => html.replaceAll("{{ .Token }}", "482915").replaceAll("{{ .ConfirmationURL }}", "https://www.m2decor.com/my/").replaceAll("{{ .NewEmail }}", "new.address@example.com");
const frames = [["Welcome (sent when a homeowner is added)", welcome.subject, welcome.html], ...Object.entries(templates).map(([file, t]) => [file, sample(t.subject), sample(t.html)])];
const attr = s => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
writeFileSync(new URL("preview.html", here), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>M2D emails: preview</title>
<style>body{margin:0;padding:32px 20px 60px;background:#e9e4dd;font-family:-apple-system,'Helvetica Neue',Arial,sans-serif;color:#211E1F}h1{font-size:22px;margin:0 0 6px}p.lead{margin:0 0 28px;color:#6b625a}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:28px}figure{margin:0}figcaption{font-size:13px;margin:0 0 8px}figcaption b{display:block;font-size:15px}figcaption span{color:#6b625a}iframe{width:100%;height:760px;border:0;border-radius:14px;background:#fff;box-shadow:0 2px 14px rgba(0,0,0,.12)}</style></head><body>
<h1>M2D emails</h1><p class="lead">Sample values only. The real code, link and project name are filled in when each email is sent.</p><div class="grid">
${frames.map(([name, subject, html]) => `<figure><figcaption><b>${attr(name)}</b><span>Subject: ${attr(subject)}</span></figcaption><iframe title="${attr(name)}" sandbox srcdoc="${attr(html)}"></iframe></figure>`).join("\n")}
</div></body></html>
`);
console.log("Wrote " + (Object.keys(templates).length + 2) + " files to supabase/templates/");
