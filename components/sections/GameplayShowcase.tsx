"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./GameplayShowcase.module.css";

const experiences = [
  { title: "MOVE IT.", game: "Boxing", slug: "boxing", tag: "Your body. Your controller.", description: "Duck, punch and go all in. Full-body motion sensing turns every move into a moment of play." },
  { title: "PLAY IT.", game: "Fruit Slash", slug: "fruit-slash", tag: "Walk up. Jump in.", description: "No controllers. No learning curve. Just you, your instincts and a whole new way to play." },
  { title: "FEEL IT.", game: "Nitro Strike", slug: "nitro-strike", tag: "Less watching. More living.", description: "Feel the rush of the race and the energy of the crowd. Digital worlds meet real-world entertainment." },
  { title: "EARN WITH IT.", game: "Rhythm Slash", slug: "rhythm-slash", tag: "Great play. Real opportunity.", description: "Turn your space into a destination. Bring people together with ArcadeLX and explore a new revenue opportunity." },
];

function Gameplay({ index, active, paused, mobile = false }: { index: number; active: boolean; paused: boolean; mobile?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const item = experiences[index];
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let visible = false;
    const media = matchMedia("(max-width: 1023px)");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const shouldPlay = visible && media.matches === mobile && active && !paused && !motion.matches && !document.hidden;
      if (shouldPlay) {
        if (!video.getAttribute("src")) { video.src = `/videos/showcase/${item.slug}.mp4`; video.load(); }
        void video.play().catch(() => { /* Poster remains visible when autoplay is unavailable. */ });
      } else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0.05 });
    observer.observe(video);
    media.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => { observer.disconnect(); media.removeEventListener("change", sync); motion.removeEventListener("change", sync); document.removeEventListener("visibilitychange", sync); video.pause(); };
  }, [active, paused, mobile, item.slug]);
  return <video ref={ref} className={styles.video} poster={`/videos/showcase/${item.slug}.jpg`} muted loop playsInline preload="none" aria-label={`${item.game} — ArcadeLX gameplay`} />;
}

export default function GameplayShowcase() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-experience]");
      items.forEach((item, index) => {
        ScrollTrigger.create({ trigger: item, start: "top 52%", end: "bottom 52%", onEnter: () => setActive(index), onEnterBack: () => setActive(index) });
      });
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        items.forEach(item => gsap.from(item.querySelectorAll("[data-showcase-reveal]"), { y: 16, opacity: 0, duration: 0.65, stagger: 0.08, ease: "power2.out", scrollTrigger: { trigger: item, start: "top 90%", once: true } }));
      }
    }, section);
    return () => ctx.revert();
  }, []);

  return <section ref={section} id="experience" className={styles.section} aria-labelledby="experience-title">
    <div className={styles.inner}>
      <header className={styles.header}>
        <div><p className={styles.eyebrow}><span /> THE ARCADELX EXPERIENCE</p><h2 id="experience-title">EXPERIENCE THE GAME<span>.</span></h2></div>
        <p className={styles.intro}>Get out of the ordinary.<br />Get into the game.</p>
      </header>
      <div className={styles.layout}>
        <div className={styles.chapters}>
          {experiences.map((item, index) => <article key={item.slug} data-experience data-active={active === index} className={styles.chapter}>
            <div data-showcase-reveal className={styles.chapterTop}><span>0{index + 1}</span><span>{item.tag}</span></div>
            <h3 data-showcase-reveal><button type="button" aria-pressed={active === index} onClick={() => setActive(index)}>{item.title}</button></h3>
            <p data-showcase-reveal className={styles.description}>{item.description}</p>
            {index === 3 && <Link className={styles.link} href="/location-partners">LET’S TALK BUSINESS <span aria-hidden="true">↗</span></Link>}
            <div className={styles.mobilePlayer}><Gameplay index={index} active paused={paused} mobile /><span className={styles.mobileCaption}>{item.game}</span></div>
          </article>)}
        </div>
        <aside className={styles.stage} aria-label="Featured gameplay">
          <div className={styles.stageTop}><span><i /> ACTUAL ARCADELX GAMEPLAY</span><span>0{active + 1} / 04</span></div>
          <div className={styles.screen}>
            {experiences.map((item, index) => <div key={item.slug} className={styles.layer} data-active={active === index} aria-hidden={active !== index}><Gameplay index={index} active={active === index} paused={paused} /></div>)}
            <div className={styles.screenLabel}><span>NOW PLAYING</span><strong>{experiences[active].game}</strong></div>
          </div>
          <div className={styles.stageBottom}><span>REAL MOVEMENT. LIMITLESS PLAY.</span><div className={styles.indicators}>{experiences.map((item, index) => <button key={item.slug} onClick={() => setActive(index)} aria-label={`Show ${item.game}`} aria-pressed={active === index} />)}</div></div>
        </aside>
      </div>
      <footer className={styles.footer}><span>FOUR WAYS IN. ONE LIMITLESS EXPERIENCE.</span><button type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused}>{paused ? "Resume gameplay" : "Pause gameplay"} <span aria-hidden="true">{paused ? "▷" : "Ⅱ"}</span></button></footer>
    </div>
  </section>;
}


