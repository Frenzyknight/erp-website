import { company } from "@/lib/content";

export type EnquiryEmailInput = {
  name: string;
  company: string;
  phone: string;
  email: string;
  interest: string;
  message?: string;
  blueprint?: string;
};

const font = "'Inter',Arial,sans-serif";
const labelCell =
  "padding:8px 16px;color:#526277;font-family:" + font + ";font-size:12px;line-height:18px;vertical-align:top;";
const valueCell =
  "padding:8px 16px;color:#0b1b2e;font-family:" + font + ";font-size:13px;font-weight:600;line-height:18px;vertical-align:top;overflow-wrap:anywhere;";
const valueCellMuted =
  "padding:8px 16px;color:#46566b;font-family:" + font + ";font-size:13px;line-height:18px;vertical-align:top;overflow-wrap:anywhere;";
const sectionDivider =
  "padding:10px 16px 6px;border-top:1px solid #e1e7ef;background:#f5f7fb;color:#46566b;font-family:" +
  font +
  ";font-size:10px;font-weight:700;letter-spacing:1.3px;line-height:15px;";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

const lineBreaks = (value: string) => escapeHtml(value).replace(/\r?\n/g, "<br />");

const formatReceivedAt = () =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

/** Plain-text block for clipboard helpers and the text email part. */
export function formatEnquiryCopyText(input: EnquiryEmailInput, receivedAt?: string) {
  const when = receivedAt ?? formatReceivedAt();
  return [
    `${company.name} — enquiry details`,
    `Received: ${when} IST`,
    "",
    `Interested in: ${input.interest}`,
    `Name: ${input.name}`,
    `Company: ${input.company}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone}`,
    input.blueprint?.trim() ? "\nERP blueprint:\n" + input.blueprint.trim() : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function blueprintRows(blueprint: string) {
  const lines = blueprint
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return "";

  return lines
    .map((line, index) => {
      const colon = line.indexOf(":");
      const label = colon === -1 ? "Detail" : line.slice(0, colon).trim();
      const value = colon === -1 ? line : line.slice(colon + 1).trim();
      const labelPadding = index === 0 ? "padding:12px 16px 8px;" : "padding:8px 16px;";
      const valuePadding = index === 0 ? "padding:12px 16px 8px;" : "padding:8px 16px;";
      return `
    <tr>
      <td width="118" style="${labelCell}${labelPadding}">${escapeHtml(label)}</td>
      <td style="${valueCell}${valuePadding}">${lineBreaks(value)}</td>
    </tr>`;
    })
    .join("");
}

function detailRow(label: string, valueHtml: string, options?: { muted?: boolean; first?: boolean }) {
  const pad = options?.first ? "padding:13px 16px 8px;" : "padding:8px 16px;";
  const valueStyle = options?.muted ? valueCellMuted : valueCell;
  return `
    <tr>
      <td width="118" style="${labelCell}${pad}">${escapeHtml(label)}</td>
      <td style="${valueStyle}${pad}">${valueHtml}</td>
    </tr>`;
}

/** Branded, email-client-friendly HTML and plain-text versions of a website enquiry. */
export function renderEnquiryEmail(input: EnquiryEmailInput) {
  const name = escapeHtml(input.name);
  const business = escapeHtml(input.company);
  const email = escapeHtml(input.email);
  const phone = escapeHtml(input.phone);
  const interest = escapeHtml(input.interest);
  const receivedAt = formatReceivedAt();
  const safePhoneLink = input.phone.replace(/[^+\d]/g, "");
  const copyText = formatEnquiryCopyText(input, receivedAt);
  const copyHref = `data:text/plain;charset=utf-8,${encodeURIComponent(copyText)}`;

  const messageHtml = input.message?.trim()
    ? lineBreaks(input.message.trim())
    : "<span style=\"color:#526277;\">No additional message was provided.</span>";

  const blueprintSection = input.blueprint?.trim()
    ? `
    <tr>
      <td colspan="2" style="${sectionDivider}">ERP BLUEPRINT</td>
    </tr>
    ${blueprintRows(input.blueprint)}`
    : "";

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>New website enquiry | ${escapeHtml(company.name)}</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
      @media only screen and (max-width: 600px) {
        .email-shell { width:100% !important; }
        .email-content { padding-left:22px !important;padding-right:22px !important; }
        .email-footer { padding-left:22px !important;padding-right:22px !important; }
        .email-title { font-size:29px !important;line-height:35px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#f5f7fb;color:#0b1b2e;font-family:${font};-webkit-font-smoothing:antialiased;">
    <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
      New enquiry from ${name} at ${business} — ${interest}.
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f5f7fb;">
      <tr>
        <td align="center" style="padding:32px 14px;">
          <table role="presentation" class="email-shell" width="620" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:620px;border:1px solid #e1e7ef;border-radius:12px;overflow:hidden;background:#ffffff;">
            <tr>
              <td style="padding:25px 32px;background:#0b1f3a;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="left" valign="middle">
                      <div style="color:#ffffff;font-family:'Hanken Grotesk',Arial,sans-serif;font-size:19px;font-weight:700;letter-spacing:2.2px;line-height:22px;">POLARIS</div>
                      <div style="margin-top:3px;color:#8db0ff;font-family:${font};font-size:9px;font-weight:700;letter-spacing:2.7px;line-height:13px;">CONSULTING</div>
                    </td>
                    <td align="right" valign="middle" style="color:#b4c2d6;font-family:${font};font-size:10px;font-weight:600;letter-spacing:1.2px;line-height:15px;">WEBSITE ENQUIRY</td>
                  </tr>
                </table>
                <p style="margin:18px 0 0;color:#b4c2d6;font-family:${font};font-size:12px;line-height:18px;">${escapeHtml(company.tagline)}</p>
              </td>
            </tr>
            <tr>
              <td class="email-content" style="padding:34px 32px 25px;">
                <p style="margin:0 0 11px;color:#2b5cf0;font-family:${font};font-size:10px;font-weight:700;letter-spacing:1.5px;line-height:15px;">A NEW LEAD HAS COME IN</p>
                <h1 class="email-title" style="margin:0;color:#0b1f3a;font-family:'Hanken Grotesk',Arial,sans-serif;font-size:34px;font-weight:600;letter-spacing:-0.8px;line-height:40px;">A new enquiry is here.</h1>
                <p style="margin:12px 0 0;color:#526277;font-family:${font};font-size:14px;line-height:22px;">Someone has reached out through the Polaris website. Their details are below.</p>
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;">
                  <tr>
                    <td style="padding:7px 11px;border:1px solid #dce5ff;border-radius:5px;background:#ecf1fe;color:#1e46c7;font-family:${font};font-size:12px;font-weight:600;line-height:16px;">${interest}</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td class="email-content" style="padding:0 32px 25px;">
                <div style="border:1px solid #e1e7ef;border-radius:8px;overflow:hidden;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f5f7fb;">
                    <tr>
                      <td style="padding:13px 16px;font-family:${font};font-size:10px;font-weight:700;letter-spacing:1.3px;line-height:15px;color:#46566b;">CONTACT &amp; ERP BLUEPRINT</td>
                      <td align="right" style="padding:10px 16px;">
                        <a href="${copyHref}" target="_blank" rel="noopener noreferrer" title="Opens plain text so you can copy all contact and blueprint details" style="display:inline-block;padding:7px 12px;border:1px solid #c5d4f7;border-radius:5px;background:#ffffff;color:#1e46c7;font-family:${font};font-size:11px;font-weight:600;line-height:14px;text-decoration:none;white-space:nowrap;">Copy details</a>
                      </td>
                    </tr>
                  </table>
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    ${detailRow("Interested in", interest, { first: true })}
                    ${detailRow("Name", name)}
                    ${detailRow("Company", business)}
                    ${detailRow("Email", `<a href="mailto:${email}" style="color:#2b5cf0;text-decoration:none;font-weight:600;">${email}</a>`)}
                    ${detailRow("Phone", `<a href="tel:${escapeHtml(safePhoneLink)}" style="color:#0b1b2e;text-decoration:none;font-weight:600;">${phone}</a>`)}
                    ${detailRow("Received", `${escapeHtml(receivedAt)} IST`, { muted: true })}
                    ${blueprintSection}
                  </table>
                </div>
              </td>
            </tr>
            <tr>
              <td class="email-content" style="padding:0 32px 25px;">
                <div style="padding:19px 20px;border-left:3px solid #2b5cf0;border-radius:0 7px 7px 0;background:#f5f7fb;">
                  <p style="margin:0 0 10px;color:#2b5cf0;font-family:${font};font-size:10px;font-weight:700;letter-spacing:1.3px;line-height:15px;">MESSAGE</p>
                  <div style="color:#0b1b2e;font-family:${font};font-size:13px;line-height:21px;overflow-wrap:anywhere;">${messageHtml}</div>
                </div>
              </td>
            </tr>
            <tr>
              <td class="email-content" style="padding:0 32px 34px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="center" bgcolor="#2b5cf0" style="border-radius:6px;">
                      <a href="mailto:${email}" style="display:inline-block;padding:13px 20px;color:#ffffff;font-family:${font};font-size:13px;font-weight:600;line-height:18px;text-decoration:none;">Reply to ${name} &rarr;</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td class="email-footer" style="padding:21px 32px;border-top:1px solid #e1e7ef;background:#ffffff;">
                <p style="margin:0;color:#0b1f3a;font-family:'Hanken Grotesk',Arial,sans-serif;font-size:14px;font-weight:600;line-height:20px;">${escapeHtml(company.name)}</p>
                <p style="margin:5px 0 0;color:#526277;font-family:${font};font-size:11px;line-height:18px;">${escapeHtml(company.email)} &nbsp;&middot;&nbsp; ${escapeHtml(company.phoneDisplay)}</p>
                <p style="margin:12px 0 0;color:#8593a7;font-family:${font};font-size:10px;line-height:16px;">This notification was sent from the Polaris Consulting website enquiry form.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `${company.name} — New website enquiry`,
    `Received: ${receivedAt} IST`,
    "",
    `Interested in: ${input.interest}`,
    `Name: ${input.name}`,
    `Company: ${input.company}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone}`,
    "",
    "Message:",
    input.message?.trim() || "No additional message was provided.",
    input.blueprint?.trim() ? "\nERP blueprint:\n" + input.blueprint.trim() : "",
    "",
    `Reply directly to this email to reach ${input.name}.`,
  ]
    .filter(Boolean)
    .join("\n");

  return { html, text };
}