import type { Finding, Role, Severity } from "./types";

/** Points each unresolved finding adds to an audit's risk score (capped at 100). */
export const SEVERITY_WEIGHT: Record<Severity, number> = {
  Low: 4,
  Moderate: 10,
  High: 18,
  Critical: 28,
};

export const isUnresolved = (f: Pick<Finding, "status">) =>
  f.status === "Open" || f.status === "In Progress";

/** Risk score 0–100: only Open and In Progress findings count. */
export function computeRiskScore(findings: Pick<Finding, "severity" | "status">[]): number {
  const total = findings
    .filter(isUnresolved)
    .reduce((sum, f) => sum + SEVERITY_WEIGHT[f.severity], 0);
  return Math.min(100, total);
}

/** Store health is the inverse of the risk score. */
export const storeHealth = (riskScore: number) => Math.max(0, 100 - riskScore);

export type RiskLevel = "Low" | "Moderate" | "High" | "Critical";

export function riskLevel(score: number): RiskLevel {
  if (score < 25) return "Low";
  if (score < 50) return "Moderate";
  if (score < 75) return "High";
  return "Critical";
}

/** Financial exposure still at risk: resolved findings no longer count. */
export function openExposure(findings: Pick<Finding, "exposure" | "status">[]): number {
  return findings.filter((f) => f.status !== "Resolved").reduce((s, f) => s + f.exposure, 0);
}

/** Frontend route protection: /admin is for administrators, everything else signed-in is for retailers. */
export function canAccess(role: Role, pathname: string): boolean {
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  return isAdminPath ? role === "admin" : role === "retailer";
}

export const homeFor = (role: Role) => (role === "admin" ? "/admin" : "/dashboard");

export interface ChatAccessInput {
  paymentsEnabled: boolean;
  requirePaymentForChat: boolean;
  freeAllowance: number;
  freeMessagesUsed: number;
  credits: number;
}

export interface ChatAccess {
  allowed: boolean;
  /** How the next message is paid for. */
  mode: "unlimited" | "free" | "credit" | "blocked";
  freeRemaining: number;
}

/** Decides whether a retailer may send the next ADAMS message and what it costs. */
export function chatAccess(i: ChatAccessInput): ChatAccess {
  const freeRemaining = Math.max(0, i.freeAllowance - i.freeMessagesUsed);
  if (!i.paymentsEnabled || !i.requirePaymentForChat)
    return { allowed: true, mode: "unlimited", freeRemaining };
  if (freeRemaining > 0) return { allowed: true, mode: "free", freeRemaining };
  if (i.credits > 0) return { allowed: true, mode: "credit", freeRemaining };
  return { allowed: false, mode: "blocked", freeRemaining };
}

/** Risk an audit carried when its findings were first recorded (every finding counted as unresolved). */
export function initialRiskScore(findings: Pick<Finding, "severity">[]): number {
  return Math.min(100, findings.reduce((sum, f) => sum + SEVERITY_WEIGHT[f.severity], 0));
}

/** Overall risk: the average risk score of the audits that still have unresolved findings. */
export function overallRisk(audits: { findings: Pick<Finding, "severity" | "status">[] }[]): number {
  const scores = audits.map((a) => computeRiskScore(a.findings)).filter((s) => s > 0);
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}
