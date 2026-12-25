// Pure chart/summary calculations shared by the dashboard, Smart Audit results and reports.
import { monthKey, monthLabel } from "./format";
import { computeRiskScore, initialRiskScore, isUnresolved } from "./risk";
import { BUSINESS_AREAS, SEVERITIES, type Audit, type Finding } from "./types";

export function severityBreakdown(findings: Finding[]) {
  return SEVERITIES.map((severity) => ({
    severity,
    count: findings.filter((f) => f.severity === severity).length,
  }));
}

export function areaBreakdown(findings: Finding[]) {
  return BUSINESS_AREAS.map((area) => {
    const items = findings.filter((f) => f.category === area);
    return {
      area,
      findings: items.length,
      exposure: items.reduce((s, f) => s + f.exposure, 0),
      risk: computeRiskScore(items),
    };
  });
}

export function monthlySeries(audits: Audit[]) {
  const byMonth = new Map<string, Audit[]>();
  for (const a of audits) {
    const key = monthKey(a.date);
    byMonth.set(key, [...(byMonth.get(key) ?? []), a]);
  }
  return [...byMonth.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-8)
    .map(([key, list]) => {
      const scored = list.filter((a) => a.findings.length > 0);
      const avg = (fn: (a: Audit) => number) =>
        scored.length === 0 ? 0 : Math.round(scored.reduce((s, a) => s + fn(a), 0) / scored.length);
      return {
        month: monthLabel(key),
        atAudit: avg((a) => initialRiskScore(a.findings)),
        current: avg((a) => computeRiskScore(a.findings)),
        Completed: list.filter((a) => a.status === "Completed").length,
        "In Progress": list.filter((a) => a.status === "In Progress").length,
        Draft: list.filter((a) => a.status === "Draft").length,
      };
    });
}

export const SEVERITY_COLOR = {
  Low: "var(--info)",
  Moderate: "var(--warning)",
  High: "oklch(0.68 0.17 40)",
  Critical: "var(--destructive)",
} as const;

export function unresolvedWithAudit(audits: Audit[]) {
  const order = { Critical: 0, High: 1, Moderate: 2, Low: 3 } as const;
  return audits
    .flatMap((a) => a.findings.filter(isUnresolved).map((f) => ({ finding: f, audit: a })))
    .sort((a, b) => order[a.finding.severity] - order[b.finding.severity] || b.finding.exposure - a.finding.exposure);
}
