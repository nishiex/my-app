"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight } from "../Icon";

type Game = { id: number; title: string; category: string; video: string };
const GAMES: Game[] = [
  { id: 1, title: "Brick Breaker", category: "Arcade", video: "/images/videos/Brick breaker.webm" },
  { id: 2, title: "Boxing", category: "Sports", video: "/images/videos/Boxing.webm" },
  { id: 3, title: "Benny Sweet Jump", category: "Arcade", video: "/images/videos/Benny sweet jump-1.webm" },
  { id: 4, title: "Beat Tap Revenge", category: "Rhythm", video: "/images/videos/Beat tap revenge.webm" },
  { id: 5, title: "Jump Heroes", category: "Arcade", video: "/images/videos/Jump heros.webm" },
  { id: 6, title: "Fruit Slash", category: "Arcade", video: "/images/videos/Fruit slash.webm" },
  { id: 7, title: "The Lost Temple", category: "Adventure", video: "/images/videos/The lost temple.webm" },
  { id: 8, title: "Downhill Riders", category: "Racing", video: "/images/videos/Downhill riders.webm" },
  { id: 9, title: "Dino Dash", category: "Arcade", video: "/images/videos/Dino dash.webm" },
  { id: 10, title: "Circus", category: "Family", video: "/images/videos/Circus.webm" },
  { id: 11, title: "Cannon Blitz", category: "Action", video: "/images/videos/Canon blitzz.webm" },
  { id: 12, title: "Table Tennis", category: "Sports", video: "/images/videos/Table tennis.webm" },
  { id: 13, title: "Rhythm Slash", category: "Fitness", video: "/images/videos/rhythm slash.webm" },
  { id: 14, title: "Nitro Strike", category: "Racing", video: "/images/videos/Nitro strike.webm" },
  { id: 15, title: "Swim Racers", category: "Racing", video: "/images/videos/Swim racers.webm" },
];
const ACCENTS: Record<string, string> = { Arcade: "#49e8ff", Sports: "#8b9cff", Rhythm: "#d58cff", Adventure: "#ffc66e", Racing: "#ff8d67", Family: "#ffd66e", Action: "#ff6e9d", Fitness: "#77edbd" };

export default function FeaturedGames() {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const swiperRef = useRef<SwiperType | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const visibleRef = useRef(new Set<number>());
  const sectionVisibleRef = useRef(false);
  const activeRef = useRef(0);
  const accent = ACCENTS[GAMES[active].category] ?? "#49e8ff";

  const syncVideos = useCallback(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      const shouldPlay = sectionVisibleRef.current && visibleRef.current.has(index);
      if (shouldPlay && video.paused) void video.play().catch(() => {});
      else if (!shouldPlay && !video.paused) video.pause();
    });
  }, []);

  const updateSlide = useCallback((swiper: SwiperType) => {
    const index = swiper.realIndex;
    activeRef.current = index;
    setActive(index);
    setProgress(((index + 1) / GAMES.length) * 100);
    swiper.slides.forEach((slide) => {
      const card = slide.querySelector<HTMLElement>("[data-game-card]");
      const isActive = Number(slide.getAttribute("data-swiper-slide-index")) === index;
      if (card) gsap.to(card, { scale: isActive ? 1 : 0.91, y: isActive ? 0 : 14, opacity: isActive ? 1 : 0.66, z: isActive ? 0 : -35, duration: 0.65, ease: "power3.out", overwrite: true, force3D: true });
    });
    syncVideos();
  }, [syncVideos]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      gsap.registerPlugin(ScrollTrigger);
      if (reduced) return;
      gsap.fromTo(introRef.current, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 82%", once: true } });
      gsap.fromTo("[data-game-card]", { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, stagger: 0.06, ease: "power3.out", clearProps: "opacity", scrollTrigger: { trigger: section, start: "top 76%", once: true } });
    }, section);
    const sectionObserver = new IntersectionObserver(([entry]) => { sectionVisibleRef.current = entry.isIntersecting; syncVideos(); }, { threshold: 0.05 });
    sectionObserver.observe(section);
    const slideObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const index = Number((entry.target as HTMLElement).dataset.gameIndex);
        if (entry.isIntersecting) visibleRef.current.add(index);
        else visibleRef.current.delete(index);
      });
      syncVideos();
    }, { root: section.querySelector(".games-viewport"), threshold: 0.2 });
    slideRefs.current.forEach((slide) => slide && slideObserver.observe(slide));
    return () => { sectionObserver.disconnect(); slideObserver.disconnect(); ctx.revert(); videoRefs.current.forEach((video) => video?.pause()); };
  }, [syncVideos]);

  const tilt = (event: React.MouseEvent<HTMLElement>, index: number) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || index !== activeRef.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    gsap.to(event.currentTarget, { rotateY: x * 4, rotateX: -y * 4, y: -5, duration: 0.32, ease: "power3.out", overwrite: true, force3D: true });
    event.currentTarget.style.setProperty("--pointer-x", `${(x + 0.5) * 100}%`);
    event.currentTarget.style.setProperty("--pointer-y", `${(y + 0.5) * 100}%`);
  };
  const resetTilt = (event: React.MouseEvent<HTMLElement>) => gsap.to(event.currentTarget, { rotateX: 0, rotateY: 0, y: 0, duration: 0.5, ease: "power3.out", overwrite: true });

  return (
    <section ref={sectionRef} id="games" className="relative isolate overflow-hidden bg-[#030711] py-16 text-white sm:py-20 lg:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: `radial-gradient(ellipse at 52% 62%, ${accent}19, transparent 48%), linear-gradient(180deg,#030711 0%,#050a16 58%,#030711 100%)`, transition: "background 700ms ease" }} />
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <header ref={introRef} className="mb-9 flex flex-col justify-between gap-7 md:mb-11 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="mb-4 font-sans text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-300">THE ARCADE EXPERIENCE</p>
            <h2 className="max-w-3xl font-sans text-4xl font-black uppercase leading-[0.96] tracking-[-0.055em] sm:text-5xl lg:text-7xl">Find your next <span className="bg-gradient-to-r from-white via-white to-cyan-200 bg-clip-text text-transparent">obsession.</span></h2>
            <p className="mt-4 font-sans text-sm text-slate-300 sm:text-base">A world of games. More fun. More movement.</p>
          </div>
          <div className="flex items-center gap-5 self-start md:self-end">
            <div className="min-w-[70px] font-mono text-sm tracking-widest"><span className="text-white">{String(active + 1).padStart(2, "0")}</span><span className="text-slate-600"> / </span><span className="text-slate-400">15</span></div>
            <button aria-label="Previous game" onClick={() => swiperRef.current?.slidePrev()} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition hover:border-cyan-300 hover:text-cyan-200"><ChevronLeft size={19} /></button>
            <button aria-label="Next game" onClick={() => swiperRef.current?.slideNext()} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition hover:border-cyan-300 hover:text-cyan-200"><ChevronRight size={19} /></button>
          </div>
        </header>
        <div className="games-viewport relative overflow-visible py-3">
          <Swiper modules={[Keyboard, A11y, Autoplay]} onSwiper={(swiper) => { swiperRef.current = swiper; requestAnimationFrame(() => updateSlide(swiper)); }} onSlideChange={updateSlide} loop centeredSlides grabCursor keyboard={{ enabled: true }} autoplay={{ delay: 3200, disableOnInteraction: false, pauseOnMouseEnter: true, waitForTransition: true, reverseDirection: true }} speed={850} resistanceRatio={0.78} touchRatio={0.9} threshold={5} slidesPerView={1.35} spaceBetween={12} breakpoints={{ 640: { slidesPerView: 2.35, spaceBetween: 18 }, 900: { slidesPerView: 3.2, spaceBetween: 22 }, 1200: { slidesPerView: 4.15, spaceBetween: 26 } }} className="!overflow-visible">
            {GAMES.map((game, index) => <SwiperSlide key={game.id} className="!h-auto">
              <div ref={(el) => { slideRefs.current[index] = el; }} data-game-index={index} className="h-full">
                <article data-game-card onMouseMove={(event) => tilt(event, index)} onMouseLeave={resetTilt} className="group relative isolate aspect-[9/16] w-full overflow-hidden rounded-[20px] border border-white/10 bg-[#080d18] shadow-[0_25px_65px_rgba(0,0,0,.38)] [transform-style:preserve-3d] [will-change:transform,opacity]">
                  <video ref={(el) => { videoRefs.current[index] = el; }} src={game.video} muted loop playsInline preload="none" aria-label={`${game.title} gameplay preview`} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030711]/95 via-[#030711]/5 to-black/10" />
                  <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: `radial-gradient(circle at var(--pointer-x,50%) var(--pointer-y,50%), ${ACCENTS[game.category] ?? "#49e8ff"}30, transparent 42%)` }} />
                  <div className="pointer-events-none absolute inset-0 rounded-[20px] border border-white/0 transition-colors group-hover:border-white/25" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <div className="mb-2 flex items-center justify-between"><span className="rounded-full border border-white/20 bg-black/25 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/85 backdrop-blur-sm">{game.category}</span><span className="font-mono text-[10px] tracking-widest text-white/55">{String(game.id).padStart(2, "0")}</span></div>
                    <h3 className="font-sans text-lg font-extrabold uppercase leading-tight tracking-[-0.025em] text-white drop-shadow-lg sm:text-xl">{game.title}</h3>
                  </div>
                  <div className="pointer-events-none absolute inset-0 rounded-[20px] opacity-0 ring-1 transition-opacity duration-300 group-[.swiper-slide-active]:opacity-100" style={{ boxShadow: `inset 0 0 0 1px ${ACCENTS[game.category]}75` }} />
                </article>
              </div>
            </SwiperSlide>)}
          </Swiper>
        </div>
        <div className="mt-6 flex items-center gap-4"><div className="h-px flex-1 overflow-hidden bg-white/10"><div data-progress className="h-full origin-left transition-[width] duration-500" style={{ width: `${progress}%`, backgroundColor: accent }} /></div><span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">Explore games</span></div>
      </div>
    </section>
  );
}
