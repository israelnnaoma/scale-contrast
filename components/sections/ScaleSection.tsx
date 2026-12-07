"use client";

import { useRef, useState } from "react";
import { FONTS, RATIOS, buildCss, computeScale, fmt, toRem, type FontKey } from "@/lib/scale";
import { useWorkbench } from "@/components/providers";

export default function ScaleSection() {
  const { base, ratio, font, setBase, setRatio, setFont } = useWorkbench();
  const [copyLabel, setCopyLabel] = useState("Copy CSS");
  const [cssOpen, setCssOpen] = useState(false);
  const cssRef = useRef<HTMLPreElement>(null);

  const steps = computeScale(base, ratio).reverse();
  const css = buildCss(base, ratio, font);

  function flash(message: string) {
    setCopyLabel(message);
    setTimeout(() => setCopyLabel("Copy CSS"), 1600);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(css);
      flash("Copied");
    } catch {
      // Clipboard can be blocked in sandboxed frames: open the code and select it so the viewer can copy it.
      setCssOpen(true);
      setTimeout(() => {
        const node = cssRef.current;
        if (node) {
          const range = document.createRange();
          range.selectNodeContents(node);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
          flash("Selected, press copy");
        } else {
          flash("Select the CSS to copy");
        }
      }, 0);
    }
  }

  return (
    <section className="wrap split" id="scale">
      <div className="side">
        <p className="label">03 / Type scale</p>
        <h2>A type scale you can paste.</h2>
        <p>Choose a base size and ratio. Copy nine steps as CSS variables, each with a line height.</p>
      </div>
      <div>
        <section className="card" aria-labelledby="scaleH">
          <div className="card-head">
            <h2 id="scaleH">Type scale</h2>
            <span className="tag">
              Base {base}px · ratio {ratio}
            </span>
          </div>
          <div className="row2">
            <div className="field">
              <label htmlFor="base">Base size</label>
              <div className="range-line">
                <input
                  type="range"
                  id="base"
                  min={12}
                  max={24}
                  step={1}
                  value={base}
                  onChange={(e) => setBase(Number(e.target.value))}
                />
                <output className="out" htmlFor="base">
                  {base}px
                </output>
              </div>
            </div>
            <div className="field">
              <label htmlFor="ratio">Ratio</label>
              <select id="ratio" value={ratio} onChange={(e) => setRatio(Number(e.target.value))}>
                {RATIOS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="font">Typeface</label>
            <select id="font" value={font} onChange={(e) => setFont(e.target.value as FontKey)}>
              {(Object.keys(FONTS) as FontKey[]).map((key) => (
                <option key={key} value={key}>
                  {FONTS[key].name}
                </option>
              ))}
            </select>
          </div>
          <div className="scale-list" role="list" aria-label="Type scale steps">
            {steps.map((s) => (
              <div className="srow" role="listitem" key={s.name}>
                <div className="meta">
                  <span className="tok">--text-{s.name}</span>
                  <span className="val">
                    {fmt(s.px)}px · {toRem(s.px)}rem
                  </span>
                </div>
                <div className="sample" style={{ fontFamily: FONTS[font].stack, fontSize: `${s.px}px`, lineHeight: s.lh }}>
                  Quiet type
                </div>
              </div>
            ))}
          </div>
          {/* Copy is always available; the code itself stays hidden until the toggle is opened. */}
          <div className="css-drop">
            <div className="css-drop-head">
              <button
                className="css-toggle"
                type="button"
                aria-expanded={cssOpen}
                aria-controls="cssCode"
                onClick={() => setCssOpen((v) => !v)}
              >
                <span>CSS variables</span>
                <svg className="chev" width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
                  <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                </svg>
              </button>
              <button className="btn solid css-copy" type="button" onClick={copy}>
                {copyLabel}
              </button>
            </div>
            <pre className="code" id="cssCode" ref={cssRef} tabIndex={0} hidden={!cssOpen}>
              {css}
            </pre>
          </div>
        </section>
      </div>
    </section>
  );
}
