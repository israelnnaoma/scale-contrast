"use client";

import type { AuditReport, FailingAudit } from "@/types/audit";

interface Props {
  report: AuditReport;
  onUseColors: (fg: string, bg: string) => void;
}

function AuditBlock({ audit, onUseColors }: { audit: FailingAudit; onUseColors: Props["onUseColors"] }) {
  const count = audit.total
    ? `${audit.total} ${audit.total === 1 ? "element" : "elements"}`
    : "page level";
  return (
    <details className="fa">
      <summary>
        <span>{audit.title}</span>
        <span className="cnt">{count}</span>
      </summary>
      <ul className="els">
        {audit.elements.map((el, i) => (
          <li key={i}>
            <code>{el.snippet}</code>
            {el.selector && <span className="sel">{el.selector}</span>}
            {el.explanation && <span>{el.explanation}</span>}
            {el.colors && (
              <button
                className="btn small"
                type="button"
                onClick={() => onUseColors(el.colors!.fg, el.colors!.bg)}
              >
                Open these colors in the contrast checker
              </button>
            )}
          </li>
        ))}
        {audit.total > audit.elements.length && (
          <li className="more">and {audit.total - audit.elements.length} more</li>
        )}
      </ul>
    </details>
  );
}

export default function AuditResults({ report, onUseColors }: Props) {
  const tiles: [string | number, string][] = [
    [report.score ?? "n/a", `Lighthouse accessibility score${report.band ? `, ${report.band}` : ""}`],
    [report.criteria.length, "WCAG criteria with failures"],
    [report.failing, "Failing checks"],
    [report.passed, "Passing checks"],
    [report.manual.length, "Manual checks left to you"],
  ];

  return (
    <div className="audit-out">
      <p className="tag">Audited {report.url}</p>
      <div className="tiles">
        {tiles.map(([value, label]) => (
          <div className="tile" key={label}>
            <b>{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {report.criteria.length > 0 ? (
        <>
          <h3 className="sub">WCAG criteria this page fails</h3>
          <div className="crit-list">
            {report.criteria.map((c) => (
              <section className="crit" key={c.sc}>
                <h3>
                  <span className="num">{c.sc}</span>
                  <span>{c.name}</span>
                  {c.level && <span className="lvl">Level {c.level}</span>}
                </h3>
                {c.audits.map((a) => (
                  <AuditBlock key={a.id} audit={a} onUseColors={onUseColors} />
                ))}
              </section>
            ))}
          </div>
        </>
      ) : (
        <p className="callout">No automated failures mapped to a WCAG criterion were found.</p>
      )}

      {report.bestPractice.length > 0 && (
        <>
          <h3 className="sub">Best practice issues, no WCAG criterion attached</h3>
          <div className="crit-list">
            <section className="crit">
              {report.bestPractice.map((a) => (
                <AuditBlock key={a.id} audit={a} onUseColors={onUseColors} />
              ))}
            </section>
          </div>
        </>
      )}

      {report.other.length > 0 && (
        <>
          <h3 className="sub">Other failing checks, not mapped by this tool</h3>
          <div className="crit-list">
            <section className="crit">
              {report.other.map((a) => (
                <AuditBlock key={a.id} audit={a} onUseColors={onUseColors} />
              ))}
            </section>
          </div>
        </>
      )}

      <p className="callout">
        Automated checks find only part of the WCAG problems. A clean result does not mean the page conforms. Things
        like caption quality, keyboard order and whether alt text is meaningful still need a person.
      </p>

      {report.manual.length > 0 && (
        <details className="adv">
          <summary>Manual checks to do yourself ({report.manual.length})</summary>
          <ul className="plain">
            {report.manual.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
