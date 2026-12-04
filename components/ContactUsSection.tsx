"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { z } from "zod";
import { EnvelopeSimple, MapPin, PaperPlaneRight, Phone } from "./Icon";

type FormState = { name: string; email: string; phone: string; inquiry: string; message: string; website: string };
const initial: FormState = { name: "", email: "", phone: "", inquiry: "General inquiry", message: "", website: "" };
const inputClass = "w-full rounded-xl border border-white/10 bg-[#070d1a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/10";
const formSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  phone: z.string().trim().max(24).refine((value) => !value || /^[+()\d.\s-]{7,24}$/.test(value), "Please enter a valid phone number."),
  inquiry: z.enum(["General inquiry", "Pricing and orders", "Host a kiosk", "Request a demo", "Technical support"]),
  message: z.string().trim().min(10, "Please add a little more detail (at least 10 characters).").max(5000),
  website: z.string().max(200),
});

export default function ContactUsSection() {
  const root = useRef<HTMLElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const submittingRef = useRef(false);
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (!reduce) gsap.from("[data-contact-item]", { y: 24, opacity: 0, duration: 0.65, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 82%", once: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!feedback || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(feedbackRef.current, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power3.out", overwrite: true });
  }, [feedback]);

  const set = (key: keyof FormState, value: string) => setForm((current) => ({ ...current, [key]: value }));
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    setFeedback("");
    const parsed = formSchema.safeParse(form);
    if (!parsed.success) {
      setFeedback(parsed.error.issues[0]?.message || "Please check your form details.");
      return;
    }
    submittingRef.current = true;
    setBusy(true);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() }, body: JSON.stringify(parsed.data) });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok) throw new Error(result.error || "We couldn't send your message. Please try again.");
      if (!result.ok) throw new Error("We couldn't confirm delivery. Please try again.");
      setSuccess(true);
      setFeedback("Thanks! Your message has been sent. Our team will be in touch.");
      setForm(initial);
    } catch (error) {
      setSuccess(false);
      setFeedback(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally { submittingRef.current = false; setBusy(false); }
  }

  return <section ref={root} aria-labelledby="footer-contact-title" className="relative isolate overflow-hidden border-y border-white/[0.06] bg-[#040917] py-16 text-white sm:py-20">
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_12%_45%,rgba(0,217,255,.10),transparent_34%),radial-gradient(ellipse_at_88%_55%,rgba(139,92,246,.09),transparent_32%),linear-gradient(180deg,#040917,#050816)]" />
    <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-12">
      <div data-contact-item className="flex flex-col justify-center">
        <p className="mb-4 text-[10px] font-bold uppercase tracking-[.24em] text-cyan-300">LET’S TALK ARCADE</p>
        <h2 id="footer-contact-title" className="max-w-lg font-sans text-4xl font-black uppercase leading-[.98] tracking-[-.045em] sm:text-5xl">Ready to <span className="bg-gradient-to-r from-cyan-300 to-violet-400 bg-clip-text text-transparent">level up?</span></h2>
        <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">Tell us what you have in mind. We’ll help bring the ArcadeLX experience to your space.</p>
        <div className="mt-8 grid gap-4 text-sm text-slate-300">
          <a className="group flex items-center gap-3 transition-colors hover:text-cyan-200" href="mailto:info@arcadelx.games"><span className="grid size-10 place-items-center rounded-xl border border-cyan-300/15 bg-cyan-300/[.05] text-cyan-300 transition group-hover:bg-cyan-300/10"><EnvelopeSimple size={18}/></span>info@arcadelx.games</a>
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-violet-300/15 bg-violet-300/[.05] text-violet-300"><MapPin size={18}/></span>Mumbai, Maharashtra, India</div>
          <a className="group flex items-center gap-3 transition-colors hover:text-cyan-200" href="tel:+912249701234"><span className="grid size-10 place-items-center rounded-xl border border-cyan-300/15 bg-cyan-300/[.05] text-cyan-300 transition group-hover:bg-cyan-300/10"><Phone size={18}/></span>Contact our team</a>
        </div>
      </div>
      <form data-contact-item onSubmit={submit} className="rounded-2xl border border-white/10 bg-white/[.035] p-5 shadow-[0_24px_80px_rgba(0,0,0,.25)] sm:p-7" noValidate>
        <div className="mb-6"><h3 className="text-xl font-bold">Send us a message</h3><p className="mt-1 text-sm text-slate-400">We’ll get back to you as soon as we can.</p></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-300">Full name<input required maxLength={100} autoComplete="name" value={form.name} onChange={e=>set("name",e.target.value)} className={`${inputClass} mt-2`} placeholder="Your name" /></label>
          <label className="text-xs font-semibold text-slate-300">Email<input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={e=>set("email",e.target.value)} className={`${inputClass} mt-2`} placeholder="you@example.com" /></label>
          <label className="text-xs font-semibold text-slate-300">Phone number <span className="font-normal text-slate-500">(optional)</span><input type="tel" maxLength={24} autoComplete="tel" value={form.phone} onChange={e=>set("phone",e.target.value)} className={`${inputClass} mt-2`} placeholder="+91" /></label>
          <label className="text-xs font-semibold text-slate-300">Inquiry type<select value={form.inquiry} onChange={e=>set("inquiry",e.target.value)} className={`${inputClass} mt-2`}><option>General inquiry</option><option>Pricing and orders</option><option>Host a kiosk</option><option>Request a demo</option><option>Technical support</option></select></label>
        </div>
        <label className="mt-4 block text-xs font-semibold text-slate-300">Message<textarea required minLength={10} maxLength={5000} rows={4} value={form.message} onChange={e=>set("message",e.target.value)} className={`${inputClass} mt-2 resize-y`} placeholder="How can we help?" /></label>
        <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e=>set("website",e.target.value)} /></label>
        <div ref={feedbackRef} role={feedback ? (success ? "status" : "alert") : undefined} aria-live="polite" className={`mt-4 min-h-5 text-sm ${success ? "text-emerald-300" : "text-rose-300"}`}>{feedback}</div>
        <button disabled={busy} aria-busy={busy} className="group mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-5 text-sm font-bold text-[#030711] shadow-[0_8px_30px_rgba(34,211,238,.14)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_36px_rgba(139,92,246,.22)] disabled:cursor-wait disabled:opacity-60">{busy ? <><span className="size-4 animate-spin rounded-full border-2 border-[#030711]/30 border-t-[#030711] motion-reduce:animate-none"/>Sending…</> : "Send message"}<PaperPlaneRight size={17} className="transition-transform group-hover:translate-x-1"/></button>
      </form>
    </div>
  </section>;
}
