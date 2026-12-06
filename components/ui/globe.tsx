"use client";

import createGlobe, { type COBEOptions } from "cobe";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { GLOBE_LOCATIONS } from "./globe-locations";

const GLOBE_CONFIG: COBEOptions = {
  width: 800, height: 800, devicePixelRatio: 2, phi: 0, theta: 0.25,
  dark: 1, diffuse: 0.55, mapSamples: 16000, mapBrightness: 1.1,
  baseColor: [1, 1, 1], markerColor: [1, 1, 1], glowColor: [0.05, 0.42, 0.65],
  markers: GLOBE_LOCATIONS.map(({ location }) => ({ location, size: 0.07 })),
};

export function Globe({ className, config = GLOBE_CONFIG }: { className?: string; config?: COBEOptions }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let phi = config.phi;
    let dragStart: number | null = null;
    let dragRotation = 0;
    let frame = 0;
    const size = () => Math.max(1, Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)));
    const globe = createGlobe(canvas, { ...config, width: size(), height: size(), devicePixelRatio: 1 });
    const resize = new ResizeObserver(() => globe.update({ width: size(), height: size() }));
    resize.observe(canvas);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.05 });
    observer.observe(canvas);
    function tick() {
      if (visible && !reduceMotion.matches) {
        if (dragStart === null) phi += 0.003;
        globe.update({ phi: phi + dragRotation });
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    canvas.style.opacity = "1";
    const pointerDown = (event: PointerEvent) => { dragStart = event.clientX - dragRotation * 180; canvas.setPointerCapture(event.pointerId); canvas.style.cursor = "grabbing"; };
    const pointerMove = (event: PointerEvent) => { if (dragStart !== null) { dragRotation = (event.clientX - dragStart) / 180; globe.update({ phi: phi + dragRotation }); } };
    const pointerUp = () => { dragStart = null; canvas.style.cursor = "grab"; };
    canvas.addEventListener("pointerdown", pointerDown);
    canvas.addEventListener("pointermove", pointerMove);
    canvas.addEventListener("pointerup", pointerUp);
    canvas.addEventListener("pointercancel", pointerUp);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect(); canvas.removeEventListener("pointerdown", pointerDown); canvas.removeEventListener("pointermove", pointerMove); canvas.removeEventListener("pointerup", pointerUp); canvas.removeEventListener("pointercancel", pointerUp); globe.destroy(); };
  }, [config]);
  return <div className={cn("absolute inset-0 mx-auto aspect-square w-full max-w-[600px]", className)}><canvas ref={canvasRef} aria-label="Interactive globe showing potential ARCADELX destinations" role="img" className="size-full cursor-grab touch-pan-y opacity-0 transition-opacity duration-500" /></div>;
}
