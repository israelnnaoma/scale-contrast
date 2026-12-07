"use client";

import { useMemo, useState } from "react";
import { WCAG_TESTS, contrastRatio, displayRatio, nearestPassing, parseHex, toHex } from "@/lib/contrast";
import { useWorkbench } from "@/components/providers";

/* A hex field that accepts partial typing and only commits a valid color. */
function ColorField({
  id,
  label,
  value,
  onCommit,
}: {
  id: string;
  label: string;
  value: string;
  onCommit: (hex: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="colorline">
        <input
          type="color"
          aria-label={`Pick ${label.toLowerCase()}`}
          value={value.toLowerCase()}
          onChange={(e) => {
            setDraft(null);
            setInvalid(false);
            onCommit(e.target.value.toUpperCase());
          }}
        />
        <input
          className="txt mono"
          id={id}
          type="text"
          spellCheck={false}
          autoComplete="off"
          maxLength={7}
          aria-invalid={invalid || undefined}
          value={draft ?? value}
          onChange={(e) => {
            let v = e.target.value.trim();
            if (v && v[0] !== "#") v = `#${v}`;
            setDraft(e.target.value);
            const rgb = parseHex(v);
            if (rgb) {
              setInvalid(false);
              onCommit(toHex(rgb));
            } else {
              setInvalid(true);
            }
          }}
          onBlur={() => {
            setDraft(null);
            setInvalid(false);
          }}
        />
      </div>
    </div>
  );
}

export default function ContrastSection() {
  const { fg, bg, setFg, setBg, swapColors, applyColors } = useWorkbench();

  const analysis = useMemo(() => {
    const f = parseHex(fg)!;
    const b = parseHex(bg)!;
    return {
      ratio: contrastRatio(f, b),
      aa: nearestPassing(f, b, 4.5),
      aaa: nearestPassing(f, b, 7),
    };
  }, [fg, bg]);

  const suggestions = [
    { name: "AA", s: analysis.aa },
    { name: "AAA", s: analysis.aaa },
  ];

  return (
    <section className="hsec" id="contrast">
      <div className="fhead">
        <p className="label">01 / Contrast</p>
        <h2>Fix a failing color pair in one tap.</h2>
        <p className="fsub">
          Enter a text color and a background. See the ratio, five WCAG checks, and the nearest passing color for AA
          and AAA.
        </p>
      </div>
      <div className="tool-grid">
        <section className="card" aria-labelledby="contrastH">
          <div className="card-head">
            <h3 id="contrastH">Colors</h3>
            <span className="tag">WCAG 2.2 relative luminance</span>
          </div>
          <div className="pair">
            <ColorField id="fgText" label="Text color" value={fg} onCommit={setFg} />
            <button className="btn swap" type="button" onClick={swapColors} aria-label="Swap text and background colors">
              Swap
            </button>
            <ColorField id="bgText" label="Background" value={bg} onCommit={setBg} />
          </div>

          <div className="result">
            <div>
              <p className="label">Contrast ratio</p>
              <p className="ratio" aria-live="polite">
                {displayRatio(analysis.ratio)}:1
              </p>
            </div>
            <div className="sample" style={{ color: fg, background: bg }}>
              <span className="s-lg">Large text, 24px bold</span>
              <span className="s-sm">Normal text at 16px. The quick brown fox jumps over the lazy dog.</span>
            </div>
          </div>
        </section>

        <section className="card" aria-labelledby="checksH">
          <div className="card-head">
            <h3 id="checksH">WCAG checks</h3>
            <span className="tag">1.4.3 · 1.4.6 · 1.4.11</span>
          </div>
          <ul className="chips" aria-label="WCAG results">
            {WCAG_TESTS.map((t) => {
              const ok = analysis.ratio >= t.min;
              return (
                <li className={`chip ${ok ? "pass" : "fail"}`} key={`${t.label}-${t.level}`}>
                  <span className="mark" aria-hidden="true">
                    {ok ? "✓" : "✕"}
                  </span>
                  <span className="what">
                    <span>
                      {t.label} {t.level}
                    </span>
                    <small>needs {t.needs}</small>
                  </span>
                  <span className="verdict">{ok ? "Pass" : "Fail"}</span>
                </li>
              );
            })}
          </ul>

          <div className="field">
            <span className="label">Nearest passing text color</span>
            <div className="suggest">
              {suggestions.map(({ name, s }) =>
                s.same ? (
                  <div className="sg ok" key={name}>
                    <span>{"✓"} Your text color already meets {name} for normal text.</span>
                  </div>
                ) : (
                  <div className="sg" key={name}>
                    <span className="sw" style={{ background: toHex(s.rgb) }} />
                    <span className="info">
                      <b>{toHex(s.rgb)}</b>
                      <span>
                        {name} normal text · {displayRatio(s.ratio)}:1{s.fallback ? " · closest in black or white" : ""}
                      </span>
                    </span>
                    <button className="btn small" type="button" onClick={() => applyColors(toHex(s.rgb), bg)}>
                      Use this
                    </button>
                  </div>
                ),
              )}
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
