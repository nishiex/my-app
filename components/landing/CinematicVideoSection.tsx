"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Check } from "lucide-react";
import { CTA } from "./Interactions";
import styles from "./landing.module.css";

type Setup = (scope: HTMLElement) => void | (() => void);

function useGSAP(setup: Setup, scope: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = scope.current;
    if (!element) return;

    const context = gsap.context(() => setup(element), element);
    return () => context.revert();
  }, [scope, setup]);
}

export default function CinematicVideoSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    const pin = pinRef.current;
    const frame = frameRef.current;
    const content = contentRef.current;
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

    return () => timeline.scrollTrigger?.kill();
  }, sectionRef);

  return (
    <section
      ref={sectionRef}
      id="experience"
      className={styles.cinematicSection}
      aria-labelledby="corporate-cinematic-title"
    >
      <div ref={pinRef} className={styles.cinematicPin}>
        <div ref={frameRef} className={styles.cinematicFrame}>
          <video
            src="/videos/games/boxing.webm"
            poster="/images/games/Knock_Out_Boxing_512x512.png"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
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
          <span className={styles.cinematicCounter}>BOXING / 01—06</span>
        </div>
      </div>
    </section>
  );
}
