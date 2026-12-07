"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, X, Menu, Check, Phone, MessageCircle } from "lucide-react";
import { configs, type LandingConfig } from "@/lib/landing/content";
import { leadSchema } from "@/lib/landing/schema";
import styles from "./landing.module.css";

type AnalyticsWindow = Window & {
  dataLayer?: Record<string, unknown>[];
  fbq?: (type: string, event: string, data: Record<string, unknown>) => void;
};
export function track(event: string, source: string, label?: string) {
  if (readConsent() !== "granted") return;
  const w = window as AnalyticsWindow;
  1;
  const payload = { event, landing_page: source, ...(label ? { label } : {}) };
  (w.dataLayer ??= []).push(payload);
  if (event === "generate_lead")
    w.fbq?.("track", "Lead", { content_name: source });
}
export function CTA({
  source,
  children,
  href = "#enquire",
  secondary = false,
}: {
  source: string;
  children: React.ReactNode;
  href?: string;
  secondary?: boolean;
}) {
  return (
    <a
      className={secondary ? styles.secondary : styles.cta}
      href={href}
      onClick={() => track("cta_click", source, String(children))}
    >
      {children}
    </a>
  );
}
export function Navigation({ config }: { config: LandingConfig }) {
  const [open, setOpen] = useState(false);
  const pages = [
    ["Home", "/"],
    ["Events", "/events/"],
    ["Location Partners", "/location-partners/"],
    ["Corporates", "/corporates/"],
    ["Real Estate", "/real-estate/"],
  ] as const;
  return (
    <header className={styles.nav}>
      <Link href="/" aria-label="ARCADELX home">
        <Image
          src="/arcadelx_logo.png"
          alt="ARCADELX"
          width={150}
          height={48}
        />
      </Link>
      <nav aria-label="Page navigation" className={open ? styles.navOpen : ""}>
        {pages.map(([label, href]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </Link>
        ))}
      </nav>
      <CTA source={config.slug}>
        {config.slug === "real-estate"
          ? "Request Project Proposal"
          : config.cta}
      </CTA>
      <button
        className={styles.menu}
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
export function VideoShowcase({ source }: { source: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  return (
    <>
      <button
        className={styles.videoButton}
        onClick={() => {
          dialog.current?.showModal();
          track("video_open", source);
        }}
        aria-label="Watch ARCADELX gameplay"
      >
        <span className={styles.play}>
          <Play fill="currentColor" />
        </span>
        <span>
          See motion become play
          <small>Watch actual gameplay · Rhythm Slash</small>
        </span>
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        onClose={() => {
          video.current?.pause();
          track("video_close", source);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <button
          autoFocus
          className={styles.close}
          onClick={() => dialog.current?.close()}
          aria-label="Close video"
        >
          <X />
        </button>
        <h2>ARCADELX gameplay</h2>
        <video
          ref={video}
          controls
          preload="none"
          playsInline
          src="/images/videos/rhythm%20slash.webm"
          onPlay={() => track("video_play", source)}
          onEnded={() => track("video_complete", source)}
        >
          <track
            kind="captions"
            src="/landing/gameplay.vtt"
            srcLang="en"
            label="English"
            default
          />
        </video>
        <p>
          Rhythm Slash gameplay capture. Request a demo to see the full
          motion-controlled experience.
        </p>
      </dialog>
    </>
  );
}
export function LeadForm({ config }: { config: LandingConfig }) {
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const started = useRef(false);
  const lock = useRef(false);
  const key = useRef("");
  const status = useRef<HTMLDivElement>(null);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget;
    const fd = new FormData(form);
    const utm: Record<string, string> = {};
    const query = new URLSearchParams(location.search);
    for (const name of [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
      "gclid",
      "fbclid",
    ]) {
      const value = query.get(name);
      if (value) utm[name] = value.slice(0, 300);
    }
    const raw = {
      source: config.slug,
      name: fd.get("name"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      details: Object.fromEntries(
        config.fields.map((f) => [f.name, fd.get(f.name) || ""]),
      ),
      message: fd.get("message") || "",
      consent: fd.get("consent") === "on",
      website: fd.get("website") || "",
      utm,
    };
    const parsed = leadSchema.safeParse(raw);
    setError("");
    setErrors({});
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues)
        fields[String(issue.path.at(-1))] = issue.message;
      setErrors(fields);
      setError("Please check the highlighted fields.");
      const first = form.elements.namedItem(Object.keys(fields)[0]);
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    lock.current = true;
    setBusy(true);
    if (!key.current) key.current = crypto.randomUUID();
    try {
      const response = await fetch("/api/landing-leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": key.current,
        },
        body: JSON.stringify(parsed.data),
        signal: AbortSignal.timeout(30000),
      });
      const result = await response.json();
      if (!response.ok || !result.ok)
        throw new Error(
          result.error ||
            "Your enquiry could not be delivered. Please try again.",
        );
      setSuccess(true);
      track("generate_lead", config.slug);
      form.reset();
      key.current = "";
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to send. Please try again.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
      setTimeout(() => status.current?.focus(), 0);
    }
  }
  const common = [
    { name: "name", label: "Full name", type: "text", autocomplete: "name" },
    {
      name: "email",
      label: "Work email",
      type: "email",
      autocomplete: "email",
    },
    {
      name: "phone",
      label: "Phone number (with country code)",
      type: "tel",
      autocomplete: "tel",
    },
  ];
  return (
    <form
      className={styles.form}
      onSubmit={submit}
      noValidate
      onFocus={() => {
        if (!started.current) {
          track("form_start", config.slug);
          started.current = true;
        }
      }}
    >
      <h3>Let’s create something worth experiencing.</h3>
      <p>
        Tell us a little about your requirements. Our team will help plan the
        right solution.
      </p>
      <div className={styles.fields}>
        {common.map((f) => (
          <label key={f.name}>
            {f.label} <span>*</span>
            <input
              name={f.name}
              type={f.type}
              autoComplete={f.autocomplete}
              required
              maxLength={f.name === "phone" ? 30 : 254}
              aria-invalid={!!errors[f.name]}
              aria-describedby={errors[f.name] ? `${f.name}-error` : undefined}
            />
            {errors[f.name] && (
              <small id={`${f.name}-error`} className={styles.error}>
                {errors[f.name]}
              </small>
            )}
          </label>
        ))}
        {config.fields.map((f) => (
          <label key={f.name}>
            {f.label} {!f.optional && <span>*</span>}
            {f.options ? (
              <select
                name={f.name}
                defaultValue=""
                required={!f.optional}
                aria-invalid={!!errors[f.name]}
                aria-describedby={
                  errors[f.name] ? `${f.name}-error` : undefined
                }
              >
                <option value="" disabled>
                  Select an option
                </option>
                {f.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                name={f.name}
                type={f.type || "text"}
                required={!f.optional}
                maxLength={300}
                aria-invalid={!!errors[f.name]}
                aria-describedby={
                  errors[f.name] ? `${f.name}-error` : undefined
                }
              />
            )}{" "}
            {errors[f.name] && (
              <small id={`${f.name}-error`} className={styles.error}>
                {errors[f.name]}
              </small>
            )}
          </label>
        ))}
      </div>
      <label>
        Additional requirements <small>(optional)</small>
        <textarea name="message" rows={3} maxLength={3000} />
      </label>
      <label className={styles.honeypot} aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label className={styles.consent}>
        <input
          type="checkbox"
          name="consent"
          required
          aria-invalid={!!errors.consent}
        />{" "}
        <span>
          I agree to be contacted about this enquiry and have read the{" "}
          <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
            privacy policy
          </a>
          .
        </span>
      </label>
      {errors.consent && <p className={styles.error}>{errors.consent}</p>}
      <button className={styles.cta} disabled={busy || success} type="submit">
        {busy
          ? "Sending your enquiry…"
          : success
            ? "Enquiry delivered"
            : config.cta}
      </button>
      <div ref={status} tabIndex={-1} role="status" aria-live="polite">
        {success ? (
          <p className={styles.success}>
            <Check /> Thank you. Your enquiry has been delivered to the ARCADELX
            team.
          </p>
        ) : error ? (
          <p className={styles.error}>{error}</p>
        ) : (
          <small>Your details are used to respond to your enquiry.</small>
        )}
      </div>
    </form>
  );
}
function subscribeConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("arcadelx-consent", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("arcadelx-consent", callback);
  };
}
function readConsent() {
  try {
    return localStorage.getItem("arcadelx-analytics-consent");
  } catch {
    return "denied";
  }
}
export function Consent({ source }: { source: string }) {
  const saved = useSyncExternalStore(
    subscribeConsent,
    readConsent,
    () => "unset",
  );
  const [editing, setEditing] = useState(false);
  const choice = editing ? null : saved;
  function choose(value: string) {
    try {
      localStorage.setItem("arcadelx-analytics-consent", value);
    } catch {}
    window.dispatchEvent(new Event("arcadelx-consent"));
    setEditing(false);
  }
  return (
    <>
      {choice === null ? (
        <aside className={styles.cookie} aria-label="Analytics preferences">
          <p>
            Allow optional analytics to help us understand how this page is
            used? Your enquiry works either way.
          </p>
          <button onClick={() => choose("denied")}>Essential only</button>
          <button onClick={() => choose("granted")}>Allow analytics</button>
        </aside>
      ) : (
        <button className={styles.preferences} onClick={() => setEditing(true)}>
          Privacy preferences
        </button>
      )}
      <div className={styles.mobileCta}>
        <CTA source={source}>
          {configs[source as keyof typeof configs].slug === "real-estate"
            ? "Request Project Proposal"
            : configs[source as keyof typeof configs].cta}
        </CTA>
      </div>
    </>
  );
}
export function DirectContact({ source }: { source: string }) {
  const phone = process.env.NEXT_PUBLIC_ARCADELX_PHONE;
  const whatsapp = process.env.NEXT_PUBLIC_ARCADELX_WHATSAPP;
  return (
    <div className={styles.direct}>
      <a href="mailto:info@arcadelx.games">info@arcadelx.games</a>
      {phone && (
        <a href={`tel:${phone}`} onClick={() => track("phone_click", source)}>
          <Phone size={18} /> Talk to our team
        </a>
      )}
      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("whatsapp_click", source)}
        >
          <MessageCircle size={18} /> Chat on WhatsApp
        </a>
      )}
    </div>
  );
}
