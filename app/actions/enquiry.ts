"use server";

import { z } from "zod";
import { Resend } from "resend";
import { company } from "@/lib/content";
import { renderEnquiryEmail } from "@/lib/email/enquiry-template";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  company: z.string().trim().min(2, "Please enter your company name").max(160),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 7, "Please enter a valid phone number")
    .refine((v) => v.length <= 25, "Please enter a valid phone number"),
  email: z.email("Please enter a valid email").max(200),
  interest: z.enum(["erp", "crm", "consulting", "not-sure"]),
  message: z.string().trim().max(2000).optional(),
  blueprint: z.string().max(2000).optional(),
});

type Fields = z.infer<typeof schema>;

export type EnquiryState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<keyof Fields, string[]>>;
  values?: Partial<Record<keyof Fields, string>>;
};

const interestLabel: Record<Fields["interest"], string> = {
  erp: "Custom ERP",
  crm: "Post-Sales CRM Agent",
  consulting: "Process consulting",
  "not-sure": "Not sure yet",
};

export async function submitEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  if (formData.get("website")) {
    return { status: "success" };
  }

  const raw = {
    name: String(formData.get("name") ?? ""),
    company: String(formData.get("company") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    interest: String(formData.get("interest") ?? "not-sure"),
    message: String(formData.get("message") ?? ""),
    blueprint: String(formData.get("blueprint") ?? ""),
  };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      errors: z.flattenError(parsed.error).fieldErrors,
      values: raw,
    };
  }

  const lead = parsed.data;
  const { html, text, attachments } = renderEnquiryEmail({
    name: lead.name,
    company: lead.company,
    phone: lead.phone,
    email: lead.email,
    interest: interestLabel[lead.interest],
    message: lead.message,
    blueprint: lead.blueprint,
  });

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  const to = process.env.ENQUIRY_TO_EMAIL ?? company.email;

  // Do not tell the visitor the enquiry was sent unless Resend can send it.
  if (!apiKey || !from || !to) {
    console.error(
      "[enquiry] Email configuration is incomplete. Set RESEND_API_KEY and ENQUIRY_FROM_EMAIL; ENQUIRY_TO_EMAIL is optional.",
    );
    return {
      status: "error",
      message: "Our enquiry form is temporarily unavailable. Please contact us using the details on this page.",
      values: raw,
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: lead.email,
      subject: `New enquiry: ${lead.company} (${interestLabel[lead.interest]})`.replace(/[\r\n]+/g, " "),
      html,
      text,
      attachments,
    });
    if (error) throw new Error(error.message);
    return { status: "success" };
  } catch (err) {
    console.error("[enquiry] failed to send", err);
    return {
      status: "error",
      message: "Something went wrong sending your enquiry. Please try again, or reach us on WhatsApp.",
      values: raw,
    };
  }
}