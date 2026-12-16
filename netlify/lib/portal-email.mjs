// The M2D email design, in one place.
//  - welcomeEmail() is sent by the portal itself (api/portal/users.mjs) when a homeowner is given access.
//  - supabase/templates/build.mjs uses the same shell to write the templates that are pasted into
//    Supabase (Authentication > Emails), so every email a client gets looks the same.
// Email clients only understand old-fashioned HTML: tables, inline styles, no web fonts or scripts.
const LOGO = "https://www.m2decor.com/assets/img/logo.png";
const INK = "#211E1F", MUTED = "#7A7068", ORANGE = "#E37F32", LINE = "#EDE4DA", PAPER = "#F6F3EF";
const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";

export const escapeHtml = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const para = html => `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:26px;color:${INK};">${html}</p>`;
const small = html => `<p style="margin:0 0 12px;font-family:${FONT};font-size:14px;line-height:22px;color:${MUTED};">${html}</p>`;

// paragraphs / notes are HTML strings (escape anything a person typed before passing it in)
export function emailShell({ title, preheader, heading, paragraphs = [], code, codeLabel, button, notes = [] }) {
  const codeBlock = code ? `
          <tr><td style="padding:4px 40px 20px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
              <td align="center" bgcolor="#FDF4EA" style="background:#FDF4EA;border:1px solid #F3DCC6;border-radius:14px;padding:22px 12px;">
                <p style="margin:0 0 6px;font-family:${FONT};font-size:11px;line-height:16px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;color:#A3521A;">${codeLabel || "Your sign-in code"}</p>
                <p style="margin:0;font-family:'SF Mono',Menlo,Consolas,'Courier New',monospace;font-size:34px;line-height:42px;letter-spacing:8px;font-weight:bold;color:${INK};">${code}</p>
              </td>
            </tr></table>
          </td></tr>` : "";
  const buttonBlock = button ? `
          <tr><td style="padding:4px 40px 24px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td align="center" bgcolor="${INK}" style="background:${INK};border-radius:999px;">
                <a href="${button.url}" target="_blank" style="display:inline-block;padding:15px 30px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:bold;color:#FFFFFF;text-decoration:none;border-radius:999px;"><span style="color:${ORANGE};">&#9679;</span>&nbsp;&nbsp;${button.label}</a>
              </td>
            </tr></table>
          </td></tr>` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:${PAPER};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${PAPER};font-size:1px;line-height:1px;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PAPER}" style="background:${PAPER};">
  <tr><td align="center" style="padding:32px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
      <tr><td bgcolor="#FFFFFF" style="background:#FFFFFF;border-radius:18px;border:1px solid ${LINE};">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr><td style="padding:32px 40px 0;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
              <td style="vertical-align:middle;"><img src="${LOGO}" width="114" height="38" alt="M2D" style="display:block;border:0;outline:none;width:114px;height:38px;font-family:${FONT};font-size:26px;font-weight:bold;color:${ORANGE};"></td>
              <td style="vertical-align:middle;padding-left:14px;font-family:${FONT};font-size:10px;line-height:14px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;color:#6B4A14;">Interior Design<br>&amp; Consultancy</td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:22px 40px 0;"><div style="height:3px;width:44px;background:${ORANGE};border-radius:2px;font-size:0;line-height:0;">&nbsp;</div></td></tr>
          <tr><td style="padding:22px 40px 4px;">
            <h1 style="margin:0 0 16px;font-family:${FONT};font-size:26px;line-height:32px;font-weight:bold;color:${INK};letter-spacing:-0.3px;">${heading}</h1>
            ${paragraphs.map(para).join("\n            ")}
          </td></tr>${codeBlock}${buttonBlock}
          <tr><td style="padding:0 40px 28px;">
            ${notes.map(small).join("\n            ")}
          </td></tr>
        </table>
      </td></tr>
      <tr><td align="center" style="padding:22px 24px 0;">
        <p style="margin:0 0 6px;font-family:${FONT};font-size:12px;line-height:18px;font-weight:bold;color:${INK};">M2D Interior Design &amp; Consultancy</p>
        <p style="margin:0 0 6px;font-family:${FONT};font-size:12px;line-height:18px;color:${MUTED};">38 Woodlands Industrial Park E1, #05-12, Singapore 757700</p>
        <p style="margin:0;font-family:${FONT};font-size:12px;line-height:18px;color:${MUTED};"><a href="https://www.m2decor.com" style="color:${MUTED};text-decoration:underline;">www.m2decor.com</a> &nbsp;&middot;&nbsp; <a href="https://wa.me/6598221113" style="color:${MUTED};text-decoration:underline;">WhatsApp +65 9822 1113</a></p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>
`;
}

// Sent when staff add a homeowner's email to a project. It carries no code or one-time link, so it never
// expires: the homeowner opens My Renovation, types this email, and gets a fresh sign-in code.
export function welcomeEmail({ projectName = "", designerName = "", url = "https://www.m2decor.com/my/" } = {}) {
  const project = projectName ? ` for <strong>${escapeHtml(projectName)}</strong>` : "";
  const by = designerName ? `${escapeHtml(designerName)} at M2D` : "Your M2D designer";
  const shown = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return {
    subject: "Your M2D renovation portal is ready",
    html: emailShell({
      title: "Your M2D renovation portal is ready",
      preheader: "Follow your renovation, complete your checklists and sign your handover form online.",
      heading: "Welcome to My Renovation",
      paragraphs: [
        `${by} has set up your private renovation page${project}.`,
        "You can follow each stage as work happens on site, complete your renovation checklists, and sign your handover form when your home is ready.",
      ],
      button: { url, label: "Open My Renovation" },
      notes: [
        "<strong>How to sign in:</strong> enter this email address on the page and we will send you a one-time code. There is no password to remember.",
        `Only this email address can open your project. If the button does not work, go to ${escapeHtml(shown)} in your browser.`,
      ],
    }),
    text: `Welcome to My Renovation\n\n${designerName ? designerName + " at M2D" : "Your M2D designer"} has set up your private renovation page${projectName ? " for " + projectName : ""}.\n\nYou can follow each stage as work happens on site, complete your renovation checklists, and sign your handover form when your home is ready.\n\nOpen My Renovation: ${url}\n\nHow to sign in: enter this email address on the page and we will send you a one-time code. There is no password to remember. Only this email address can open your project.\n\nM2D Interior Design & Consultancy\n38 Woodlands Industrial Park E1, #05-12, Singapore 757700\nWhatsApp +65 9822 1113`,
  };
}
