"use client";

import createGlobe from "cobe";
import { useEffect, useRef } from "react";

interface Marker { id: string; location: [number, number]; label: string }
interface Arc { id: string; from: [number, number]; to: [number, number]; label?: string }
interface GlobeProps {
  markers?: Marker[]; arcs?: Arc[]; className?: string;
  markerColor?: [number, number, number]; baseColor?: [number, number, number];
  arcColor?: [number, number, number]; glowColor?: [number, number, number];
  dark?: number; mapBrightness?: number; markerSize?: number; markerElevation?: number;
  arcWidth?: number; arcHeight?: number; speed?: number; theta?: number;
  diffuse?: number; mapSamples?: number;
}

const EMPTY_MARKERS: Marker[] = [];
const EMPTY_ARCS: Arc[] = [];
const CYAN: [number, number, number] = [0, 0.85, 1];
const WHITE: [number, number, number] = [1, 1, 1];
const GLOW: [number, number, number] = [0.05, 0.42, 0.65];

export function Globe({
  markers = EMPTY_MARKERS, arcs = EMPTY_ARCS, className = "", markerColor = WHITE,
  baseColor = WHITE, arcColor = CYAN, glowColor = GLOW, dark = 1, mapBrightness = 1.1,
  markerSize = 0.035, markerElevation = 0.01, arcWidth = 0.5, arcHeight = 0.25,
  speed = 0.003, theta = 0.2, diffuse = 0.55, mapSamples = 16000,
}: GlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const globeMarkers = markers.map(({ id, location }) => ({ id, location, size: markerSize }));
    const globeArcs = arcs.map(({ id, from, to }) => ({ id, from, to }));
    let globe: ReturnType<typeof createGlobe> | undefined;
    let frame = 0;
    let visible = true;
    let phi = 0;
    let pointer: { x: number; y: number } | null = null;
    let previous: { x: number; y: number; time: number } | null = null;
    const rotation = { phi: 0, theta: 0 };
    let velocity = { phi: 0, theta: 0 };
    let drag = { phi: 0, theta: 0 };
    const pixelSize = () => Math.max(1, Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)));
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.05 });
    observer.observe(canvas);
    const resize = new ResizeObserver(() => {
      if (!canvas.clientWidth) return;
      if (!globe) {
        globe = createGlobe(canvas, { width: pixelSize(), height: pixelSize(), devicePixelRatio: 1,
          phi: 0, theta, dark, diffuse, mapSamples, mapBrightness, baseColor, markerColor,
          glowColor, markerElevation, markers: globeMarkers, arcs: globeArcs,
          arcColor, arcWidth, arcHeight, opacity: 0.8 });
        canvas.style.opacity = "1";
      } else globe.update({ width: pixelSize(), height: pixelSize() });
    });
    resize.observe(canvas);
    function animate() {
      if (globe && visible) {
        if (!motion.matches && !pointer) {
          phi += speed;
          rotation.phi += velocity.phi;
          rotation.theta = Math.max(-0.4, Math.min(0.4, rotation.theta + velocity.theta));
          velocity.phi *= 0.95;
          velocity.theta *= 0.95;
        }
        globe.update({ phi: phi + rotation.phi + drag.phi, theta: Math.max(-0.4, Math.min(0.4, theta + rotation.theta + drag.theta)) });
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    const down = (event: PointerEvent) => { pointer = { x: event.clientX, y: event.clientY }; previous = { x: event.clientX, y: event.clientY, time: performance.now() }; velocity = { phi: 0, theta: 0 }; canvas.setPointerCapture(event.pointerId); canvas.style.cursor = "grabbing"; };
    const move = (event: PointerEvent) => {
      if (!pointer) return;
      drag = { phi: (event.clientX - pointer.x) / 280, theta: (event.clientY - pointer.y) / 850 };
      const now = performance.now();
      if (previous) { const dt = Math.max(now - previous.time, 1); velocity = { phi: Math.max(-0.07, Math.min(0.07, (event.clientX - previous.x) / dt * 0.12)), theta: Math.max(-0.03, Math.min(0.03, (event.clientY - previous.y) / dt * 0.04)) }; }
      previous = { x: event.clientX, y: event.clientY, time: now };
    };
    const up = () => { if (pointer) { rotation.phi += drag.phi; rotation.theta += drag.theta; } pointer = null; previous = null; drag = { phi: 0, theta: 0 }; canvas.style.cursor = "grab"; };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect(); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); globe?.destroy(); };
  }, [markers, arcs, markerColor, baseColor, arcColor, glowColor, dark, mapBrightness, markerSize, markerElevation, arcWidth, arcHeight, speed, theta, diffuse, mapSamples]);

  return <div className={`relative aspect-square select-none ${className}`}>
    <canvas ref={canvasRef} role="img" aria-label="Interactive globe with ARCADELX locations" className="size-full touch-none cursor-grab rounded-full opacity-0 transition-opacity duration-700" />
    {markers.map(marker => <div key={marker.id} className="pointer-events-none absolute z-10 rounded border border-cyan-300/30 bg-[#091a31]/90 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan-100" style={{ positionAnchor: `--cobe-${marker.id}`, bottom: "anchor(top)", left: "anchor(center)", translate: "-50% 0", opacity: `var(--cobe-visible-${marker.id}, 0)` } as React.CSSProperties}>{marker.label}</div>)}
    {arcs.filter(arc => arc.label).map(arc => <div key={arc.id} className="pointer-events-none absolute z-10 rounded bg-cyan-100 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[#091a31]" style={{ positionAnchor: `--cobe-arc-${arc.id}`, bottom: "anchor(top)", left: "anchor(center)", translate: "-50% 0", opacity: `var(--cobe-visible-arc-${arc.id}, 0)` } as React.CSSProperties}>{arc.label}</div>)}
  </div>;
}
