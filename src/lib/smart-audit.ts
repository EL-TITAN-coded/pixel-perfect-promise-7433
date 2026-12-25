// Builds the demonstration Smart Audit result. The PHP backend will replace this
// with the analysis returned by the configured AI provider for the uploaded files.
import { FINDING_POOL } from "./demo-data";
import { formatMoney, newId } from "./format";
import { computeRiskScore, riskLevel } from "./risk";
import type { BusinessArea, Finding } from "./types";

export const SMART_AUDIT_STAGES = [
  "Reading uploaded files",
  "Extracting stock, sales and purchasing records",
  "Checking controls for the selected areas",
  "Scoring findings and estimating exposure",
  "Preparing recommendations and report",
];

export const ACCEPTED_EXTENSIONS = ["csv", "xlsx", "xls", "pdf", "docx", "txt", "png", "jpg", "jpeg"];
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_FILES = 8;

export function buildSmartAuditFindings(areas: BusinessArea[]): Finding[] {
  const out: Finding[] = [];
  for (const area of areas) {
    const matches = FINDING_POOL.filter((t) => t.category === area).slice(0, 2);
    for (const t of matches) out.push({ ...t, id: newId("fnd"), status: "Open" });
  }
  return out.slice(0, 8);
}

export function buildSmartAuditSummary(business: string, findings: Finding[], currency: string): string {
  const risk = computeRiskScore(findings);
  const exposure = findings.reduce((s, f) => s + f.exposure, 0);
  const urgent = findings.filter((f) => f.severity === "Critical" || f.severity === "High");
  const areas = Array.from(new Set(findings.map((f) => f.category)));
  if (findings.length === 0) return `No control weaknesses were identified for ${business} in the selected areas.`;
  return `The review of ${business} identified ${findings.length} control weaknesses across ${areas.join(", ")}, giving an overall risk score of ${risk}/100 (${riskLevel(risk)}). ${urgent.length} ${urgent.length === 1 ? "finding is" : "findings are"} critical or high priority and should be addressed first. Estimated financial exposure across all findings is ${formatMoney(exposure, currency)}. The most significant issue is "${(urgent[0] ?? findings[0])?.title ?? ""}".`;
}
