"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Check } from "lucide-react";
import { CTA } from "./Interactions";
import styles from "./landing.module.css";

type Setup = (scope: HTMLElement) => void | (() => void);
type CinematicVideoSectionProps = {
  variant?: "section" | "hero";
};

function useGSAP(setup: Setup, scope: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = scope.current;
    if (!element) return;

    const context = gsap.context(() => setup(element), element);
    return () => context.revert();
  }, [scope, setup]);
}

export default function CinematicVideoSection({
  variant = "section",
}: CinematicVideoSectionProps) {
  const isHero = variant === "hero";
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    const pin = pinRef.current;
    const frame = frameRef.current;
    const content = contentRef.current;
    const intro = introRef.current;
    if (!section || !pin || !frame || !content) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      gsap.set(section, { height: "100svh" });
      gsap.set(frame, { width: "100vw", height: "100svh", borderRadius: 0 });
      gsap.set(content, { opacity: 1, y: 0 });
      return;
    }

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${Math.max(window.innerHeight * 1.55, 1050)}`,
        scrub: 1.2,
        pin,
        pinSpacing: false,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    timeline
      .to(
        frame,
        {
          width: "100vw",
          height: "100svh",
          borderRadius: 0,
          ease: "none",
          duration: 0.76,
        },
        0,
      )
      .to(
        content,
        { opacity: 1, y: 0, ease: "power2.out", duration: 0.24 },
        0.76,
      );

    if (isHero) {
      timeline.to(frame, { y: 0, ease: "none", duration: 0.76 }, 0);
    }

    if (intro) {
      timeline.to(intro, { opacity: 0, y: -24, duration: 0.2 }, 0.56);
    }

    return () => timeline.scrollTrigger?.kill();
  }, sectionRef);

  return (
    <section
      ref={sectionRef}
      id={isHero ? "corporate-cinematic-hero" : "experience"}
      className={isHero ? styles.cinematicHeroSection : styles.cinematicSection}
      aria-labelledby="corporate-cinematic-title"
    >
      {isHero && (
        <div ref={introRef} className={styles.cinematicHeroIntro}>
          <span className={styles.cinematicHeroKicker}>FOR CORPORATE WORKPLACES</span>
          <h1>
            Transform your workplace into an <em>interactive engagement zone.</em>
          </h1>
          <p>
            Make room for active breaks, friendly competition and real team
            connection with controller-free motion gaming.
          </p>
          <div className={styles.cinematicHeroActions}>
            <CTA source="corporates" href="#enquire">
              Book Corporate Demo <ArrowUpRight size={16} />
            </CTA>
            <span>No controllers. Just play.</span>
          </div>
        </div>
      )}
      <div ref={pinRef} className={styles.cinematicPin}>
        <div ref={frameRef} className={styles.cinematicFrame}>
          <link
            rel="preload"
            href="/videos/games/boxing.webm"
            as="video"
            type="video/webm"
            fetchPriority="high"
          />
          <video
            src="/videos/games/boxing.webm"
            poster="/images/games/Knock_Out_Boxing_512x512.png"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="ARCADELX boxing gameplay"
          />
          <div className={styles.cinematicShade} />
          <div ref={contentRef} className={styles.cinematicContent}>
            <span className={styles.cinematicKicker}>
              <i /> ARCADELX / OFFICE EDITION
            </span>
            <h2 id="corporate-cinematic-title">
              Make movement
              <br />
              <em>part of the workday.</em>
            </h2>
            <p>
              Give teams a reason to step away from the screen, move together
              and come back recharged.
            </p>
            <div className={styles.cinematicActions}>
              <CTA source="corporates" href="#enquire">
                Book a corporate demo <ArrowUpRight size={16} />
              </CTA>
              <span>
                <Check size={15} /> Controller-free play
              </span>
            </div>
          </div>
          <span className={styles.cinematicCounter}>
            <Image
              src="/gallery/Group-1.png"
              alt=""
              width={28}
              height={24}
              className={styles.cinematicCounterIcon}
              aria-hidden="true"
            />
            <span>BOXING</span>
          </span>
        </div>
      </div>
    </section>
  );
}
