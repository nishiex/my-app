"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  CircleHelp,
  Coins,
  Clapperboard,
  Coffee,
  Compass,
  Gamepad2,
  GraduationCap,
  Headphones,
  Handshake,
  MapPin,
  MonitorPlay,
  Network,
  Rocket,
  Settings2,
  ShieldCheck,
  Sparkles,
  Store,
  Ticket,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Globe as InteractiveGlobe } from "@/components/ui/globe";
import { Globe as TerritoryGlobe } from "@/components/ui/cobe-globe";
import { GLOBE_LOCATIONS, GLOBE_ROUTES } from "@/components/ui/globe-locations";
import styles from "./distributors.module.css";
import GameplayShowcase from "@/components/sections/GameplayShowcase";

const benefits: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: BarChart3,
    title: "Proven Business Opportunity",
    text: "Bring an engaging, market-ready gaming format to high-footfall destinations.",
  },
  {
    icon: Compass,
    title: "Territory Ownership",
    text: "Build a focused network of venues across your approved territory.",
  },
  {
    icon: TrendingUp,
    title: "Recurring, Scalable Revenue",
    text: "Grow participation and earn a share of gameplay revenue as your footprint expands.",
  },
  {
    icon: BadgeCheck,
    title: "Backed by a Trusted Gaming Brand",
    text: "Operate with ARCADELX products, technology, and a team invested in your growth.",
  },
];

const territory = [
  {
    icon: MapPin,
    title: "Identify Locations",
    text: "Find spaces with the right audience and footfall.",
  },
  {
    icon: Users,
    title: "Onboard Partners",
    text: "Create relationships with venue owners.",
  },
  {
    icon: Rocket,
    title: "Deploy Kiosks",
    text: "Bring the ARCADELX experience to life.",
  },
  {
    icon: TrendingUp,
    title: "Earn Revenue Share",
    text: "Grow with every active location.",
  },
];

const steps = [
  [BadgeCheck, "Get Started", "Apply and connect with our partnerships team."],
  [
    Compass,
    "Plan Your Territory",
    "Map promising venues and your rollout strategy.",
  ],
  [Users, "Onboard Locations", "Build partnerships with the right spaces."],
  [MonitorPlay, "Deploy Kiosks", "Install and launch the gaming experience."],
  [Gamepad2, "Drive Gameplay", "Keep players engaged and venues active."],
  [TrendingUp, "Earn & Scale", "Grow your network and revenue opportunity."],
] as const;

const venues: { icon: LucideIcon; name: string; image: string }[] = [
  {
    icon: Store,
    name: "Malls & Retail Spaces",
    image: "/distributors/venues/mall.png",
  },
  {
    icon: Coffee,
    name: "Cafés & Restaurants",
    image: "/distributors/venues/cafe.png",
  },
  {
    icon: Clapperboard,
    name: "Cinemas & Multiplexes",
    image: "/distributors/venues/cinema.png",
  },
  {
    icon: Gamepad2,
    name: "Arcades & Game Zones",
    image: "/distributors/venues/arcade.png",
  },
  {
    icon: Ticket,
    name: "Entertainment Parks",
    image: "/distributors/venues/park.png",
  },
  {
    icon: GraduationCap,
    name: "Colleges & Universities",
    image: "/distributors/venues/campus.png",
  },
  {
    icon: Users,
    name: "Clubs & Recreational Venues",
    image: "/distributors/venues/club.png",
  },
  {
    icon: Building2,
    name: "Resorts & Hospitality",
    image: "/distributors/venues/resort.png",
  },
];

const solution: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: MonitorPlay,
    title: "Market-Ready Gaming Solution",
    text: "An immersive entertainment format designed for public spaces.",
  },
  {
    icon: Gamepad2,
    title: "High-Performance Kiosk",
    text: "A distinctive, illuminated cabinet that invites people to play.",
  },
  {
    icon: Rocket,
    title: "Quick & Hassle-Free Deployment",
    text: "A clear path from venue approval to launch.",
  },
  {
    icon: TrendingUp,
    title: "Attractive Revenue Share",
    text: "A commercial model built around gameplay performance.",
  },
  {
    icon: Network,
    title: "Expansion Through Partners",
    text: "Scale across venues through local relationships.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted & Compliant Platform",
    text: "Operational standards and support from the ARCADELX team.",
  },
];

const support: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Compass,
    title: "Onboarding",
    text: "Guidance to understand the model and start with confidence.",
  },
  {
    icon: Wrench,
    title: "Installation",
    text: "Support through setup, deployment, and launch.",
  },
  {
    icon: Settings2,
    title: "Operations",
    text: "Practical help for day-to-day kiosk operations.",
  },
  {
    icon: Sparkles,
    title: "Marketing",
    text: "Brand materials and ideas to attract players.",
  },
  {
    icon: MonitorPlay,
    title: "Technology Maintenance",
    text: "Help keeping the experience running smoothly.",
  },
  {
    icon: Headphones,
    title: "Partner Support",
    text: "A dedicated channel for your questions and needs.",
  },
];

const revenueSteps: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: MonitorPlay,
    title: "Install Kiosks",
    text: "Build your starting footprint.",
  },
  {
    icon: Handshake,
    title: "Onboard Location Partners",
    text: "Create strong venue relationships.",
  },
  {
    icon: Coins,
    title: "Earn Revenue Share from Gameplay",
    text: "Grow with every active location.",
  },
];

const revenueBenefits = [
  "Recurring earning opportunity from active kiosk locations",
  "Scale by adding more installations across your territory",
  "Grow through location-partner expansion",
];

const faqs = [
  [
    "What does an ARCADELX distributor do?",
    "A distributor develops an approved territory by finding suitable locations, building venue partnerships, helping deploy kiosks, and supporting ongoing gameplay growth.",
  ],
  [
    "How are territories assigned?",
    "Territory availability and rights are discussed during the application process and confirmed in a written commercial agreement, subject to business approval.",
  ],
  [
    "How does the revenue share work?",
    "The share and payment terms are set out in the commercial agreement. Actual revenue depends on gameplay volume, location performance, and operating conditions.",
  ],
  [
    "Do I need prior gaming experience?",
    "Experience in partnerships, sales, retail, entertainment, or location operations can help. Our team reviews each application individually.",
  ],
  [
    "What support will I receive?",
    "ARCADELX can assist with onboarding, kiosk deployment, operations, marketing materials, technology maintenance, and partner questions, according to your agreement.",
  ],
  [
    "How do I get started?",
    "Complete the application below with your business and territory details. Our team will review it and contact you about the next steps.",
  ],
] as const;

function ButtonLink({
  href,
  children,
  secondary = false,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={`${styles.button} ${secondary ? styles.buttonSecondary : styles.buttonPrimary}`}
    >
      {children}
      <ArrowRight size={17} aria-hidden="true" />
    </a>
  );
}

function SectionHeading({
  eyebrow,
  title,
  children,
  center = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  center?: boolean;
}) {
  return (
    <div
      className={`${styles.sectionHeading} ${center ? styles.center : ""}`}
      data-reveal
    >
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2>{title}</h2>
      {children && <p className={styles.lead}>{children}</p>}
    </div>
  );
}

function IconCard({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
}) {
  return (
    <article className={styles.iconCard} data-reveal>
      <span className={styles.iconBox}>
        <Icon size={24} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

function Globe({ small = false }: { small?: boolean }) {
  return (
    <div className={`${styles.globeFrame} ${small ? styles.globeSmall : ""}`}>
      <InteractiveGlobe />
    </div>
  );
}

function ApplicationForm({ intent }: { intent: "application" | "demo" }) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const busyRef = useRef(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current) return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const phone = String(data.get("phone") || "").trim();
    if (!/^[+()\d.\s-]{7,24}$/.test(phone)) {
      setFeedback({ ok: false, message: "Please enter a valid phone number." });
      return;
    }
    const message = [
      intent === "demo"
        ? "Distributor product demo request"
        : "Distributor application",
      `Business: ${data.get("business")}`,
      `Territory / Region: ${data.get("territory")}`,
      `Business Type: ${data.get("businessType")}`,
      `How they heard about us: ${data.get("source")}`,
      `Additional Message: ${data.get("message") || "None"}`,
    ].join("\n");
    const token = crypto.randomUUID();
    busyRef.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": token,
        },
        body: JSON.stringify({
          name: String(data.get("name")),
          email: String(data.get("email")),
          phone,
          inquiry:
            intent === "demo" ? "Request a demo" : "Distributor application",
          message,
          website: String(data.get("website") || ""),
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Unable to send your request.");
      form.reset();
      setFeedback({
        ok: true,
        message:
          intent === "demo"
            ? "Thanks. Our team will contact you to arrange a product demo."
            : "Thanks for applying. Our distributor team will be in touch.",
      });
    } catch (error) {
      setFeedback({
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to send your request. Please try again.",
      });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className={styles.form}>
      <h3 className={styles.formTitle}>
        {intent === "demo"
          ? "Request a product demo"
          : "Apply as a distributor"}
      </h3>
      <p className={styles.formIntro}>
        {intent === "demo"
          ? "Share your details and we’ll arrange a walkthrough of the ARCADELX kiosk."
          : "Share your business and territory details to start the conversation."}
      </p>
      <div className={styles.formGrid}>
        <label>
          Full Name
          <input
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            placeholder="Your full name"
          />
        </label>
        <label>
          Business Name
          <input
            name="business"
            autoComplete="organization"
            required
            maxLength={120}
            placeholder="Company or business"
          />
        </label>
        <label>
          Email Address
          <input
            name="email"
            autoComplete="email"
            type="email"
            required
            maxLength={254}
            placeholder="you@company.com"
          />
        </label>
        <label>
          Phone Number
          <input
            name="phone"
            autoComplete="tel"
            type="tel"
            required
            maxLength={24}
            placeholder="+91 98765 43210"
          />
        </label>
        <label>
          Territory / Region
          <input
            name="territory"
            required
            maxLength={120}
            placeholder="City, state, or region"
          />
        </label>
        <label>
          Business Type
          <select name="businessType" required defaultValue="">
            <option value="" disabled>
              Select business type
            </option>
            <option>Individual entrepreneur</option>
            <option>Retail or entertainment operator</option>
            <option>Existing distributor</option>
            <option>Other business</option>
          </select>
        </label>
        <label>
          How Did You Hear About Us?
          <select name="source" required defaultValue="">
            <option value="" disabled>
              Select an option
            </option>
            <option>Search engine</option>
            <option>Social media</option>
            <option>Referral</option>
            <option>At an ARCADELX location</option>
            <option>Other</option>
          </select>
        </label>
        <label className={styles.full}>
          Additional Message
          <textarea
            name="message"
            maxLength={4000}
            rows={4}
            placeholder="Tell us about your territory and plans"
          />
        </label>
      </div>
      <input
        name="website"
        className={styles.honeypot}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <button
        className={`${styles.button} ${styles.buttonPrimary} ${styles.submit}`}
        type="submit"
        disabled={busy}
      >
        {busy
          ? "Sending request…"
          : intent === "demo"
            ? "Request Product Demo"
            : "Apply as Distributor"}
        <ArrowRight size={18} aria-hidden="true" />
      </button>
      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className={feedback.ok ? styles.success : styles.error}
        >
          {feedback.message}
        </p>
      )}
      <p className={styles.formNote}>
        By submitting, you agree to be contacted about{" "}
        {intent === "demo"
          ? "an ARCADELX product demo"
          : "the ARCADELX distributor opportunity"}
        .
      </p>
    </form>
  );
}

export default function DistributorPage() {
  const root = useRef<HTMLDivElement>(null);
  const [formIntent, setFormIntent] = useState<"application" | "demo">(
    "application",
  );
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce || !root.current) return;
    const context = gsap.context(() => {
      gsap.from("[data-hero]", {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.13,
        ease: "power3.out",
      });
      gsap.utils
        .toArray<HTMLElement>("[data-reveal]")
        .forEach((element) =>
          gsap.from(element, {
            y: 30,
            opacity: 0,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: { trigger: element, start: "top 90%", once: true },
          }),
        );
      gsap.fromTo(
        "[data-process-line]",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.3,
          ease: "power2.out",
          scrollTrigger: {
            trigger: "[data-process-line]",
            start: "top 85%",
            once: true,
          },
        },
      );
      const revenueTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: "[data-revenue-section]",
          start: "top 78%",
          once: true,
        },
      });
      revenueTimeline
        .from("[data-revenue-heading]", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
        })
        .from(
          "[data-revenue-card]",
          {
            y: 28,
            opacity: 0,
            duration: 0.55,
            stagger: 0.12,
            ease: "power2.out",
          },
          "-=0.25",
        )
        .from(
          "[data-revenue-arrow]",
          {
            x: -10,
            opacity: 0,
            duration: 0.4,
            stagger: 0.16,
            ease: "power2.out",
          },
          "-=0.25",
        )
        .from(
          "[data-revenue-earning]",
          { scale: 0.97, opacity: 0, duration: 0.75, ease: "power2.out" },
          "-=0.15",
        )
        .from(
          "[data-growth-bar]",
          {
            scaleY: 0,
            transformOrigin: "center bottom",
            duration: 0.65,
            stagger: 0.08,
            ease: "power2.out",
          },
          "-=0.35",
        )
        .from(
          "[data-revenue-benefit]",
          {
            x: -14,
            opacity: 0,
            duration: 0.42,
            stagger: 0.12,
            ease: "power2.out",
          },
          "-=0.4",
        );
    }, root);
    return () => context.revert();
  }, []);
  return (
    <div ref={root} className={`distributors-page ${styles.page}`} id="top">
      <main>
        <section className={styles.hero}>
          <div className={styles.heroAtmosphere} />
          <div className={styles.container}>
            <div className={styles.heroGrid}>
              <div className={styles.heroCopy}>
                <p data-hero className={styles.eyebrow}>
                  <span className={styles.pulse} /> DISTRIBUTOR OPPORTUNITY
                </p>
                <h1 data-hero>
                  Own Your Territory.
                  <br />
                  <span>Build Your Gaming Business.</span>
                </h1>
                <p data-hero className={styles.heroDescription}>
                  Bring the next generation of interactive entertainment to the
                  places people love. Partner with ARCADELX to grow a network of
                  gaming destinations in your territory.
                </p>
                <div data-hero className={styles.actions}>
                  <ButtonLink
                    href="#apply"
                    onClick={() => setFormIntent("application")}
                  >
                    Apply as Distributor
                  </ButtonLink>
                  <ButtonLink
                    href="#apply"
                    onClick={() => setFormIntent("demo")}
                    secondary
                  >
                    Request Product Demo
                  </ButtonLink>
                </div>
                <p data-hero className={styles.heroFootnote}>
                  <Check size={16} /> Built for ambitious local partners
                </p>
              </div>
              <div className={styles.heroVisual} data-hero>
                <div className={styles.heroHalo} />
                <Image
                  src="/gallery/firstimage.png"
                  alt="ARCADELX illuminated gaming kiosk"
                  fill
                  priority
                  sizes="(max-width: 900px) 90vw, 48vw"
                  className={styles.kioskImage}
                />
                <div className={styles.floatCard}>
                  <span className={styles.iconBox}>
                    <TrendingUp size={20} />
                  </span>
                  <div>
                    <strong>Play. Earn. Expand.</strong>
                    <small>One opportunity. More destinations.</small>
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.trustStrip}>
              {[
                [ShieldCheck, "Territory Rights"],
                [TrendingUp, "Scalable Revenue Share"],
                [Headphones, "End-to-End Support"],
                [Gamepad2, "Proven Gaming Experience"],
              ].map(([Icon, label]) => {
                const Symbol = Icon as LucideIcon;
                return (
                  <div key={label as string}>
                    <Symbol size={20} />
                    <span>{label as string}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <GameplayShowcase />

        <section id="why-distribute" className={styles.section}>
          <div className={styles.container}>
            <SectionHeading
              eyebrow="THE OPPORTUNITY"
              title={
                <>
                  Why become an <em>ARCADELX distributor?</em>
                </>
              }
              center
            >
              Build something of your own with a gaming experience designed to
              stand out.
            </SectionHeading>
            <div className={styles.fourGrid}>
              {benefits.map((item) => (
                <IconCard key={item.title} {...item} />
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.territorySection}`}>
          <div className={`${styles.container} ${styles.split}`}>
            <div className={styles.globeStage} data-reveal>
              <div className={styles.globeFrame}>
                <TerritoryGlobe markers={GLOBE_LOCATIONS} arcs={GLOBE_ROUTES} />
              </div>
              <span className={`${styles.mapLabel} ${styles.mapLabelOne}`}>
                YOUR TERRITORY <MapPin size={14} />
              </span>
              <span className={`${styles.mapLabel} ${styles.mapLabelTwo}`}>
                NEW DESTINATIONS <MapPin size={14} />
              </span>
            </div>
            <div>
              <SectionHeading
                eyebrow="LOCAL REACH. REAL MOMENTUM."
                title={
                  <>
                    Your territory.
                    <br />
                    <em>Your business.</em>
                  </>
                }
              >
                Turn opportunity into a growing network of places where people
                come to play.
              </SectionHeading>
              <div className={styles.territoryGrid}>
                {territory.map((item) => (
                  <IconCard key={item.title} {...item} />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <SectionHeading
              eyebrow="THE PLAYBOOK"
              title={
                <>
                  How the distribution <em>model works</em>
                </>
              }
              center
            >
              From your first conversation to a growing network of active gaming
              locations.
            </SectionHeading>
            <div className={styles.process}>
              <div className={styles.processLine} data-process-line />
              {steps.map(([Icon, title, description], index) => (
                <div className={styles.step} data-reveal key={title}>
                  <span className={styles.stepNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Icon
                    size={28}
                    strokeWidth={1.7}
                    className={styles.stepIcon}
                    aria-hidden="true"
                  />
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="use-cases"
          className={`${styles.section} ${styles.venueSection}`}
        >
          <div className={styles.container}>
            <SectionHeading
              eyebrow="POSSIBILITIES EVERYWHERE"
              title={
                <>
                  Where can you <em>expand?</em>
                </>
              }
            >
              Bring interactive gaming to destinations where people already
              gather.
            </SectionHeading>
            <div className={styles.venueGrid}>
              {venues.map(({ icon: Icon, name, image }) => (
                <article className={styles.venue} data-reveal key={name}>
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(max-width: 650px) 100vw, (max-width: 1000px) 50vw, 25vw"
                    className={styles.venueImage}
                  />
                  <div className={styles.venueShade} />
                  <span className={styles.venueIcon}>
                    <Icon size={21} />
                  </span>
                  <h3>{name}</h3>
                  <ArrowRight size={18} className={styles.venueArrow} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="kiosk-solution" className={styles.section}>
          <div className={styles.container}>
            <SectionHeading
              eyebrow="THE ARCADELX ADVANTAGE"
              title={
                <>
                  A solution built to <em>stand out.</em>
                </>
              }
              center
            >
              Everything starts with an experience people notice and want to
              play.
            </SectionHeading>
            <div className={styles.solutionLayout}>
              <div className={styles.solutionCards}>
                {solution.slice(0, 3).map((item) => (
                  <IconCard key={item.title} {...item} />
                ))}
              </div>
              <div className={styles.solutionKiosk} data-reveal>
                <div className={styles.solutionGlow} />
                <Image
                  src="/gallery/Machine_01.png"
                  alt="ARCADELX kiosk product"
                  fill
                  sizes="(max-width: 900px) 70vw, 30vw"
                />
              </div>
              <div className={styles.solutionCards}>
                {solution.slice(3).map((item) => (
                  <IconCard key={item.title} {...item} />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="support"
          className={`${styles.section} ${styles.supportSection}`}
        >
          <div className={styles.container}>
            <SectionHeading
              eyebrow="PARTNER SUPPORT"
              title={
                <>
                  We grow <em>with you.</em>
                </>
              }
              center
            >
              From onboarding to day-to-day operations, the ARCADELX team is
              alongside you.
            </SectionHeading>
            <div className={styles.threeGrid}>
              {support.map((item) => (
                <IconCard key={item.title} {...item} />
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.revenueSection}`}>
          <div className={styles.container}>
            <div className={styles.revenuePanel} data-revenue-section>
              <span className={styles.revenueGlowLeft} aria-hidden="true" />
              <span className={styles.revenueGlowRight} aria-hidden="true" />
              <div className={styles.revenueCopy} data-revenue-heading>
                <p className={styles.eyebrow}>REVENUE SHARE MODEL</p>
                <h2>
                  Turn gameplay into <em>growth.</em>
                </h2>
                <p>
                  Build a footprint of active kiosks, work with local partners,
                  and participate in revenue generated by gameplay under your
                  agreed commercial terms.
                </p>
              </div>
              <div
                className={styles.revenueFlow}
                aria-label="Revenue share flow"
              >
                {revenueSteps.map(({ icon: Icon, title, text }, index) => (
                  <Fragment key={title}>
                    <article className={styles.revenueStep} data-revenue-card>
                      <div className={styles.revenueStepTop}>
                        <span
                          className={styles.revenueStepNumber}
                        >{`0${index + 1}`}</span>
                        <span className={styles.revenueStepIcon}>
                          <Icon
                            size={25}
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </article>
                    {index < revenueSteps.length - 1 && (
                      <span
                        className={styles.flowArrow}
                        data-revenue-arrow
                        aria-hidden="true"
                      >
                        <ArrowRight size={25} strokeWidth={1.4} />
                      </span>
                    )}
                  </Fragment>
                ))}
              </div>
              <div className={styles.revenueLower}>
                <div className={styles.revenueBenefits}>
                  {revenueBenefits.map((text) => (
                    <div
                      className={styles.revenueBenefit}
                      data-revenue-benefit
                      key={text}
                    >
                      <Check size={17} strokeWidth={2.4} aria-hidden="true" />
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
                <div className={styles.earning} data-revenue-earning>
                  <span className={styles.earningLabel}>
                    ILLUSTRATIVE YEARLY EARNING CAPACITY
                  </span>
                  <strong>
                    <span>₹5 Crore</span>
                    <sup>*</sup>
                  </strong>
                  <span className={styles.earningUnit}>Yearly</span>
                  <p>
                    Based on 100 ARCADELX Gaming Kiosk installations, subject to
                    business approval.
                  </p>
                  <p className={styles.earningNote}>
                    Increase your earnings with more installations at location
                    partners.
                  </p>
                  <div className={styles.earningVisual} aria-hidden="true">
                    <div className={styles.earningGrid} />
                    <div className={styles.earningBars}>
                      {Array.from({ length: 7 }, (_, index) => (
                        <i data-growth-bar key={index} />
                      ))}
                    </div>
                    <TrendingUp
                      className={styles.earningTrend}
                      size={68}
                      strokeWidth={1.1}
                    />
                  </div>
                </div>
              </div>
              <p className={styles.disclaimer}>
                *Illustration only; this is not a guarantee or projection of
                earnings. Actual earnings depend on commercial agreements,
                gameplay volume, location performance, operating conditions, and
                approvals.
              </p>
            </div>
          </div>
        </section>

        <section id="faq" className={`${styles.section} ${styles.faqSection}`}>
          <div className={`${styles.container} ${styles.faqLayout}`}>
            <div>
              <SectionHeading
                eyebrow="GOOD TO KNOW"
                title={
                  <>
                    Frequently asked <em>questions.</em>
                  </>
                }
              >
                Have another question? Share it in your application and our team
                can help.
              </SectionHeading>
              <CircleHelp
                className={styles.faqDecor}
                size={180}
                strokeWidth={0.4}
                aria-hidden="true"
              />
            </div>
            <div className={styles.faqList}>
              {faqs.map(([question, answer]) => (
                <details key={question} data-reveal>
                  <summary>
                    {question}
                    <ChevronDown size={20} />
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="apply" className={styles.section}>
          <div className={`${styles.container} ${styles.applyLayout}`}>
            <div>
              <SectionHeading
                eyebrow="START YOUR JOURNEY"
                title={
                  <>
                    Build the next gaming destination <em>with us.</em>
                  </>
                }
              >
                Tell us about your business and the territory you want to
                develop. We’ll follow up to discuss the opportunity.
              </SectionHeading>
              <div className={styles.applyKiosk}>
                <Image
                  src="/gallery/Machine_01.png"
                  alt=""
                  fill
                  sizes="(max-width: 900px) 55vw, 25vw"
                />
              </div>
            </div>
            <ApplicationForm key={formIntent} intent={formIntent} />
          </div>
        </section>

        <section className={styles.finalCta}>
          <div className={styles.container}>
            <div className={styles.finalInner}>
              <Globe small />
              <div className={styles.finalContent}>
                <p className={styles.eyebrow}>THE FUTURE IS IN PLAY</p>
                <h2>
                  Your Territory Could Be the Next{" "}
                  <em>ARCADELX Gaming Destination.</em>
                </h2>
                <ButtonLink
                  href="#apply"
                  onClick={() => setFormIntent("application")}
                >
                  Apply as Distributor
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
