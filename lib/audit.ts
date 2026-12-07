import type {
  AuditReport,
  CriterionGroup,
  Device,
  ElementIssue,
  FailingAudit,
  PsiAudit,
  PsiResponse,
} from "@/types/audit";
import { AXE_RULES, SUCCESS_CRITERIA } from "@/lib/wcag";

const PSI_ENDPOINT = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
const TIMEOUT_MS = 110_000;
const MAX_ELEMENTS = 5;

export class AuditError extends Error {}

export function normalizeUrl(raw: string): string | null {
  let value = raw.trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  try {
    const u = new URL(value);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return null;
    return u.href;
  } catch {
    return null;
  }
}

function toElement(item: { node?: { snippet?: string; selector?: string; nodeLabel?: string; explanation?: string } }, auditId: string): ElementIssue | null {
  const n = item.node;
  if (!n) return null;
  const explanation = (n.explanation ?? "").replace(/\s+/g, " ").trim().slice(0, 280);
  const issue: ElementIssue = {
    snippet: n.snippet ?? n.nodeLabel ?? n.selector ?? "",
    selector: n.selector ?? "",
    explanation,
  };
  if (auditId === "color-contrast") {
    const m = /foreground color:\s*(#[0-9a-f]{6}).*?background color:\s*(#[0-9a-f]{6})/i.exec(explanation);
    if (m) issue.colors = { fg: m[1].toUpperCase(), bg: m[2].toUpperCase() };
  }
  return issue;
}

function toFailing(a: PsiAudit): FailingAudit {
  const items = a.details?.items ?? [];
  const elements = items
    .slice(0, MAX_ELEMENTS)
    .map((it) => toElement(it, a.id))
    .filter((e): e is ElementIssue => e !== null);
  return { id: a.id, title: a.title, total: items.length, elements };
}

/** Group failing Lighthouse accessibility audits by the WCAG criterion they map to. */
export function buildReport(json: PsiResponse, asked: string): AuditReport {
  const lh = json.lighthouseResult;
  if (!lh?.audits) throw new AuditError("The response had no accessibility results.");

  const cat = lh.categories?.accessibility;
  const failing: PsiAudit[] = [];
  const manual: string[] = [];
  let passed = 0;

  for (const ref of cat?.auditRefs ?? []) {
    const a = lh.audits[ref.id];
    if (!a) continue;
    if (a.scoreDisplayMode === "manual") {
      manual.push(a.title);
      continue;
    }
    if (a.scoreDisplayMode === "notApplicable" || a.scoreDisplayMode === "informative" || a.score == null) continue;
    if (a.score >= 1) passed++;
    else failing.push(a);
  }

  const byCriterion = new Map<string, FailingAudit[]>();
  const bestPractice: FailingAudit[] = [];
  const other: FailingAudit[] = [];
  for (const a of failing) {
    const criteria = AXE_RULES[a.id];
    if (criteria === undefined) other.push(toFailing(a));
    else if (criteria.length === 0) bestPractice.push(toFailing(a));
    else
      for (const sc of criteria) {
        const list = byCriterion.get(sc) ?? [];
        list.push(toFailing(a));
        byCriterion.set(sc, list);
      }
  }

  const criteria: CriterionGroup[] = [...byCriterion.keys()]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((sc) => ({
      sc,
      name: SUCCESS_CRITERIA[sc]?.name ?? "",
      level: SUCCESS_CRITERIA[sc]?.level ?? "",
      audits: byCriterion.get(sc) ?? [],
    }));

  const score = cat?.score != null ? Math.round(cat.score * 100) : null;
  const band = score == null ? "" : score >= 90 ? "Good" : score >= 50 ? "Needs work" : "Poor";

  return {
    url: lh.finalDisplayedUrl ?? lh.finalUrl ?? asked,
    score,
    band,
    criteria,
    bestPractice,
    other,
    failing: failing.length,
    passed,
    manual,
  };
}

/** Runs the audit in the browser through the PageSpeed Insights API (accessibility category). */
export async function runAudit(href: string, device: Device, apiKey: string, parentSignal?: AbortSignal): Promise<AuditReport> {
  const params = new URLSearchParams({ url: href, category: "ACCESSIBILITY", strategy: device, locale: "en" });
  if (apiKey) params.set("key", apiKey);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  parentSignal?.addEventListener("abort", () => controller.abort());

  try {
    const res = await fetch(`${PSI_ENDPOINT}?${params.toString()}`, { signal: controller.signal });
    const json = (await res.json().catch(() => ({}))) as PsiResponse;
    if (!res.ok) {
      let message = json.error?.message ?? `Google returned status ${res.status}.`;
      if (res.status === 429 || /quota/i.test(message)) {
        message = "The shared Google quota is used up right now. Add your own API key under Advanced, or try again in a minute.";
      }
      throw new AuditError(message.slice(0, 260));
    }
    return buildReport(json, href);
  } catch (err) {
    if (err instanceof AuditError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new AuditError("The audit took too long. Try again, or try a lighter page.");
    }
    throw new AuditError("Could not reach Google PageSpeed Insights. Check your connection, and note that some preview environments block outside requests.");
  } finally {
    clearTimeout(timer);
  }
}
