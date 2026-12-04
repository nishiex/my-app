import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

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

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") && request.headers.get("origin") !== request.nextUrl.origin) {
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

  const apiKey = process.env.MJ_APIKEY_PUBLIC || process.env.MAILJET_API_KEY;
  const apiSecret = process.env.MJ_APIKEY_PRIVATE || process.env.MAILJET_SECRET_KEY;
  const recipientConfig = process.env.CONTACT_TO_EMAIL || process.env.MAILJET_CONTACT_EMAIL || "info@nileegames.com,anandjha20@gmail.com";
  const recipients = recipientConfig.split(",").map((email) => email.trim()).filter(Boolean);
  const sender = process.env.CONTACT_FROM_EMAIL || process.env.MAILJET_SENDER_EMAIL || "info@nileegames.com";
  if (!apiKey || !apiSecret || !recipients.length || !sender) return NextResponse.json({ error: "Contact delivery is temporarily unavailable. Please email info@nileegames.com." }, { status: 503 });

  limit.count++;
  rateLimits.set(ip, limit);
  try {
    const response = await fetch("https://api.mailjet.com/v3.1/send", {
      method: "POST",
      headers: { Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`, "Content-Type": "application/json" },
      body: JSON.stringify({ Messages: [{
        From: { Email: sender, Name: "ArcadeLX Website" },
        To: recipients.map((email) => ({ Email: email })),
        ReplyTo: { Email: data.email, Name: data.name },
        Subject: `ArcadeLX Contact Inquiry - ${data.inquiry}`,
        TextPart: `Full Name: ${data.name}\nEmail Address: ${data.email}\nPhone Number: ${data.phone || "Not provided"}\nInquiry Type: ${data.inquiry}\n\nMessage:\n${data.message}`,
      }] }),
      signal: AbortSignal.timeout(12_000),
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    const result = payload as { Messages?: Array<{ Status?: string; Errors?: unknown[] }> } | null;
    if (!response.ok || result?.Messages?.[0]?.Status !== "success") {
      console.error("Mailjet contact delivery failed", { status: response.status, messageErrors: result?.Messages?.[0]?.Errors });
      return NextResponse.json({ error: "We couldn't deliver your message right now. Please try again or email info@nileegames.com." }, { status: 502 });
    }
    processed.set(submissionId, Date.now() + 10 * 60_000);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Mailjet contact request failed", error instanceof Error ? { name: error.name, message: error.message } : { message: "Unknown delivery error" });
    return NextResponse.json({ error: "We couldn't deliver your message right now. Please try again or email info@nileegames.com." }, { status: 502 });
  }
}
