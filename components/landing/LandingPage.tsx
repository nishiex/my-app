import Image from "next/image";
import {
  Users,
  Trophy,
  Sparkles,
  Headphones,
  Gamepad2,
  Zap,
  Check,
  MoveUpRight,
  Layers,
  Target,
  CalendarDays,
  ShieldCheck,
  Palette,
  Ruler,
  ArrowUpRight,
  Building2,
  CalendarClock,
  CircleCheck,
  Play,
} from "lucide-react";
import {
  configs,
  solutions,
  operations,
  type Item,
  type Slug,
  type LandingConfig,
} from "@/lib/landing/content";
import {
  CTA,
  VideoShowcase,
  LeadForm,
  Consent,
  DirectContact,
} from "./Interactions";
import styles from "./landing.module.css";
const icons = [
  Users,
  Trophy,
  Sparkles,
  Headphones,
  Gamepad2,
  Zap,
  Target,
  Layers,
];
function Heading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) {
  return (
    <div className={styles.heading}>
      <span className={styles.eyebrow}>{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}
function Cards({ items }: { items: Item[] }) {
  return (
    <div className={styles.cards}>
      {items.map((item, i) => {
        const Icon = icons[i % icons.length];
        return (
          <article key={item.title} className={styles.card}>
            <Icon aria-hidden="true" />
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        );
      })}
    </div>
  );
}
function Process({ slug }: { slug: Slug }) {
  return (
    <section id="how-it-works" className={styles.section}>
      <Heading
        eyebrow="Simple from the start"
        title={
          slug === "real-estate"
            ? "From concept to installation"
            : "A clear path from idea to play."
        }
        text="One team. A considered process. Support at every step."
      />
      <ol className={styles.process}>
        {configs[slug].steps.map((step, i) => {
          const Icon = icons[i];
          return (
            <li key={step.title}>
              <span>
                <Icon />
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
function VenueGrid({ slug }: { slug: Slug }) {
  const c = configs[slug];
  return (
    <section className={styles.section} id="venues">
      <Heading
        eyebrow="Made for your world"
        title={
          slug === "events"
            ? "Every occasion. A new way to engage."
            : slug === "corporates"
              ? "Perfect for modern workplaces."
              : slug === "real-estate"
                ? "Designed for every space."
                : "Great locations. Greater possibilities."
        }
      />
      <div className={styles.venues}>
        {c.venues.map((v, i) => (
          <article key={v}>
            <Image
              src={`/distributors/venues/${c.venueImages[i]}.png`}
              alt={`Illustrative setting for ${v.toLowerCase()}`}
              fill
              sizes="(max-width:600px) 100vw, (max-width:1000px) 50vw, 25vw"
            />
            <div>
              <h3>{v}</h3>
              <MoveUpRight size={20} />
            </div>
          </article>
        ))}
      </div>
      <p className={styles.caption}>
        Illustrative venue imagery. Final installations are designed around your
        space.
      </p>
    </section>
  );
}
function Portfolio({ slug }: { slug: Slug }) {
  const event = slug === "events";
  const list = event
    ? [
        solutions[0],
        {
          title: "Interactive shooting",
          text: "Immersive target challenges for friendly competition.",
        },
        {
          title: "Interactive archery",
          text: "Skill-based play with digital targets and scoring.",
        },
        {
          title: "Interactive football",
          text: "Bring the energy of the pitch to your event.",
        },
        {
          title: "Interactive cricket",
          text: "Batting challenges for an engaged audience.",
        },
        solutions[5],
      ]
    : solutions;
  return (
    <section className={styles.section} id="solutions">
      <Heading
        eyebrow={event ? "Interactive games on rent" : "The gaming portfolio"}
        title={
          event
            ? "Find your crowd’s next favourite."
            : "One partner. Endless gaming possibilities."
        }
        text="A curated mix of movement, skill and immersive technology."
      />
      <div className={styles.portfolio}>
        {list.map((s, i) => {
          const Icon = [Gamepad2, Target, Trophy, Zap, Target, Layers][i];
          return (
            <article key={s.title}>
              <div className={styles.solutionArt}>
                {s.image ? (
                  <Image
                    src={s.image}
                    alt="ARCADELX motion gaming kiosk"
                    width={300}
                    height={420}
                    sizes="(max-width:700px) 80vw, 25vw"
                  />
                ) : (
                  <>
                    <Icon strokeWidth={1} />
                    <span>Visual preview coming soon</span>
                  </>
                )}
              </div>
              <div className={styles.solutionCopy}>
                <Icon size={22} />
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
function Packages({ slug }: { slug: Slug }) {
  if (slug === "corporates")
    return (
      <section id="packages" className={styles.section}>
        <Heading
          eyebrow="Flexible corporate subscriptions"
          title="Keep the experience fresh."
          text="One-time product purchase + recurring game content subscription."
        />
        <div className={styles.plans}>
          {["Quarterly", "Half-yearly", "Yearly"].map((plan, i) => (
            <article
              key={plan}
              className={i === 1 ? styles.featuredPlan : styles.plan}
            >
              <span className={styles.eyebrow}>
                {
                  [
                    "Start your program",
                    "Build a lasting habit",
                    "Plan for the year",
                  ][i]
                }
              </span>
              <CalendarDays />
              <h3>
                {plan}
                <br />
                subscription
              </h3>
              <p>
                {
                  [
                    "A flexible starting point for your employee engagement program.",
                    "Create continuity for teams over a six-month engagement program.",
                    "Plan ongoing engagement across your workplace calendar.",
                  ][i]
                }
              </p>
              <ul>
                {[
                  "Rotational game library updates",
                  "Ongoing content refresh",
                  "Technical support",
                  "A plan tailored to your workplace",
                ].map((t) => (
                  <li key={t}>
                    <Check />
                    {t}
                  </li>
                ))}
              </ul>
              <CTA source={slug} secondary>
                Discuss this plan
              </CTA>
            </article>
          ))}
        </div>
        <p className={styles.note}>
          Product cost, content schedule and subscription terms are provided in
          your tailored proposal.
        </p>
        <Cards
          items={[
            {
              title: "A reason to return",
              text: "Fresh games give employees new experiences to explore.",
            },
            {
              title: "Recurring engagement",
              text: "Make play part of your workplace activity calendar.",
            },
            {
              title: "Flexible planning",
              text: "Align your subscription with quarterly, half-yearly or annual programs.",
            },
            {
              title: "Across your locations",
              text: "Discuss a coordinated gaming experience for multiple offices.",
            },
          ]}
        />
      </section>
    );
  if (slug === "events")
    return (
      <section id="packages" className={styles.section}>
        <Heading
          eyebrow="Your event. Your format."
          title="Flexible rental solutions."
          text="From one big day to a fully branded activation."
        />
        <Cards
          items={[
            {
              title: "One-day event rental",
              text: "A focused gaming experience for celebrations and single-day events.",
            },
            {
              title: "Multi-day event rental",
              text: "Keep the energy going across exhibitions, festivals and trade shows.",
            },
            {
              title: "Brand activation package",
              text: "Connect your campaign to a participatory gaming experience.",
            },
            {
              title: "Custom interactive experience",
              text: "Bespoke content and installations built around your creative brief.",
            },
          ]}
        />
        <div className={styles.center}>
          <CTA source={slug}>Plan my event experience</CTA>
        </div>
      </section>
    );
  if (slug === "location-partners")
    return (
      <section id="packages" className={styles.section}>
        <div className={styles.revenue}>
          <span className={styles.eyebrow}>Revenue-sharing opportunity</span>
          <h2>
            A small footprint.
            <br />
            <span>A new revenue stream.</span>
          </h2>
          <p>
            Host ARCADELX gaming kiosks at your location and share in the gaming
            revenue through a clear, agreed commercial model.
          </p>
          <div className={styles.revenuePoints}>
            {[
              "Revenue share tailored to your venue",
              "Managed gaming operations",
              "Support from installation onwards",
            ].map((t) => (
              <span key={t}>
                <Check />
                {t}
              </span>
            ))}
          </div>
          {process.env.ARCADELX_EARNINGS_APPROVED === "true" &&
          process.env.ARCADELX_EARNINGS_CLAIM ? (
            <h3>{process.env.ARCADELX_EARNINGS_CLAIM}</h3>
          ) : (
            <h3>Let’s explore your location’s potential.</h3>
          )}
          <p className={styles.note}>
            Earnings are not guaranteed. Actual revenue depends on location
            footfall, gameplay volume, number of active kiosks and agreed
            commercial terms. A site-specific assessment is required.
          </p>
          <CTA source={slug}>Discuss a partnership</CTA>
        </div>
      </section>
    );
  return null;
}
function Proposition({ slug }: { slug: Slug }) {
  const c = configs[slug];
  return (
    <section className={`${styles.section} ${styles.proposition}`}>
      <div>
        <span className={styles.eyebrow}>
          {slug === "real-estate"
            ? "Designed around your vision"
            : "More than a gaming installation"}
        </span>
        <h2>{c.proposition}</h2>
        <p>{c.propositionText}</p>
        <CTA source={slug}>
          {slug === "real-estate" ? "Discuss your project" : c.cta}
        </CTA>
      </div>
      <div className={styles.productStage}>
        <div className={styles.orbit} />
        <Image
          src="/gallery/firstimage.png"
          alt="ARCADELX kiosk product render"
          width={360}
          height={600}
          sizes="(max-width:700px) 75vw, 30vw"
        />
        <span className={styles.productTag}>
          <Gamepad2 /> Motion-powered experiences
        </span>
      </div>
    </section>
  );
}
function EstateExtras() {
  return (
    <>
      <section className={styles.section}>
        <Heading
          eyebrow="Complete gaming zone design"
          title="Every detail, working together."
        />
        <div
          className={styles.blueprint}
          aria-label="Illustrative gaming zone plan"
        >
          <div>
            <Gamepad2 />
            <span>Motion gaming</span>
          </div>
          <div>
            <Target />
            <span>Sports simulators</span>
          </div>
          <div>
            <Users />
            <span>Social lounge</span>
          </div>
          <div>
            <Layers />
            <span>Interactive wall</span>
          </div>
          <p>
            Concept zoning diagram · your layout is designed to fit your project
          </p>
        </div>
        <div className={styles.strip}>
          {[
            { Icon: Ruler, label: "Space planning & zoning" },
            { Icon: Gamepad2, label: "Curated game selection" },
            { Icon: Layers, label: "Interior & theme integration" },
            { Icon: Palette, label: "Branding & project identity" },
          ].map(({ Icon, label }) => (
            <div key={label}>
              <Icon />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className={styles.section}>
        <Heading
          eyebrow="Custom technology"
          title="Your vision. Brought to life."
          text="More than games — immersive, branded experiences for your project."
        />
        <Cards
          items={[
            {
              title: "Bespoke interactive games",
              text: "Themed and branded games designed for your development or campaign.",
            },
            {
              title: "Interactive walls & installations",
              text: "Large-format touch and motion experiences that transform a space.",
            },
            {
              title: "Branded buyer experiences",
              text: "Custom interactive storytelling to showcase your project.",
            },
          ]}
        />
      </section>
    </>
  );
}

function StandardHero({ c, slug }: { c: LandingConfig; slug: Slug }) {
  return (
    <section className={styles.hero} aria-label={`${c.audience} hero`}>
      <div className={styles.heroBackdrop}>
        <Image src={c.hero} alt="" fill priority sizes="100vw" />
      </div>
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>
            <span className={styles.spark}>✦</span> {c.audience}
          </span>
          <h1>
            {c.title}
            <br />
            <span>{c.highlight}</span>
          </h1>
          <p>{c.description}</p>
          <div className={styles.heroActions}>
            <CTA source={slug}>{c.cta}</CTA>
            <CTA source={slug} href={`#${c.secondaryTarget}`} secondary>
              {c.secondary}
            </CTA>
          </div>
          <div className={styles.heroProof}>
            <ShieldCheck size={18} />
            <span>By Nilee Games &amp; Future Technologies Pvt. Ltd.</span>
          </div>
        </div>
        <div className={styles.heroProduct}>
          <div className={styles.halo} />
          <Image
            src="/gallery/firstimage.png"
            alt="ARCADELX motion gaming kiosk"
            width={500}
            height={820}
            priority
            sizes="(max-width:700px) 65vw, 35vw"
          />
          <div className={styles.floatingTag}>
            <Gamepad2 />
            <span>
              Step in.
              <br />
              <strong>Play beyond ordinary.</strong>
            </span>
          </div>
          <small>Illustrative venue · actual product render</small>
        </div>
      </div>
    </section>
  );
}

function EventsHero({ c, slug }: { c: LandingConfig; slug: Slug }) {
  return (
    <section className={`${styles.hero} ${styles.heroEvents}`} aria-label="ARCADELX event solutions">
      <div className={styles.eventsBackdrop} aria-hidden="true">
        <Image src={c.hero} alt="" fill priority sizes="100vw" />
        <div className={styles.eventsNoise} />
        <div className={`${styles.eventsLight} ${styles.eventsLightOne}`} />
        <div className={`${styles.eventsLight} ${styles.eventsLightTwo}`} />
      </div>
      <div className={styles.eventsTopline}>
        <span>ARCADELX / LIVE ACTIVATIONS</span>
        <span className={styles.eventsToplinePulse}><i /> Booking now · 2026</span>
      </div>
      <div className={styles.eventsInner}>
        <div className={styles.eventsCopy}>
          <span className={styles.eventsEyebrow}>
            <span className={styles.eventsEyebrowDot} /> {c.audience}
            <b>01</b>
          </span>
          <h1>
            {c.title}
            <span>{c.highlight}</span>
          </h1>
          <p>{c.description}</p>
          <div className={styles.heroActions}>
            <CTA source={slug}>{c.cta}</CTA>
            <CTA source={slug} href={`#${c.secondaryTarget}`} secondary>
              {c.secondary}
            </CTA>
          </div>
          <div className={styles.eventsProof}>
            <span><ShieldCheck size={16} /> Managed setup &amp; support</span>
            <span><Users size={16} /> Built for crowds</span>
          </div>
        </div>
        <div className={styles.eventsOrbit} aria-hidden="true">
          <div className={styles.eventsOrbitRing} />
          <div className={styles.eventsOrbitRingInner} />
          <div className={styles.eventsKiosk}>
            <Image src="/gallery/firstimage.png" alt="" width={460} height={760} priority sizes="(max-width: 760px) 62vw, 28vw" />
          </div>
          <div className={`${styles.eventsOrbitCard} ${styles.eventsOrbitCardTop}`}>
            <Zap size={17} />
            <span><strong>High participation</strong><small>Make the crowd move</small></span>
          </div>
          <div className={`${styles.eventsOrbitCard} ${styles.eventsOrbitCardBottom}`}>
            <Trophy size={17} />
            <span><strong>Friendly competition</strong><small>Moments worth sharing</small></span>
          </div>
          <div className={styles.eventsOrbitPlay}><Play size={15} fill="currentColor" /></div>
        </div>
      </div>
      <div className={styles.eventsTicker} aria-hidden="true">
        <span>PLAY TOGETHER</span><i /> <span>MOVE THE ROOM</span><i /> <span>MAKE IT MEMORABLE</span><i /> <span>PLAY TOGETHER</span>
      </div>
    </section>
  );
}

function CorporateHero({ c, slug }: { c: LandingConfig; slug: Slug }) {
  return (
    <section className={`${styles.hero} ${styles.heroCorporate}`} aria-label="ARCADELX corporate workplace solutions">
      <div className={styles.corporateGrid} aria-hidden="true" />
      <div className={styles.corporateInner}>
        <div className={styles.corporateHeader}>
          <span className={styles.corporateEyebrow}><Building2 size={15} /> {c.audience}<b>WORKPLACE / 01</b></span>
          <h1>
            <span>{c.title}</span>
            <em>{c.highlight}</em>
          </h1>
          <p>{c.description}</p>
          <div className={styles.heroActions}>
            <CTA source={slug}>{c.cta}</CTA>
            <CTA source={slug} href={`#${c.secondaryTarget}`} secondary>
              {c.secondary}
            </CTA>
          </div>
        </div>
        <div className={styles.corporateStage}>
          <Image src={c.hero} alt="" fill priority sizes="(max-width:760px) 100vw, 1120px" />
          <div className={styles.corporateStageShade} />
          <div className={styles.corporateStageLabel}><span>ARCADELX / OFFICE EDITION</span><span>01—06</span></div>
          <div className={styles.corporateKiosk}>
            <Image src="/gallery/firstimage.png" alt="ARCADELX workplace gaming kiosk" width={300} height={500} priority sizes="(max-width:760px) 42vw, 220px" />
          </div>
          <div className={styles.corporateSignal}>
            <CircleCheck size={17} />
            <span><strong>Designed for real teams</strong><small>Active breaks · shared wins · managed support</small></span>
          </div>
          <div className={styles.corporateStagePlay}><Play size={14} fill="currentColor" /><span>See the experience</span></div>
        </div>
        <div className={styles.corporateMetrics}>
          <div><CalendarClock size={18} /><span><strong>Fresh every quarter</strong><small>Rotational game content</small></span></div>
          <div><Users size={18} /><span><strong>Built for teams</strong><small>Low-friction, shared play</small></span></div>
          <div><Headphones size={18} /><span><strong>Always supported</strong><small>Managed technical care</small></span></div>
        </div>
      </div>
    </section>
  );
}

function RealEstateHero({ c, slug }: { c: LandingConfig; slug: Slug }) {
  return (
    <section className={`${styles.hero} ${styles.heroEstate}`} aria-label="ARCADELX real estate solutions">
      <div className={styles.estateHeroRule} />
      <div className={styles.estateHeroLayout}>
        <div className={styles.estateHeroCopy}>
          <div className={styles.estateHeroKicker}><span>ARCADELX / REAL ESTATE</span><b>01 — 04</b></div>
          <span className={styles.estateHeroEyebrow}>{c.audience}</span>
          <h1>
            {c.title}
            <span>{c.highlight}</span>
          </h1>
          <p>{c.description}</p>
          <div className={styles.heroActions}>
            <CTA source={slug}>{c.cta}</CTA>
            <CTA source={slug} href={`#${c.secondaryTarget}`} secondary>
              {c.secondary}
            </CTA>
          </div>
          <div className={styles.estateHeroNote}><ShieldCheck size={16} /><span>From concept planning to installation, one considered partner.</span></div>
        </div>
        <figure className={styles.estateHeroMedia}>
          <Image src={c.hero} alt="Premium ARCADELX gaming destination in a residential development" fill priority sizes="(max-width:760px) 100vw, 52vw" />
          <div className={styles.estateHeroMediaShade} />
          <div className={styles.estateHeroMediaIndex}>A / 01</div>
          <figcaption>Illustrative amenity environment</figcaption>
          <div className={styles.estateHeroInset}>
            <Ruler size={18} />
            <span><strong>Designed around your space</strong><small>Luxury clubhouse · sales gallery · family lounge</small></span>
          </div>
        </figure>
      </div>
      <div className={styles.estateHeroFooter}><span>SPATIAL EXPERIENCE / 2026</span><span>Premium gaming destinations for modern developments <ArrowUpRight size={15} /></span></div>
    </section>
  );
}
export default function LandingPage({ slug }: { slug: Slug }) {
  const c = configs[slug];
  const estate = slug === "real-estate";
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.arcadelx.com"
  ).replace(/\/$/, "");
  return (
    <div className={`${styles.page} ${estate ? styles.estate : ""}`}>
      <a className={styles.skip} href="#landing-content">
        Skip to content
      </a>
      <div id="landing-content">
        {slug === "events" ? (
          <EventsHero c={c} slug={slug} />
        ) : slug === "corporates" ? (
          <CorporateHero c={c} slug={slug} />
        ) : slug === "real-estate" ? (
          <RealEstateHero c={c} slug={slug} />
        ) : (
          <StandardHero c={c} slug={slug} />
        )}
        <div className={styles.strip}>
          {c.features.map((feature, i) => {
            const Icon = icons[i];
            return (
              <div key={feature}>
                <Icon />
                <span>{feature}</span>
              </div>
            );
          })}
        </div>
        <section id="why" className={styles.section}>
          <Heading
            eyebrow={
              estate ? "A lifestyle advantage" : "The ARCADELX difference"
            }
            title={
              estate
                ? "Give your project a lifestyle advantage."
                : `Why ARCADELX for ${slug === "location-partners" ? "your location" : slug === "corporates" ? "your workplace" : "your event"}?`
            }
          />
          <Cards items={c.benefits} />
        </section>
        {estate ? (
          <>
            <Portfolio slug={slug} />
            <VenueGrid slug={slug} />
            <Proposition slug={slug} />
            <EstateExtras />
          </>
        ) : (
          <>
            <Proposition slug={slug} />
            <VenueGrid slug={slug} />
            {slug === "events" && <Portfolio slug={slug} />}
          </>
        )}
        <Process slug={slug} />
        <Packages slug={slug} />
        {!estate && (
          <section
            id={slug === "events" ? undefined : "solutions"}
            className={styles.section}
          >
            <Heading
              eyebrow={
                slug === "events"
                  ? "Why event planners choose us"
                  : "Simple installation. Easy operations."
              }
              title="You bring the people. We bring the play."
            />
            <Cards items={operations} />
            {slug === "corporates" && (
              <div className={styles.useCases}>
                {[
                  "Monthly engagement activities",
                  "Employee recreation zones",
                  "Team-building challenges",
                  "Corporate festivals & events",
                  "Wellness & active breaks",
                  "Inter-department competitions",
                ].map((t) => (
                  <span key={t}>
                    <Check />
                    {t}
                  </span>
                ))}
              </div>
            )}
            {slug === "location-partners" && (
              <div className={styles.useCases}>
                {[
                  "A new visitor experience",
                  "An additional revenue stream",
                  "Low day-to-day operational effort",
                  "Scalable partnership options",
                ].map((t) => (
                  <span key={t}>
                    <Check />
                    {t}
                  </span>
                ))}
              </div>
            )}
          </section>
        )}
        {!estate && (
          <section
            id="experience"
            className={`${styles.section} ${styles.experience}`}
          >
            <div>
              <span className={styles.eyebrow}>See ARCADELX in action</span>
              <h2>
                Less watching.
                <br />
                More playing.
              </h2>
              <p>
                Motion-powered games that turn an ordinary moment into a shared
                experience.
              </p>
              <ul>
                {(slug === "location-partners"
                  ? [
                      "End-to-end setup and installation support",
                      "Ongoing operations and maintenance",
                      "Dedicated partner support",
                      "A partnership built around your location",
                    ]
                  : [
                      "Controller-free, full-body gameplay",
                      "Fun, approachable challenges",
                      "Friendly competition and shared moments",
                      "A gaming experience shaped around your audience",
                    ]
                ).map((t) => (
                  <li key={t}>
                    <Check />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <VideoShowcase source={slug} />
          </section>
        )}
        {estate && (
          <section className={styles.estateBanner}>
            <span className={styles.eyebrow}>Create a destination</span>
            <h2>
              Extraordinary experiences.
              <br />A place to call home.
            </h2>
            <CTA source={slug}>Request Project Proposal</CTA>
          </section>
        )}
        <section id="faq" className={`${styles.section} ${styles.faq}`}>
          <Heading
            eyebrow="A little more clarity"
            title="Good questions. Clear answers."
          />
          <div>
            {c.faqs.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <span>+</span>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="enquire" className={`${styles.section} ${styles.enquiry}`}>
          <div>
            <span className={styles.eyebrow}>Let’s make it happen</span>
            <h2>{c.final}</h2>
            <p>{c.description}</p>
            <DirectContact source={slug} />
            <div className={styles.enquiryVisual}>
              <Image
                src="/gallery/firstimage.png"
                alt="ARCADELX kiosk"
                width={200}
                height={330}
                sizes="200px"
              />
              <span>
                Your next great
                <br />
                <strong>experience starts here.</strong>
              </span>
            </div>
          </div>
          <LeadForm config={c} />
        </section>
        <section className={styles.final}>
          <Sparkles />
          <h2>{c.final}</h2>
          <CTA source={slug}>{estate ? "Request Project Proposal" : c.cta}</CTA>
        </section>
      </div>
      <footer className={styles.footer}>
        <div>
          <Image
            src="/arcadelx_logo.png"
            alt="ARCADELX"
            width={170}
            height={60}
          />
          <p>
            Limitless gaming experiences.
            <br />
            By Nilee Games & Future Technologies Pvt. Ltd.
          </p>
        </div>
        <div>
          <h3>Explore ARCADELX</h3>
          {Object.values(configs).map((p) => (
            <a
              key={p.slug}
              href={`/${p.slug}/`}
              aria-current={slug === p.slug ? "page" : undefined}
            >
              {p.audience.replace("For ", "")}
            </a>
          ))}
        </div>
        <div>
          <h3>Let’s connect</h3>
          <DirectContact source={slug} />
          <a href="/privacy-policy">Privacy policy</a>
          <a href="/terms-and-conditions">Terms & conditions</a>
        </div>
        <p className={styles.copyright}>
          © {new Date().getFullYear()} ARCADELX. All rights reserved.
        </p>
      </footer>
      <Consent source={slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: `ARCADELX ${c.audience}`,
            description: c.description,
            url: `${base}/${slug}/`,
            provider: {
              "@type": "Organization",
              name: "Nilee Games & Future Technologies Pvt. Ltd.",
            },
          }).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
