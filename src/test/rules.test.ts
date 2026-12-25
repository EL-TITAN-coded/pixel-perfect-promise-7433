import { describe, expect, it } from "vitest";

import { canAccess, chatAccess, computeRiskScore, openExposure, riskLevel, storeHealth } from "@/lib/risk";

describe("risk score", () => {
  it("counts only Open and In Progress findings, weighted by severity", () => {
    const score = computeRiskScore([
      { severity: "Critical", status: "Open" },
      { severity: "High", status: "In Progress" },
      { severity: "Critical", status: "Resolved" },
      { severity: "High", status: "Risk Accepted" },
    ]);
    expect(score).toBe(28 + 18);
    expect(storeHealth(score)).toBe(54);
  });

  it("is capped at 100 and maps to a level", () => {
    const many = Array.from({ length: 6 }, () => ({ severity: "Critical" as const, status: "Open" as const }));
    expect(computeRiskScore(many)).toBe(100);
    expect(riskLevel(10)).toBe("Low");
    expect(riskLevel(30)).toBe("Moderate");
    expect(riskLevel(60)).toBe("High");
    expect(riskLevel(90)).toBe("Critical");
  });

  it("drops resolved findings from financial exposure", () => {
    expect(
      openExposure([
        { exposure: 100, status: "Open" },
        { exposure: 50, status: "Risk Accepted" },
        { exposure: 900, status: "Resolved" },
      ]),
    ).toBe(150);
  });
});

describe("role-based access", () => {
  it("keeps retailers out of the administrator workspace and admins out of retailer pages", () => {
    expect(canAccess("retailer", "/admin")).toBe(false);
    expect(canAccess("retailer", "/admin/users")).toBe(false);
    expect(canAccess("retailer", "/dashboard")).toBe(true);
    expect(canAccess("admin", "/admin/payments")).toBe(true);
    expect(canAccess("admin", "/audits")).toBe(false);
  });
});

describe("ADAMS chat access", () => {
  const base = { paymentsEnabled: true, requirePaymentForChat: true, freeAllowance: 10, freeMessagesUsed: 10, credits: 0 };

  it("uses free messages first, then credits, then blocks", () => {
    expect(chatAccess({ ...base, freeMessagesUsed: 4 })).toEqual({ allowed: true, mode: "free", freeRemaining: 6 });
    expect(chatAccess({ ...base, credits: 3 }).mode).toBe("credit");
    expect(chatAccess(base)).toEqual({ allowed: false, mode: "blocked", freeRemaining: 0 });
  });

  it("is unlimited when payments are off or not required for chat", () => {
    expect(chatAccess({ ...base, paymentsEnabled: false }).mode).toBe("unlimited");
    expect(chatAccess({ ...base, requirePaymentForChat: false }).allowed).toBe(true);
  });
});
