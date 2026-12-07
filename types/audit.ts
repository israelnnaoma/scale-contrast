export type Device = "desktop" | "mobile";

/* Subset of the PageSpeed Insights v5 response this tool reads. */
export interface PsiNode {
  snippet?: string;
  selector?: string;
  nodeLabel?: string;
  explanation?: string;
}

export interface PsiAudit {
  id: string;
  title: string;
  score: number | null;
  scoreDisplayMode: string;
  details?: { items?: { node?: PsiNode }[] };
}

export interface PsiResponse {
  lighthouseResult?: {
    finalDisplayedUrl?: string;
    finalUrl?: string;
    audits: Record<string, PsiAudit>;
    categories?: {
      accessibility?: { score: number | null; auditRefs: { id: string }[] };
    };
  };
  error?: { message?: string };
}

/* Shape the UI renders. */
export interface ElementIssue {
  snippet: string;
  selector: string;
  explanation: string;
  colors?: { fg: string; bg: string };
}

export interface FailingAudit {
  id: string;
  title: string;
  total: number;
  elements: ElementIssue[];
}

export interface CriterionGroup {
  sc: string;
  name: string;
  level: string;
  audits: FailingAudit[];
}

export interface AuditReport {
  url: string;
  score: number | null;
  band: string;
  criteria: CriterionGroup[];
  bestPractice: FailingAudit[];
  other: FailingAudit[];
  failing: number;
  passed: number;
  manual: string[];
}
