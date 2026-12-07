"use client";

import { useState, type FormEvent } from "react";
import { contrastRatio, displayRatio, type RGB } from "@/lib/contrast";
import { AuditError, normalizeUrl, runAudit } from "@/lib/audit";
import type { AuditReport, Device } from "@/types/audit";
import { useWorkbench } from "@/components/providers";
import AuditResults from "@/components/sections/AuditResults";

const KEY_STORAGE = "sc-psi-key";
const SWATCHES = ["#111114", "#4B5563", "#6B7280", "#8A93A6", "#B4BBC8"];
const WHITE: RGB = [255, 255, 255];

function hexToRgb(hex: string): RGB {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
}

export default function AuditSection() {
  const { applyColors } = useWorkbench();
  const [url, setUrl] = useState("");
  const [device, setDevice] = useState<Device>("desktop");
  const [apiKey, setApiKey] = useState("");
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState({
    message: "Paste a public web address and press Run audit. It takes 10 to 30 seconds.",
    error: false,
  });
  const [report, setReport] = useState<AuditReport | null>(null);

  /* Read the saved key when the panel opens, in an event handler so the first render matches the server. */
  function loadSavedKey() {
    if (apiKey) return;
    try {
      const saved = localStorage.getItem(KEY_STORAGE);
      if (saved) setApiKey(saved);
    } catch {
      /* storage can be unavailable; the key just is not remembered */
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setReport(null);
    const href = normalizeUrl(url);
    if (!href) {
      setStatus({ message: "That does not look like a public web address. Try https://example.com", error: true });
      return;
    }
    const key = apiKey.trim();
    try {
      if (key) localStorage.setItem(KEY_STORAGE, key);
    } catch {
      /* ignore */
    }
    setRunning(true);
    setStatus({ message: `Auditing ${href}. This takes 10 to 30 seconds.`, error: false });
    try {
      const result = await runAudit(href, device, key);
      setReport(result);
      setStatus({ message: "Done. Results come from a Google-run Lighthouse test of the live page.", error: false });
    } catch (err) {
      const message = err instanceof AuditError ? err.message : "Something went wrong. Try again.";
      setStatus({ message, error: true });
    } finally {
      setRunning(false);
    }
  }

  function useColors(fg: string, bg: string) {
    applyColors(fg, bg);
    document.getElementById("contrastH")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <section className="hero" id="audit" aria-labelledby="heroH">
        <div className="wrap">
          <p className="kicker">
            <span className="kicker-badge">Free</span>
            <span className="kicker-sep" aria-hidden="true" />
            <span>WCAG 2.2 · No sign-up</span>
          </p>
          <h1 id="heroH">
            Find the WCAG criteria <em>your page</em> fails.
          </h1>
          <p className="sub">
            Paste a web address. Get failing checks grouped by WCAG success criterion, then fix colors, set a type scale
            and see it all on a 1440px page.
          </p>
          <form className="cmd" onSubmit={onSubmit} noValidate>
            <label className="sr-only" htmlFor="auditUrl">
              Web address
            </label>
            <input
              id="auditUrl"
              type="text"
              inputMode="url"
              placeholder="https://yoursite.com"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <label className="sr-only" htmlFor="auditDevice">
              Device
            </label>
            <select id="auditDevice" value={device} onChange={(e) => setDevice(e.target.value as Device)}>
              <option value="desktop">Desktop</option>
              <option value="mobile">Mobile</option>
            </select>
            <button className="btn solid" type="submit" disabled={running}>
              {running ? "Auditing" : "Run audit"}
            </button>
          </form>
          <details className="adv" onToggle={loadSavedKey}>
            <summary>Use your own Google API key</summary>
            <div className="field">
              <label htmlFor="auditKey">PageSpeed Insights API key</label>
              <input
                className="txt mono"
                id="auditKey"
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
              <p className="note">
                Optional. Without a key, Google&apos;s shared quota can run out. The key stays in this browser and is sent
                only to Google.
              </p>
            </div>
          </details>
          <div className={`status${status.error ? " err" : ""}`} role="status" aria-live="polite">
            {status.message}
          </div>
          <div className="swatches">
            <p className="label">Contrast ratio of text on white</p>
            <div className="sw-row">
              {SWATCHES.map((hex) => {
                const r = contrastRatio(hexToRgb(hex), WHITE);
                const ok = r >= 4.5;
                return (
                  <div className="sw" key={hex}>
                    <span className="aa" style={{ color: hex }}>
                      Aa
                    </span>
                    <b>{displayRatio(r)}:1</b>
                    <span className="v">{ok ? "✓ AA pass" : "✕ AA fail"}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap results" id="results" aria-label="Audit results">
        {report && <AuditResults report={report} onUseColors={useColors} />}
      </section>
    </>
  );
}
