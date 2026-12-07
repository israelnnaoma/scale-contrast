import { SUCCESS_CRITERIA } from "@/lib/wcag";

const REPO_URL = "https://github.com/israelnnaoma/scale-contrast";

const linkButton = { display: "inline-grid", placeItems: "center", textDecoration: "none" } as const;

export function SiteNav() {
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a className="logo" href="#audit" aria-label="Scale and Contrast, home">
          <i>Aa</i>
          <span>Scale &amp; Contrast</span>
        </a>
        <nav className="nav-links" aria-label="Sections">
          <a href="#audit">Audit</a>
          <a href="#contrast">Contrast</a>
          <a href="#scale">Type scale</a>
          <a href="#proof">1440px proof</a>
        </nav>
        <div className="nav-cta">
          <a className="btn small ghost" style={linkButton} href={REPO_URL}>
            GitHub
          </a>
          <a className="btn small light" style={linkButton} href="#audit">
            Run an audit
          </a>
        </div>
      </div>
    </header>
  );
}

export function CriteriaStrip() {
  return (
    <section className="wrap strip" aria-labelledby="stripH">
      <div className="strip-in">
        <p className="label" id="stripH">
          Success criteria the audit maps to
        </p>
        <div className="chips-sc">
          {Object.entries(SUCCESS_CRITERIA)
            .filter(([sc]) => sc !== "2.1.3")
            .map(([sc, info]) => (
              <span key={sc}>
                {sc}
                <small>{info.name}</small>
              </span>
            ))}
        </div>
      </div>
    </section>
  );
}

export function LimitsSection() {
  return (
    <section className="wrap limits" aria-labelledby="limH">
      <p className="label">Read this before you post a score</p>
      <h2 id="limH">Automated checks are a start.</h2>
      <p className="lead">
        Missing alt text, low contrast and unlabeled buttons are easy for software to find. Whether alt text is
        meaningful, captions are accurate or the keyboard order makes sense still needs a person. The audit lists the
        manual checks Lighthouse flags, so you know what is left.
      </p>
      <div className="cap">
        <article>
          <span className="n">01</span>
          <h3>Mapped to WCAG</h3>
          <p>Each failing check sits under the success criterion it belongs to, using the tags in axe-core&apos;s rule list.</p>
        </article>
        <article>
          <span className="n">02</span>
          <h3>Runs in your browser</h3>
          <p>
            Your address goes to Google PageSpeed Insights. There is no server of ours in between, and an optional API
            key stays in your browser.
          </p>
        </article>
        <article>
          <span className="n">03</span>
          <h3>Honest about limits</h3>
          <p>A passing score is not a conformance claim. Best-practice issues are listed apart from WCAG criteria.</p>
        </article>
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section className="wrap cta" aria-labelledby="ctaH">
      <div className="cta-in">
        <h2 id="ctaH">Check a page now.</h2>
        <div className="cta-btns">
          <a className="btn solid" style={linkButton} href="#audit">
            Run an audit
          </a>
          <a className="btn ghost" style={linkButton} href={REPO_URL}>
            View the source
          </a>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <div className="wrap">
      <footer className="credit">
        <span>Built by Israel with Claude.</span>
        <a href="https://israelnnaoma.com">israelnnaoma.com</a>
      </footer>
    </div>
  );
}
