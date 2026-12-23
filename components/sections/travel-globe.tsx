"use client";

import Image from "next/image";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/components/i18n/link";
import type { TravelPlace } from "@/lib/travel/places";
import { cn } from "@/lib/utils";

/**
 * Dotted globe of the places the work has taken me. Canvas 2D with an
 * orthographic projection: no map library. Drag to turn it; hover or tap a pin
 * (or use the buttons below) to read what happened there.
 */

interface TravelGlobeProps {
  places: readonly TravelPlace[];
  labels: { hint: string; places: string; dragHint: string; seePhotos: string };
  /** Where "See the photos" points; the Moments section is on the About page */
  momentsPath?: string;
}

type Vec = [number, number, number];

const DEG = Math.PI / 180;

function toVec(lat: number, lon: number): Vec {
  const phi = lat * DEG;
  const lambda = lon * DEG;
  return [
    Math.cos(phi) * Math.sin(lambda),
    Math.sin(phi),
    Math.cos(phi) * Math.cos(lambda),
  ];
}

/** Rotates a point so that (centerLat, centerLon) faces the viewer. z > 0 is the visible side. */
function rotate(v: Vec, centerLat: number, centerLon: number): Vec {
  const l0 = centerLon * DEG;
  const p0 = centerLat * DEG;
  const x1 = v[0] * Math.cos(l0) - v[2] * Math.sin(l0);
  const z1 = v[0] * Math.sin(l0) + v[2] * Math.cos(l0);
  const y = v[1] * Math.cos(p0) - z1 * Math.sin(p0);
  const z = v[1] * Math.sin(p0) + z1 * Math.cos(p0);
  return [x1, y, z];
}

/** Points along the great circle from a to b, lifted off the surface in the middle. */
function arcPoints(a: Vec, b: Vec, steps = 48): Vec[] {
  const dot = Math.min(
    1,
    Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]),
  );
  const omega = Math.acos(dot);
  const sinO = Math.sin(omega) || 1;
  const lift = 0.08 + 0.22 * (omega / Math.PI);
  const out: Vec[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s1 = Math.sin((1 - t) * omega) / sinO;
    const s2 = Math.sin(t * omega) / sinO;
    const r = 1 + lift * Math.sin(Math.PI * t);
    out.push([
      (a[0] * s1 + b[0] * s2) * r,
      (a[1] * s1 + b[1] * s2) * r,
      (a[2] * s1 + b[2] * s2) * r,
    ]);
  }
  return out;
}

function shortestDelta(from: number, to: number): number {
  return ((((to - from) % 360) + 540) % 360) - 180;
}

export function TravelGlobe({
  places,
  labels,
  momentsPath = "/about",
}: TravelGlobeProps): React.JSX.Element {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const hoveredRef = useRef<string | null>(null);
  const selectedRef = useRef<string | null>(null);
  const home = places.find((p) => p.home) ?? places[0];
  const rot = useRef({ lat: 12, lon: home ? home.lon + 20 : 0 });
  const target = useRef<{ lat: number; lon: number } | null>(null);
  const drag = useRef<{
    x: number;
    y: number;
    moved: number;
    id: number;
  } | null>(null);
  const markers = useRef<{ id: string; x: number; y: number }[]>([]);

  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(
    () => () => {
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    },
    [],
  );

  /** Hover in is immediate; hover out waits a moment so crossing empty space does not flash the panel. */
  const hoverPlace = useCallback((id: string | null) => {
    if (leaveTimer.current) {
      clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
    if (id) {
      setHovered(id);
      hoveredRef.current = id;
      return;
    }
    leaveTimer.current = setTimeout(() => {
      setHovered(null);
      hoveredRef.current = null;
    }, 300);
  }, []);

  const focusPlace = useCallback(
    (id: string | null) => {
      setSelected(id);
      selectedRef.current = id;
      const place = places.find((p) => p.id === id);
      target.current = place
        ? { lat: Math.max(-35, Math.min(45, place.lat * 0.7)), lon: place.lon }
        : null;
    },
    [places],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let dots: Vec[] = [];
    let running = true;
    let visible = true;
    let raf = 0;
    const colors = {
      fg: "#111",
      accent: "#0a7",
      bg: "#fff",
      font: "system-ui, sans-serif",
    };
    const homeVec = home ? toVec(home.lat, home.lon) : null;
    const arcs = places
      .filter((p) => !p.home && homeVec)
      .map((p) => ({
        id: p.id,
        pts: arcPoints(homeVec as Vec, toVec(p.lat, p.lon)),
      }));
    const placeVecs = places.map((p) => ({ place: p, v: toVec(p.lat, p.lon) }));

    const readColors = (): void => {
      const s = getComputedStyle(wrap);
      colors.fg = s.getPropertyValue("--foreground").trim() || colors.fg;
      colors.bg = s.getPropertyValue("--background").trim() || colors.bg;
      colors.font = s.fontFamily || colors.font;
      colors.accent =
        s.getPropertyValue("--sea").trim() ||
        s.getPropertyValue("--primary").trim() ||
        colors.accent;
    };
    readColors();
    // Colours are read when the theme changes, not every few frames: getComputedStyle forces a style recalculation of the whole page
    const themeObserver = new MutationObserver(readColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    fetch("/geo/land-dots.json")
      .then((r) => r.json() as Promise<number[]>)
      .then((flat) => {
        const out: Vec[] = [];
        for (let i = 0; i < flat.length; i += 2)
          out.push(toVec((flat[i] ?? 0) / 10, (flat[i + 1] ?? 0) / 10));
        dots = out;
      })
      .catch(() => {
        dots = [];
      });

    const resize = (): void => {
      const size = wrap.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readColors();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    // The loop only runs while the globe is on screen; scrolling it into view starts it again
    const io = new IntersectionObserver(([entry]) => {
      const nowVisible = Boolean(entry?.isIntersecting);
      if (nowVisible && !visible && running) raf = requestAnimationFrame(draw);
      visible = nowVisible;
    });
    io.observe(canvas);

    // Land dots are grouped by brightness so each group is one path and one fill
    const BUCKETS = 6;
    const groups: number[][] = Array.from({ length: BUCKETS }, () => []);

    const draw = (time: number): void => {
      if (!running || !visible) return;
      raf = requestAnimationFrame(draw);
      const size = wrap.clientWidth;
      const cx = size / 2;
      const cy = size / 2;
      const R = size * 0.44;

      // Motion: ease toward a selected place, otherwise drift slowly
      if (target.current) {
        const t = target.current;
        if (reduced) {
          rot.current = { ...t };
        } else {
          rot.current.lon += shortestDelta(rot.current.lon, t.lon) * 0.08;
          rot.current.lat += (t.lat - rot.current.lat) * 0.08;
        }
      } else if (!reduced && !drag.current && !hoveredRef.current) {
        rot.current.lon -= 0.06;
      }
      const { lat: cLat, lon: cLon } = rot.current;

      ctx.clearRect(0, 0, size, size);

      // Sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = colors.fg;
      ctx.globalAlpha = 0.035;
      ctx.fill();
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 1;
      ctx.strokeStyle = colors.fg;
      ctx.stroke();
      ctx.restore();

      // Land dots, fading toward the edge
      ctx.fillStyle = colors.fg;
      const d = Math.max(1.2, size / 360);
      const l0 = cLon * DEG;
      const p0 = cLat * DEG;
      const cl = Math.cos(l0);
      const sl = Math.sin(l0);
      const cp = Math.cos(p0);
      const sp = Math.sin(p0);
      for (const g of groups) g.length = 0;
      for (const v of dots) {
        const z1 = v[0] * sl + v[2] * cl;
        const z = v[1] * sp + z1 * cp;
        if (z <= 0) continue;
        const x = v[0] * cl - v[2] * sl;
        const y = v[1] * cp - z1 * sp;
        groups[Math.min(BUCKETS - 1, Math.floor(z * BUCKETS))]?.push(
          cx + x * R - d / 2,
          cy - y * R - d / 2,
        );
      }
      for (let b = 0; b < BUCKETS; b++) {
        const g = groups[b];
        if (!g || g.length === 0) continue;
        ctx.globalAlpha = 0.12 + 0.55 * ((b + 0.5) / BUCKETS);
        ctx.beginPath();
        for (let i = 0; i < g.length; i += 2)
          ctx.rect(g[i] ?? 0, g[i + 1] ?? 0, d, d);
        ctx.fill();
      }

      // Arcs from home
      const active = hoveredRef.current ?? selectedRef.current;
      ctx.lineCap = "round";
      for (const arc of arcs) {
        const isActive = arc.id === active;
        ctx.strokeStyle = colors.accent;
        ctx.lineWidth = isActive ? 2 : 1.2;
        ctx.globalAlpha = isActive ? 0.95 : 0.45;
        ctx.beginPath();
        let drawing = false;
        for (const p of arc.pts) {
          const [x, y, z] = rotate(p, cLat, cLon);
          const r2 = x * x + y * y;
          const show = z > 0 || r2 > 1;
          if (show) {
            if (!drawing) ctx.moveTo(cx + x * R, cy - y * R);
            else ctx.lineTo(cx + x * R, cy - y * R);
            drawing = true;
          } else {
            drawing = false;
          }
        }
        ctx.stroke();
      }

      // Pins
      const pulse = reduced ? 0 : (time / 1600) % 1;
      const nextMarkers: { id: string; x: number; y: number }[] = [];
      for (const { place, v } of placeVecs) {
        const [x, y, z] = rotate(v, cLat, cLon);
        if (z <= 0.02) continue;
        const sx = cx + x * R;
        const sy = cy - y * R;
        nextMarkers.push({ id: place.id, x: sx, y: sy });
        const isActive = place.id === active;
        const r = place.home ? 5 : 4;
        if (pulse) {
          ctx.globalAlpha = (1 - pulse) * 0.5;
          ctx.strokeStyle = colors.accent;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sx, sy, r + pulse * 12, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = colors.accent;
        ctx.beginPath();
        ctx.arc(sx, sy, isActive ? r + 2 : r, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = colors.bg;
        ctx.stroke();
        if (isActive || place.home) {
          const text = place.home ? place.country : place.name;
          ctx.font = `500 12px ${colors.font}`;
          ctx.fillStyle = colors.fg;
          ctx.globalAlpha = isActive ? 1 : 0.7;
          // Keep the label inside the canvas: flip to the left of the pin near the right edge
          const flip = sx + r + 6 + ctx.measureText(text).width > size - 4;
          ctx.textAlign = flip ? "right" : "left";
          ctx.fillText(text, flip ? sx - r - 6 : sx + r + 6, sy + 4);
          ctx.textAlign = "left";
        }
      }
      markers.current = nextMarkers;
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(draw);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      ro.disconnect();
      io.disconnect();
    };
  }, [places, home]);

  const pinAt = (clientX: number, clientY: number): string | null => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let best: { id: string; d: number } | null = null;
    for (const m of markers.current) {
      const d = Math.hypot(m.x - x, m.y - y);
      if (d < 16 && (!best || d < best.d)) best = { id: m.id, d };
    }
    return best?.id ?? null;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    drag.current = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
    if (e.pointerType === "mouse") hoverPlace(null);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    const d = drag.current;
    if (d && d.id === e.pointerId) {
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      d.moved += Math.abs(dx) + Math.abs(dy);
      d.x = e.clientX;
      d.y = e.clientY;
      target.current = null;
      rot.current.lon -= dx * 0.4;
      rot.current.lat = Math.max(-50, Math.min(50, rot.current.lat + dy * 0.4));
      return;
    }
    if (e.pointerType === "mouse") hoverPlace(pinAt(e.clientX, e.clientY));
  };
  const onPointerCancel = (): void => {
    drag.current = null;
  };
  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    const d = drag.current;
    drag.current = null;
    if (d && d.moved < 6) focusPlace(pinAt(e.clientX, e.clientY));
  };

  const activeId = hovered ?? selected;
  // With nothing picked yet, the panel shows home rather than an empty card
  const active = places.find((p) => p.id === activeId) ?? home ?? null;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <div ref={wrapRef} className="relative mx-auto w-full max-w-[32rem]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${labels.places}: ${places.map((p) => (p.home ? p.country : `${p.name}, ${p.country}`)).join("; ")}`}
          className={cn(
            "block touch-none select-none",
            activeId ? "cursor-pointer" : "cursor-grab active:cursor-grabbing",
          )}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onPointerLeave={() => hoverPlace(null)}
        />
        <p className="mt-3 text-center text-xs text-muted-foreground">
          {labels.dragHint}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <p className="order-1 text-xs text-muted-foreground">{labels.hint}</p>
        {/* The panel changes height per place, so it sits last: nothing under the cursor moves when it does */}
        <div
          className="order-3 min-h-56 rounded-2xl border border-border bg-card p-5"
          aria-live="polite"
        >
          {active ? (
            <div className="space-y-3">
              {active.photos && active.photos.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {active.photos.slice(0, 3).map((file, i) => (
                    <Image
                      key={file}
                      src={`/gallery/${file}`}
                      alt=""
                      width={i === 0 ? 640 : 320}
                      height={i === 0 ? 400 : 240}
                      sizes={i === 0 ? "22rem" : "11rem"}
                      className={cn(
                        "w-full rounded-xl object-cover",
                        i === 0 && "col-span-2 aspect-[16/10]",
                        i > 0 &&
                          (active.photos?.length === 2
                            ? "col-span-2 aspect-[16/7]"
                            : "aspect-[4/3]"),
                      )}
                    />
                  ))}
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground">
                  {active.when} · {active.country}
                </p>
                <h3 className="font-display text-2xl font-light tracking-[-0.02em] text-foreground">
                  {active.name}
                </h3>
              </div>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                {active.what.map((line) => (
                  <li key={line} className="text-pretty">
                    {line}
                  </li>
                ))}
              </ul>
              {active.moment && (
                <Link
                  href={`${momentsPath}#${active.moment}`}
                  className="inline-block border-b border-dashed border-foreground/60 text-sm text-foreground transition-colors duration-200 hover:border-foreground"
                >
                  {labels.seePhotos}
                </Link>
              )}
            </div>
          ) : null}
        </div>
        <div className="order-2">
          <p className="mb-2 text-xs text-muted-foreground">{labels.places}</p>
          <ul className="flex flex-wrap gap-2">
            {places.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => focusPlace(selected === p.id ? null : p.id)}
                  onMouseEnter={() => hoverPlace(p.id)}
                  onMouseLeave={() => hoverPlace(null)}
                  onFocus={() => hoverPlace(p.id)}
                  onBlur={() => hoverPlace(null)}
                  aria-pressed={selected === p.id}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activeId === p.id
                      ? "border-foreground bg-foreground text-background"
                      : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                  )}
                >
                  {p.home ? p.country : p.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
