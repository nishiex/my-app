import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAllowedRequestOrigin } from "../request-origin";

export const runtime = "nodejs";

const inquiryOptions = ["General inquiry", "Pricing and orders", "Host a kiosk", "Request a demo", "Distributor application", "Technical support"] as const;
const submissionSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(24).refine((value) => !value || /^[+()\d.\s-]{7,24}$/.test(value), "Invalid phone number"),
  inquiry: z.enum(inquiryOptions),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(200).optional(),
});

const rateLimits = new Map<string, { count: number; expires: number }>();
const processed = new Map<string, number>();
const hostingerApiBaseUrl = "https://api.mail.hostinger.com";

type HostingerAccountResponse = {
  data?: {
    mailboxes?: Array<{ resourceId?: string; address?: string }>;
  };
};

type HostingerErrorResponse = {
  error?: string;
  code?: string;
};

let mailboxResourceIdCache: { sender: string; resourceId: string; expires: number } | null = null;

async function resolveMailboxResourceId(token: string, sender: string) {
  const configuredResourceId = process.env.HOSTINGER_MAILBOX_RESOURCE_ID?.trim();
  if (configuredResourceId) return configuredResourceId;

  if (mailboxResourceIdCache && mailboxResourceIdCache.expires > Date.now() && mailboxResourceIdCache.sender === sender) {
    return mailboxResourceIdCache.resourceId;
  }

  const response = await fetch(`${hostingerApiBaseUrl}/api/v1/me`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => null)) as HostingerAccountResponse | HostingerErrorResponse | null;
  if (!response.ok) {
    const error = payload as HostingerErrorResponse | null;
    throw new Error(`Hostinger account lookup failed (${response.status}${error?.code ? ` ${error.code}` : ""})`);
  }

  const mailboxes = (payload as HostingerAccountResponse | null)?.data?.mailboxes ?? [];
  const mailbox = mailboxes.find((item) => item.address?.toLowerCase() === sender.toLowerCase());
  if (!mailbox?.resourceId) throw new Error(`Hostinger mailbox not found for ${sender}`);

  mailboxResourceIdCache = { sender, resourceId: mailbox.resourceId, expires: Date.now() + 10 * 60_000 };
  return mailbox.resourceId;
}

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") && !isAllowedRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  for (const [key, item] of rateLimits) if (item.expires <= now) rateLimits.delete(key);
  for (const [key, expiry] of processed) if (expiry <= now) processed.delete(key);
  const limit = rateLimits.get(ip) ?? { count: 0, expires: now + 10 * 60_000 };
  if (limit.count >= 5) return NextResponse.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });

  let raw: unknown;
  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 12_000) return NextResponse.json({ error: "The submitted form is too large." }, { status: 413 });
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }
  const parsed = submissionSchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Please check the form fields and try again." }, { status: 400 });
  const data = parsed.data;
  if (data.website?.trim()) return NextResponse.json({ ok: true }); // Honeypot: silently discard bots.

  const token = request.headers.get("idempotency-key")?.slice(0, 100);
  if (!token || !/^[\w-]{16,100}$/.test(token)) return NextResponse.json({ error: "Please retry your submission." }, { status: 400 });
  const submissionId = createHash("sha256").update(`${ip}:${token}`).digest("hex");
  if (processed.has(submissionId)) return NextResponse.json({ ok: true, duplicate: true });

  const hostingerToken = process.env.ARCADELX_AUTOMATION_TOKEN || process.env.ArcadeLX_Automation_Token || process.env.HOSTINGER_MAIL_API_TOKEN;
  const sender = process.env.HOSTINGER_MAIL_FROM || process.env.CONTACT_FROM_EMAIL || "info@arcadelx.games";
  const recipientConfig = process.env.HOSTINGER_MAIL_TO || process.env.CONTACT_TO_EMAIL || sender;
  const recipients = recipientConfig.split(",").map((email) => email.trim()).filter(Boolean);
  if (!hostingerToken || !recipients.length || !sender) return NextResponse.json({ error: `Contact delivery is temporarily unavailable. Please email ${sender}.` }, { status: 503 });

  limit.count++;
  rateLimits.set(ip, limit);
  try {
    const mailboxResourceId = await resolveMailboxResourceId(hostingerToken, sender);
    const response = await fetch(`${hostingerApiBaseUrl}/api/v1/mailboxes/${encodeURIComponent(mailboxResourceId)}/send`, {
      method: "POST",
      headers: { Authorization: `Bearer ${hostingerToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        to: recipients,
        displayName: "ArcadeLX Website",
        subject: `ArcadeLX Contact Inquiry - ${data.inquiry}`,
        text: `Full Name: ${data.name}\nEmail Address: ${data.email}\nPhone Number: ${data.phone || "Not provided"}\nReply-To: ${data.email}\nInquiry Type: ${data.inquiry}\n\nMessage:\n${data.message}`,
      }),
      signal: AbortSignal.timeout(12_000),
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => null)) as HostingerErrorResponse | null;
    if (!response.ok) {
      console.error("Hostinger contact delivery failed", { status: response.status, code: payload?.code, message: payload?.error });
      return NextResponse.json({ error: "We couldn't deliver your message right now. Please try again or email info@arcadelx.games." }, { status: 502 });
    }
    processed.set(submissionId, Date.now() + 10 * 60_000);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Hostinger contact request failed", error instanceof Error ? { name: error.name, message: error.message } : { message: "Unknown delivery error" });
    return NextResponse.json({ error: "We couldn't deliver your message right now. Please try again or email info@arcadelx.games." }, { status: 502 });
  }
}
