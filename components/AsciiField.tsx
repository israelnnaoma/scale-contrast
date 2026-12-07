"use client";

import { useEffect, useRef } from "react";

/* Generative ASCII artwork drawn on a canvas: text glyphs on a grid whose density comes
   from layered value noise. Original artwork, no image files.
   - "terrain": a ridge line that rises from the bottom, denser toward the base (footer).
   - "field": scattered drifting density across the whole box (call-to-action).
   Decorative only (aria-hidden). Drifts slowly; holds still with prefers-reduced-motion,
   and pauses while off screen. */

type Variant = "terrain" | "field";

const RAMP = " .:;-=+x#%"; // densest cells are drawn as pixel squares instead (see draw)
const CELL = 11; // px per glyph cell
const FPS = 12;

function hash(x: number, y: number): number {
  let h = x * 374761393 + y * 668265263;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

function noise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}

function fbm(x: number, y: number): number {
  let v = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * noise(x * f, y * f);
    f *= 2;
    amp *= 0.5;
  }
  return v; // about 0..0.94
}

export default function AsciiField({ variant, color = "#ED670F" }: { variant: Variant; color?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;
    let visible = true;
    let t = 0;
    let w = 0;
    let h = 0;

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas!.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = `500 ${CELL}px "JetBrains Mono", ui-monospace, monospace`;
      ctx!.textBaseline = "top";
      ctx!.fillStyle = color;
      ctx!.strokeStyle = color;
      ctx!.lineWidth = 1;
    }

    function value(cx: number, cy: number, cols: number, rows: number): number {
      if (variant === "terrain") {
        // Ridge height from the bottom, as a share of the canvas height.
        // Peaks: layered noise, sharpened so some summits rise high.
        const base = fbm(cx * 0.035 + t * 0.12, 3.7);
        const ridge = 0.22 + 1.05 * Math.pow(base, 1.25);
        const fromBottom = (rows - cy) / rows;
        if (fromBottom > ridge) return 0;
        const depth = (ridge - fromBottom) / ridge; // 0 at the ridge, 1 at the base
        const grain = fbm(cx * 0.12 + t * 0.3, cy * 0.18 - t * 0.2);
        return Math.min(1, depth * 1.05 + grain * 0.6 - 0.12);
      }
      const n = fbm(cx * 0.07 + t * 0.25, cy * 0.11 + t * 0.12);
      const edge = Math.min(cy, rows - cy, cx, cols - cx) / Math.min(rows, cols);
      return Math.max(0, n * 1.7 - 0.55 + (0.25 - Math.min(edge, 0.25)) * 1.4);
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      const cols = Math.ceil(w / CELL);
      const rows = Math.ceil(h / CELL);
      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          const v = value(cx, cy, cols, rows);
          if (v <= 0.04) continue;
          const x = cx * CELL;
          const y = cy * CELL;
          ctx!.globalAlpha = 0.4 + 0.6 * Math.min(1, v);
          if (v > 0.86) {
            ctx!.fillRect(x + 1, y + 1, CELL - 2, CELL - 2); // solid pixel
          } else if (v > 0.7) {
            ctx!.strokeRect(x + 1.5, y + 1.5, CELL - 3, CELL - 3); // hollow pixel, like a grid tile
          } else {
            const i = Math.min(RAMP.length - 1, Math.max(1, Math.round((v / 0.7) * (RAMP.length - 1))));
            ctx!.fillText(RAMP[i], x + 1, y);
          }
        }
      }
      ctx!.globalAlpha = 1;
    }

    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      if (!visible || now - last < 1000 / FPS) return;
      last = now;
      t += 0.04;
      draw();
    }

    size();
    draw();
    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(canvas);
    document.fonts?.ready.then(() => {
      size();
      draw();
    });
    if (!reduce) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [variant, color]);

  return <canvas ref={ref} className={`ascii ascii-${variant}`} aria-hidden="true" />;
}
