// ADAMS demonstration reply engine. It writes replies from the retailer's own audit
// data so the prototype feels real; the PHP backend will replace `generateReply`
// with a call to the configured AI provider.
import { formatMoney } from "./format";
import { computeRiskScore, isUnresolved, openExposure, riskLevel } from "./risk";
import type { Audit, BusinessArea, BusinessProfile, Finding } from "./types";

export const SUGGESTED_PROMPTS = [
  "Analyse my business risks.",
  "Identify inventory control weaknesses.",
  "How can I reduce retail losses?",
  "Review my latest audit findings.",
  "Recommend improvements to cash handling.",
];

export interface AdamsContext {
  userName: string;
  audits: Audit[];
  profile: BusinessProfile | undefined;
  currency: string;
}

const SEV_ORDER = { Critical: 0, High: 1, Moderate: 2, Low: 3 } as const;

function unresolved(audits: Audit[]): Finding[] {
  return audits
    .flatMap((a) => a.findings)
    .filter(isUnresolved)
    .sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity]);
}

function bullets(findings: Finding[], currency: string, max = 4): string {
  return findings
    .slice(0, max)
    .map((f) => `- **${f.title}** (${f.severity}, ${formatMoney(f.exposure, currency)} exposure) — ${f.recommendation}`)
    .join("\n");
}

function areaReply(area: BusinessArea, label: string, ctx: AdamsContext, generic: string[]): string {
  const items = unresolved(ctx.audits).filter((f) => f.category === area);
  const tips = generic.map((t) => `- ${t}`).join("\n");
  if (items.length === 0) {
    return `I could not find any unresolved ${label} findings in your audits, which is a good sign. To keep it that way:\n\n${tips}\n\nA focused ${label} audit will confirm these controls are working in every branch.`;
  }
  return `Your audits show **${items.length} unresolved ${label} ${items.length === 1 ? "finding" : "findings"}** worth ${formatMoney(openExposure(items), ctx.currency)} in exposure:\n\n${bullets(items, ctx.currency)}\n\nBeyond those, these habits make the biggest difference:\n\n${tips}`;
}

export function generateReply(prompt: string, ctx: AdamsContext): string {
  const q = prompt.toLowerCase();
  const business = ctx.profile?.businessName || "your business";
  const open = unresolved(ctx.audits);
  const firstName = ctx.userName.split(" ")[0] ?? ctx.userName;

  if (ctx.audits.length === 0 && /(risk|audit|finding|review)/.test(q)) {
    return `You have no audits on record yet, ${firstName}, so I cannot point to specific findings. Run a **Smart Audit** or create a guided audit and I will be able to analyse the results with you.\n\nIn the meantime, the three areas where retailers lose the most are stock shrinkage, cash handling at the tills and weak receiving controls.`;
  }

  if (/(latest|recent|last).*(audit|finding)|review my/.test(q)) {
    const latest = [...ctx.audits].sort((a, b) => b.date.localeCompare(a.date)).find((a) => a.findings.length > 0);
    if (!latest) return "Your recent audits have no findings recorded yet. Add findings to an audit and I will review them with you.";
    const score = computeRiskScore(latest.findings);
    const pending = latest.findings.filter(isUnresolved);
    return `Your latest audit with findings is **${latest.title}** (${latest.id}). Its risk score is **${score}/100 — ${riskLevel(score)}**, with ${pending.length} of ${latest.findings.length} findings still unresolved.\n\n${pending.length > 0 ? bullets(pending.sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity]), ctx.currency) : "- Every finding in this audit has been resolved or accepted."}\n\nI would deal with the highest severity items first; they carry most of the financial exposure.`;
  }

  if (/inventor|stock|shrink/.test(q)) {
    return areaReply("Inventory", "inventory", ctx, [
      "Count your 50 fastest-moving items every week without showing counters the system quantity.",
      "Let only managers post stock adjustments, each with a reason and a document.",
      "Check expiry dates weekly and mark down short-dated stock early.",
    ]);
  }

  if (/cash|till|pos|refund/.test(q)) {
    return areaReply("Cash & POS", "cash handling", ctx, [
      "Give every cashier their own login so voids and refunds are traceable.",
      "Count and bank cash daily under dual control.",
      "Have a supervisor sign off every till difference on the day it happens.",
    ]);
  }

  if (/procure|supplier|purchas/.test(q)) {
    return areaReply("Procurement", "procurement", ctx, [
      "Match every delivery to a purchase order and the supplier invoice before paying.",
      "Compare quotes from at least three suppliers for your biggest categories.",
      "Reconcile supplier statements every month to catch duplicate payments.",
    ]);
  }

  if (/secur|theft|cctv|camera/.test(q)) {
    return areaReply("Store Security", "security", ctx, [
      "Cover the receiving bay, stockroom and tills with working cameras and keep 30 days of footage.",
      "Split keys and safe codes between two people.",
      "Route staff through one exit with random, recorded bag checks.",
    ]);
  }

  if (/loss|reduce|shrink|prevent/.test(q)) {
    return `Retail losses at ${business} will mostly come from four places. Here is where I would focus:\n\n- **Stock shrinkage** — weekly blind counts on fast movers and strict approval of adjustments.\n- **Till losses** — unique cashier logins, receipt and supervisor approval for refunds, daily cash-up sign-off.\n- **Receiving errors** — no delivery accepted without a purchase order and a counted check.\n- **Physical theft** — camera coverage of the receiving bay and stockroom, plus staff exit checks.\n\n${open.length > 0 ? `Your audits already show ${open.length} unresolved findings worth ${formatMoney(openExposure(open), ctx.currency)}. Closing the top three would remove most of that exposure.` : "You have no unresolved findings at the moment, so the priority is to keep these controls running consistently."}`;
  }

  if (/risk|analys|analyz|overview|weak/.test(q)) {
    if (open.length === 0) {
      return `Good news, ${firstName}: there are no unresolved findings across your ${ctx.audits.length} audits. I would schedule a fresh Smart Audit to confirm nothing has changed since the last review.`;
    }
    const byArea = new Map<string, number>();
    for (const f of open) byArea.set(f.category, (byArea.get(f.category) ?? 0) + f.exposure);
    const areas = [...byArea.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([area, value]) => `- **${area}** — ${formatMoney(value, ctx.currency)} exposure`)
      .join("\n");
    const critical = open.filter((f) => f.severity === "Critical" || f.severity === "High").length;
    return `Here is the current risk picture for ${business}, based on ${ctx.audits.length} audits.\n\nYou have **${open.length} unresolved findings**, ${critical} of them critical or high priority, with a combined exposure of **${formatMoney(openExposure(open), ctx.currency)}**.\n\nExposure by business area:\n\n${areas}\n\nYour most urgent items:\n\n${bullets(open, ctx.currency, 3)}`;
  }

  return `I can help with that. To give you something specific for ${business}, tell me which area you want to look at — inventory, cash handling, procurement or store security — or ask me to review your latest audit.\n\nThis is a demonstration reply: once ADAMS is connected to a live AI provider it will answer open questions like this one in full.`;
}

export function titleFromPrompt(prompt: string): string {
  const clean = prompt.trim().replace(/\s+/g, " ");
  return clean.length > 46 ? `${clean.slice(0, 46)}…` : clean;
}
