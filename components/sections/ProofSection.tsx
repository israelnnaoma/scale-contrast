"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { FONTS, computeScale } from "@/lib/scale";
import { useWorkbench } from "@/components/providers";

const FRAME_WIDTH = 1440;

export default function ProofSection() {
  const { fg, bg, base, ratio, font } = useWorkbench();
  const wrapRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  /* The frame is a real 1440px layout, scaled down with a transform to fit the column. */
  const fit = useCallback(() => {
    const wrap = wrapRef.current;
    const frame = frameRef.current;
    if (!wrap || !frame) return;
    const s = Math.min(1, (wrap.clientWidth || FRAME_WIDTH) / FRAME_WIDTH);
    frame.style.transform = `scale(${s})`;
    wrap.style.height = `${Math.ceil(frame.offsetHeight * s)}px`;
    setScale(s);
  }, []);

  useLayoutEffect(() => {
    fit();
  }, [fit, base, ratio, font, fg, bg]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [fit]);

  const vars: Record<string, string> = {
    "--p-fg": fg,
    "--p-bg": bg,
    "--p-rule": `color-mix(in srgb, ${fg} 28%, transparent)`,
  };
  for (const s of computeScale(base, ratio)) {
    vars[`--t-${s.name}`] = `${s.px}px`;
    vars[`--l-${s.name}`] = String(s.lh);
  }

  return (
    <section className="wrap split proof" id="proof" style={{ display: "block" }}>
      <div className="side" style={{ position: "static", maxWidth: 640 }}>
        <p className="label">03 / 1440px proof</p>
        <h2>See it on a real page width.</h2>
        <p>Your scale and your colors, applied to a 1440px page and scaled to fit your screen.</p>
      </div>
      <div className="proof-head">
        <span className="tag">1440px wide, shown at {Math.round(scale * 100)}%</span>
      </div>
      <div className="frame-wrap" ref={wrapRef}>
        <div className="frame" ref={frameRef} style={{ ...(vars as CSSProperties), fontFamily: FONTS[font].stack }}>
          <div className="pnav">
            <span className="plogo">Northfield</span>
            <nav>
              <span>Work</span>
              <span>Journal</span>
              <span>About</span>
            </nav>
            <span className="pbtn sm">Book a call</span>
          </div>
          <div className="phero">
            <p className="peyebrow">Independent design studio</p>
            <h2>Calm interfaces for busy teams</h2>
            <p className="plead">
              We design product screens, design systems and the small details between them. Every size on this page
              comes from the scale above.
            </p>
            <div className="pactions">
              <span className="pbtn">See the work</span>
              <span className="plink">Read the journal</span>
            </div>
          </div>
          <div className="pcards">
            <div className="pcard">
              <h3>Product design</h3>
              <p>Flows, screens and prototypes that ship without a rewrite in week three.</p>
              <small>Typical engagement: 6 to 10 weeks</small>
            </div>
            <div className="pcard">
              <h3>Design systems</h3>
              <p>Tokens, components and documentation your engineers will actually use.</p>
              <small>Typical engagement: 8 to 12 weeks</small>
            </div>
            <div className="pcard">
              <h3>Design audits</h3>
              <p>A clear list of what to fix first, ranked by effect on your users.</p>
              <small>Typical engagement: 2 weeks</small>
            </div>
          </div>
          <p className="pfoot">Northfield Studio, 2026. Small print is set at the smallest step.</p>
        </div>
      </div>
    </section>
  );
}
