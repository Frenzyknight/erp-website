import { company } from "@/lib/content";
import { LOGO_CID, LOGO_PNG_BASE64 } from "@/lib/email/logo";

export type EnquiryEmailInput = {
  name: string;
  company: string;
  phone: string;
  email: string;
  interest: string;
  message?: string;
  blueprint?: string;
};

const font = "Inter,'Segoe UI',Helvetica,Arial,sans-serif";
const display = "'Hanken Grotesk','Segoe UI',Helvetica,Arial,sans-serif";
const cell = `padding:11px 0;border-top:1px solid #e1e7ef;font-family:${font};font-size:14px;line-height:21px;vertical-align:top;`;
const link = "color:#2b5cf0;text-decoration:none;";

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
    input.message?.trim() ? "\nMessage:\n" + input.message.trim() : "",
    input.blueprint?.trim() ? "\nERP blueprint:\n" + input.blueprint.trim() : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function detailRow(label: string, valueHtml: string) {
  return `
    <tr>
      <td width="116" style="${cell}color:#526277;padding-right:12px;">${escapeHtml(label)}</td>
      <td style="${cell}color:#0b1b2e;font-weight:600;word-break:break-word;">${valueHtml}</td>
    </tr>`;
}

function blueprintRows(blueprint: string) {
  return blueprint
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const colon = line.indexOf(":");
      const label = colon === -1 ? "Detail" : line.slice(0, colon).trim();
      return detailRow(label, escapeHtml(colon === -1 ? line : line.slice(colon + 1).trim()));
    })
    .join("");
}

const heading = (title: string) =>
  `<h2 style="margin:0 0 10px;color:#0b1f3a;font-family:${display};font-size:19px;font-weight:500;line-height:25px;">${title}</h2>`;

const button = (href: string, label: string, primary: boolean) =>
  `<a class="btn" href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 20px;border:1px solid ${primary ? "#2b5cf0" : "#c5d4f7"};border-radius:7px;background:${primary ? "#2b5cf0" : "#ffffff"};color:${primary ? "#ffffff" : "#1e46c7"};font-family:${font};font-size:14px;font-weight:600;line-height:19px;text-decoration:none;">${label}</a>`;

/** Branded, email-client-friendly HTML and plain-text versions of a website enquiry. */
export function renderEnquiryEmail(input: EnquiryEmailInput) {
  const name = escapeHtml(input.name);
  const business = escapeHtml(input.company);
  const email = escapeHtml(input.email);
  const phone = escapeHtml(input.phone);
  const interest = escapeHtml(input.interest);
  const receivedAt = formatReceivedAt();
  const safePhoneLink = input.phone.replace(/[^+\d]/g, "");
  const message = input.message?.trim();
  const blueprint = input.blueprint?.trim();

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>New website enquiry | ${escapeHtml(company.name)}</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300;500&family=Inter:wght@400;600&display=swap');
      @media only screen and (max-width:600px) {
        .pad { padding-left:22px !important;padding-right:22px !important; }
        .title { font-size:30px !important;line-height:36px !important; }
        .btn { display:block !important;margin-right:0 !important;text-align:center !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#0b1f3a;">
    <div style="display:none;max-height:0;overflow:hidden;">${name} from ${business} is asking about ${interest}.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b1f3a" style="background:#0b1f3a;">
      <tr>
        <td align="center" style="padding:28px 12px;">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
            <tr>
              <td class="pad" style="padding:0 32px 24px;">
                <img src="cid:${LOGO_CID}" width="184" height="24" alt="${escapeHtml(company.name)}" style="display:block;border:0;color:#ffffff;font-family:${display};font-size:18px;" />
              </td>
            </tr>
            <tr>
              <td class="pad" bgcolor="#ffffff" style="padding:36px 32px 28px;background:#ffffff;border-radius:20px;">
                <p style="margin:0 0 8px;color:#2b5cf0;font-family:${font};font-size:14px;font-weight:600;line-height:20px;">New enquiry: ${interest}</p>
                <h1 class="title" style="margin:0;color:#0b1f3a;font-family:${display};font-size:38px;font-weight:300;letter-spacing:-1px;line-height:44px;">${name}<br />from ${business}</h1>
                <p style="margin:12px 0 24px;color:#526277;font-family:${font};font-size:13px;line-height:20px;">Received ${escapeHtml(receivedAt)} IST</p>
                ${button(`mailto:${email}`, "Reply by email", true)}
                ${
                  message
                    ? `<div style="margin:20px 0 0;padding:20px;border-radius:10px;background:#ecf1fe;color:#0b1b2e;font-family:${font};font-size:15px;line-height:24px;word-break:break-word;">${lineBreaks(message)}</div>`
                    : ""
                }
                <div style="margin-top:28px;">${heading("Contact")}</div>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  ${detailRow("Email", `<a href="mailto:${email}" style="${link}">${email}</a>`)}
                  ${detailRow("Phone", `<a href="tel:${escapeHtml(safePhoneLink)}" style="${link}">${phone}</a>`)}
                </table>
                ${
                  blueprint
                    ? `<div style="margin-top:28px;">${heading("ERP blueprint")}</div>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${blueprintRows(blueprint)}
                </table>`
                    : ""
                }
              </td>
            </tr>
            <tr>
              <td class="pad" style="padding:24px 32px 0;color:#b4c2d6;font-family:${font};font-size:12px;line-height:20px;">
                <span style="color:#ffffff;font-family:${display};font-size:15px;">${escapeHtml(company.tagline)}</span><br />
                ${escapeHtml(company.email)} &nbsp; ${escapeHtml(company.phoneDisplay)}<br />
                Sent from the enquiry form on the Polaris Consulting website.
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

  const attachments = [
    { filename: "polaris-logo.png", content: LOGO_PNG_BASE64, contentType: "image/png", contentId: LOGO_CID },
  ];

  return { html, text, attachments };
}
