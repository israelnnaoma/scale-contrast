"use client";

import { useMemo, useState } from "react";
import { displayRatio, parseHex, toHex } from "@/lib/contrast";
import { buildShades, shadesToCss, shadesToSvg } from "@/lib/shades";

/* Copy text, with a fallback for browsers or frames that block the clipboard. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export default function ShadesSection() {
  const [color, setColor] = useState("#8FB7EA");
  const [draft, setDraft] = useState<string | null>(null);
  const [name, setName] = useState("brand");
  const [flash, setFlash] = useState<string | null>(null);

  const shades = useMemo(() => buildShades(color), [color]);
  const token = name.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "color";

  async function copy(text: string, label: string) {
    const ok = await copyText(text);
    setFlash(ok ? `${label} copied` : "Copy was blocked. Select the text and copy it by hand.");
    setTimeout(() => setFlash(null), 1800);
  }

  return (
    <section className="wrap split wide" id="shades">
      <div className="side">
        <p className="label">02 / Color shades</p>
        <h2>One color, every shade.</h2>
        <p>Give it a color and get eleven shades, lightest to darkest. Copy a hex, or paste the ramp into Figma.</p>
      </div>
      <div className="card shades-card">
        <div className="shades-controls">
          <div className="field">
            <label htmlFor="shadeText">Your color</label>
            <div className="colorline">
              <input
                type="color"
                aria-label="Pick a color"
                value={color.toLowerCase()}
                onChange={(e) => {
                  setDraft(null);
                  setColor(e.target.value.toUpperCase());
                }}
              />
              <input
                className="txt mono"
                id="shadeText"
                type="text"
                spellCheck={false}
                autoComplete="off"
                maxLength={7}
                value={draft ?? color}
                aria-invalid={draft !== null && !parseHex(draft) ? true : undefined}
                onChange={(e) => {
                  setDraft(e.target.value);
                  const rgb = parseHex(e.target.value);
                  if (rgb) setColor(toHex(rgb));
                }}
                onBlur={() => setDraft(null)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="shadeName">Name</label>
            <input
              className="txt"
              id="shadeName"
              type="text"
              spellCheck={false}
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="shades-actions">
            <button
              className="btn solid"
              type="button"
              disabled={!shades}
              onClick={() => shades && copy(shadesToSvg(shades, token), "Swatches for Figma")}
            >
              Copy for Figma
            </button>
            <button
              className="btn"
              type="button"
              disabled={!shades}
              onClick={() => shades && copy(shades.map((s) => s.hex).join("\n"), "Hex list")}
            >
              Copy hex list
            </button>
            <button
              className="btn"
              type="button"
              disabled={!shades}
              onClick={() => shades && copy(shadesToCss(shades, token), "CSS variables")}
            >
              Copy CSS
            </button>
          </div>
        </div>

        <p className="note" role="status" aria-live="polite">
          {flash ??
            "In Figma, press Cmd+V (Ctrl+V on Windows) on the canvas. Each shade lands as its own rectangle, named by step."}
        </p>

        {shades && (
          <ul className="ramp" aria-label={`Shades of ${color}`}>
            {shades.map((s) => {
              const light = s.onBlack >= s.onWhite;
              return (
                <li key={s.step}>
                  <button
                    type="button"
                    className={`shade${light ? " is-light" : ""}${s.isBase ? " is-base" : ""}`}
                    style={{ background: s.hex }}
                    onClick={() => copy(s.hex, s.hex)}
                    aria-label={`Copy ${token}-${s.step}, ${s.hex}${s.isBase ? ", your color" : ""}`}
                  >
                    <span className="shade-step">
                      {s.step}
                      {s.isBase && <i> · yours</i>}
                    </span>
                    <span className="shade-hex">{s.hex}</span>
                    <span className="shade-ratio">
                      {light ? `${displayRatio(s.onBlack)} on black` : `${displayRatio(s.onWhite)} on white`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="note">Click any shade to copy its hex. The small number is its contrast with black or white text.</p>
      </div>
    </section>
  );
}
