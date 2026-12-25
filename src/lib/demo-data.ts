// Demonstration data. Everything here is sample content that the future PHP/MySQL
// API will replace; no screen imports this file directly except through the store.
import type {
  AIProvider,
  ActivityItem,
  AppState,
  Audit,
  AuditStatus,
  AuditType,
  BusinessArea,
  BusinessProfile,
  Finding,
  FindingStatus,
  PaymentRecord,
  Severity,
  User,
} from "./types";

export interface FindingTemplate {
  title: string;
  category: BusinessArea;
  severity: Severity;
  exposure: number;
  description: string;
  evidence: string;
  recommendation: string;
}

export const FINDING_POOL: FindingTemplate[] = [
  {
    title: "Stock variance above tolerance in fast-moving lines",
    category: "Inventory",
    severity: "Critical",
    exposure: 2850000,
    description:
      "Cycle counts on beverages and personal care show a 6.8% shortfall against system stock, well above the 1.5% tolerance.",
    evidence: "Cycle count sheets for aisles 3–7; system stock report exported the same day.",
    recommendation:
      "Run weekly blind counts on the top 50 SKUs, investigate variances above 2% within 48 hours and restrict stock adjustments to the store manager.",
  },
  {
    title: "Goods received without matching purchase orders",
    category: "Procurement",
    severity: "High",
    exposure: 1240000,
    description:
      "14 of 60 sampled deliveries were received without an approved purchase order, so quantities and prices could not be verified.",
    evidence: "Goods received notes GRN-2211 to GRN-2270 compared against the purchase order register.",
    recommendation:
      "Enforce three-way matching (order, delivery note, invoice) before stock is accepted and paid for.",
  },
  {
    title: "Cashiers sharing POS login credentials",
    category: "Cash & POS",
    severity: "High",
    exposure: 780000,
    description:
      "Two tills were operated by several cashiers under a single login, so voids and refunds cannot be traced to a person.",
    evidence: "POS user activity log; shift roster for the review period.",
    recommendation:
      "Issue a unique login to every cashier, require a PIN at each shift change and review the void report daily.",
  },
  {
    title: "Daily cash-up differences not investigated",
    category: "Cash & POS",
    severity: "Moderate",
    exposure: 410000,
    description:
      "Till shortages were recorded on 11 days in the month, with no sign-off or explanation from a supervisor.",
    evidence: "Daily cash reconciliation sheets; bank deposit slips.",
    recommendation:
      "Introduce a supervisor sign-off for every variance and escalate repeat shortages on the same till.",
  },
  {
    title: "CCTV blind spots at receiving bay and stockroom",
    category: "Store Security",
    severity: "High",
    exposure: 950000,
    description:
      "Neither the receiving bay door nor the high-value stockroom cage is covered by a working camera.",
    evidence: "Camera coverage walk-through; DVR channel list showing two offline channels.",
    recommendation:
      "Repair the offline cameras, add coverage of the receiving door and keep 30 days of footage.",
  },
  {
    title: "Expired products found on shelves",
    category: "Inventory",
    severity: "Moderate",
    exposure: 320000,
    description:
      "37 expired or short-dated items were on sale across dairy and packaged foods.",
    evidence: "Shelf inspection photos; expiry log last updated five weeks earlier.",
    recommendation:
      "Adopt first-expiry-first-out shelving, check dates weekly and mark down stock 14 days before expiry.",
  },
  {
    title: "Single supplier dependency without price comparison",
    category: "Procurement",
    severity: "Moderate",
    exposure: 560000,
    description:
      "Three high-volume categories are bought from one supplier with no competing quotes in the past year.",
    evidence: "Supplier spend analysis; absence of quotation files.",
    recommendation:
      "Collect at least three quotes each quarter for the top categories and keep the comparison on file.",
  },
  {
    title: "Refunds processed without receipts or approval",
    category: "Cash & POS",
    severity: "Critical",
    exposure: 1680000,
    description:
      "Refunds worth 4.1% of sales were issued without the original receipt or a supervisor override.",
    evidence: "POS refund report; 22 refund slips with no attached receipt.",
    recommendation:
      "Require the original receipt and a supervisor PIN for every refund and review refund totals per cashier weekly.",
  },
  {
    title: "No bag checks or exit controls for staff",
    category: "Store Security",
    severity: "Moderate",
    exposure: 290000,
    description:
      "Staff leave through the receiving area without any bag check and personal items are kept on the shop floor.",
    evidence: "Observation at closing time on three days; no staff exit register.",
    recommendation:
      "Provide lockers, route staff through one exit and carry out random, recorded bag checks.",
  },
  {
    title: "Stock adjustments posted without approval",
    category: "Inventory",
    severity: "High",
    exposure: 870000,
    description:
      "Write-offs and negative adjustments were posted by stock clerks with no second approval.",
    evidence: "Inventory adjustment journal for the quarter; user permission list.",
    recommendation:
      "Limit adjustment rights to managers and require a reason code and supporting document for each entry.",
  },
  {
    title: "Staff rota gaps during peak trading hours",
    category: "Staffing",
    severity: "Low",
    exposure: 120000,
    description:
      "On weekends between 4pm and 8pm the shop floor runs with one attendant fewer than the plan.",
    evidence: "Rota for six weekends compared with hourly sales.",
    recommendation: "Re-balance the rota around hourly sales and add a floating attendant at weekends.",
  },
  {
    title: "Price overrides at the till not reviewed",
    category: "Cash & POS",
    severity: "Moderate",
    exposure: 350000,
    description:
      "Manual price overrides are allowed for all cashiers and the override report is never reviewed.",
    evidence: "POS override report showing 312 overrides in 30 days.",
    recommendation:
      "Restrict overrides to supervisors and review the override report every week.",
  },
  {
    title: "Tax and licence renewals tracked informally",
    category: "Compliance",
    severity: "Low",
    exposure: 180000,
    description:
      "Renewal dates for business premises permits and regulatory registrations are kept in a personal notebook.",
    evidence: "Interview with the store manager; one permit expired 19 days ago.",
    recommendation:
      "Keep a shared compliance calendar with reminders 60 and 30 days before each renewal.",
  },
  {
    title: "Supplier invoices paid twice",
    category: "Procurement",
    severity: "High",
    exposure: 690000,
    description: "Three invoices from two suppliers were paid twice within the same quarter.",
    evidence: "Payment ledger; duplicate invoice numbers INV-8841, INV-8902 and INV-9017.",
    recommendation:
      "Block duplicate invoice numbers in the accounting system and reconcile supplier statements monthly.",
  },
  {
    title: "Safe keys and codes held by one person",
    category: "Store Security",
    severity: "Moderate",
    exposure: 440000,
    description:
      "One supervisor holds both the safe key and the code, and cash is counted alone.",
    evidence: "Key register; observation of end-of-day cash-up.",
    recommendation:
      "Split key and code between two people and count cash under dual control.",
  },
  {
    title: "No documented training on loss prevention",
    category: "Staffing",
    severity: "Low",
    exposure: 90000,
    description:
      "New staff receive no induction on shrinkage, till procedures or reporting suspicious activity.",
    evidence: "Training records for the last eight hires.",
    recommendation: "Add a one-hour loss prevention induction and a yearly refresher.",
  },
  {
    title: "Damaged goods not recorded or returned to supplier",
    category: "Inventory",
    severity: "Low",
    exposure: 150000,
    description:
      "Damaged stock is stored in an open area with no log, so supplier credits are not claimed.",
    evidence: "Photos of the damaged goods area; no credit notes received in three months.",
    recommendation:
      "Log damaged goods daily, lock the holding area and claim supplier credits every month.",
  },
  {
    title: "Bank deposits delayed beyond two days",
    category: "Cash & POS",
    severity: "High",
    exposure: 1100000,
    description:
      "Cash takings are held on the premises for up to five days before being banked.",
    evidence: "Deposit slips compared with daily sales totals.",
    recommendation:
      "Bank cash daily or use a cash collection service, and reconcile deposits to sales every morning.",
  },
];

function pick(index: number): FindingTemplate {
  const t = FINDING_POOL[index];
  if (!t) throw new Error(`Missing finding template ${index}`);
  return t;
}

function f(id: string, index: number, status: FindingStatus): Finding {
  return { id, ...pick(index), status };
}

export const DEMO_RETAILER_ID = "usr_retailer";
export const DEMO_ADMIN_ID = "usr_admin";
export const DEMO_RETAILER = { email: "retailer@retailprotect.demo", password: "Retail123" };
export const DEMO_ADMIN = { email: "admin@retailprotect.demo", password: "Admin1234" };

const users: User[] = [
  { id: DEMO_RETAILER_ID, name: "Amara Okonkwo", email: DEMO_RETAILER.email, password: DEMO_RETAILER.password, role: "retailer", status: "active", registeredAt: "2026-03-14T09:20:00Z", credits: 40, freeMessagesUsed: 3 },
  { id: DEMO_ADMIN_ID, name: "David Mensah", email: DEMO_ADMIN.email, password: DEMO_ADMIN.password, role: "admin", status: "active", registeredAt: "2026-01-05T08:00:00Z", credits: 0, freeMessagesUsed: 0 },
  { id: "usr_03", name: "Chidi Nwosu", email: "chidi@primemart.example", password: "", role: "retailer", status: "active", registeredAt: "2026-04-02T11:05:00Z", credits: 120, freeMessagesUsed: 10 },
  { id: "usr_04", name: "Fatima Bello", email: "fatima@bellopharmacy.example", password: "", role: "retailer", status: "active", registeredAt: "2026-05-19T14:40:00Z", credits: 15, freeMessagesUsed: 10 },
  { id: "usr_05", name: "Kwame Asante", email: "kwame@asantestores.example", password: "", role: "retailer", status: "suspended", registeredAt: "2026-06-08T10:12:00Z", credits: 0, freeMessagesUsed: 7 },
  { id: "usr_06", name: "Ngozi Eze", email: "ngozi@ezefashion.example", password: "", role: "retailer", status: "active", registeredAt: "2026-07-21T16:30:00Z", credits: 60, freeMessagesUsed: 10 },
  { id: "usr_07", name: "Tunde Bakare", email: "tunde@bakareelectronics.example", password: "", role: "retailer", status: "active", registeredAt: "2026-08-03T09:45:00Z", credits: 0, freeMessagesUsed: 4 },
  { id: "usr_08", name: "Aisha Suleiman", email: "aisha@suleimangrocers.example", password: "", role: "retailer", status: "active", registeredAt: "2026-08-27T13:15:00Z", credits: 200, freeMessagesUsed: 10 },
  { id: "usr_09", name: "Grace Adeyemi", email: "grace@retailprotect.demo", password: "", role: "admin", status: "active", registeredAt: "2026-02-11T08:30:00Z", credits: 0, freeMessagesUsed: 0 },
  { id: "usr_10", name: "Samuel Otieno", email: "samuel@otienohardware.example", password: "", role: "retailer", status: "suspended", registeredAt: "2026-09-15T12:00:00Z", credits: 5, freeMessagesUsed: 10 },
  { id: "usr_11", name: "Zainab Yusuf", email: "zainab@yusufcosmetics.example", password: "", role: "retailer", status: "active", registeredAt: "2026-10-09T15:25:00Z", credits: 30, freeMessagesUsed: 2 },
  { id: "usr_12", name: "Peter Obi-Jones", email: "peter@cornerbasket.example", password: "", role: "retailer", status: "active", registeredAt: "2026-11-02T10:50:00Z", credits: 0, freeMessagesUsed: 1 },
  { id: "usr_13", name: "Lerato Dlamini", email: "lerato@dlaminiwholesale.example", password: "", role: "retailer", status: "active", registeredAt: "2026-11-28T09:10:00Z", credits: 80, freeMessagesUsed: 9 },
  { id: "usr_14", name: "Ibrahim Musa", email: "ibrahim@musaminimart.example", password: "", role: "retailer", status: "active", registeredAt: "2026-12-12T17:05:00Z", credits: 0, freeMessagesUsed: 0 },
];

const BUSINESS_BY_USER: Record<string, string> = {
  [DEMO_RETAILER_ID]: "Greenfield Supermarkets",
  usr_03: "PrimeMart Stores",
  usr_04: "Bello Pharmacy",
  usr_06: "Eze Fashion House",
  usr_07: "Bakare Electronics",
  usr_08: "Suleiman Grocers",
  usr_11: "Yusuf Cosmetics",
  usr_13: "Dlamini Wholesale",
};

interface AuditSeed {
  id: string;
  ownerId: string;
  title: string;
  type: AuditType;
  date: string;
  status: AuditStatus;
  scope: string;
  findings: [number, FindingStatus][];
}

const SUMMARY_BY_TYPE: Record<AuditType, string> = {
  "Smart Audit (AI)":
    "Demonstration analysis covering stock, cash handling and supplier controls across the selected branches.",
  "Guided Audit": "Step-by-step review of core store controls completed with the branch manager.",
  "Inventory Control": "Review of stock counting, adjustments, expiry management and shrinkage.",
  "Cash & POS": "Review of till operation, refunds, cash-up and banking procedures.",
  Procurement: "Review of ordering, receiving, supplier management and invoice payment.",
  "Store Security": "Review of physical security, camera coverage, access and staff exit controls.",
  "General Review": "Broad review of day-to-day store operations and compliance.",
};

const auditSeeds: AuditSeed[] = [
  { id: "AUD-1012", ownerId: DEMO_RETAILER_ID, title: "December stock and shrinkage review", type: "Inventory Control", date: "2026-12-18T09:00:00Z", status: "In Progress", scope: "Lekki and Ikeja branches — fast-moving consumer goods, dairy and personal care.", findings: [[0, "Open"], [9, "In Progress"], [5, "Open"]] },
  { id: "AUD-1011", ownerId: DEMO_RETAILER_ID, title: "Q4 Smart Audit — all branches", type: "Smart Audit (AI)", date: "2026-12-04T10:30:00Z", status: "Completed", scope: "All four branches — inventory, cash handling, procurement and security.", findings: [[7, "Open"], [1, "In Progress"], [4, "Open"], [3, "Resolved"], [12, "Risk Accepted"]] },
  { id: "AUD-1010", ownerId: DEMO_RETAILER_ID, title: "Till and refund controls check", type: "Cash & POS", date: "2026-11-20T08:45:00Z", status: "Completed", scope: "Front-end tills at the Ikeja flagship branch.", findings: [[2, "Resolved"], [11, "Open"], [17, "In Progress"]] },
  { id: "AUD-1009", ownerId: DEMO_RETAILER_ID, title: "Supplier and purchasing review", type: "Procurement", date: "2026-11-05T11:00:00Z", status: "Completed", scope: "Head office purchasing for all branches.", findings: [[13, "Resolved"], [6, "Open"]] },
  { id: "AUD-1008", ownerId: DEMO_RETAILER_ID, title: "Store security walk-through", type: "Store Security", date: "2026-10-16T14:00:00Z", status: "Completed", scope: "Surulere branch — receiving bay, stockroom and exits.", findings: [[14, "Resolved"], [8, "Open"]] },
  { id: "AUD-1007", ownerId: DEMO_RETAILER_ID, title: "New branch readiness review", type: "Guided Audit", date: "2026-09-24T09:30:00Z", status: "Completed", scope: "Ajah branch before opening.", findings: [[15, "Resolved"], [10, "Resolved"]] },
  { id: "AUD-1006", ownerId: DEMO_RETAILER_ID, title: "Mid-year general review", type: "General Review", date: "2026-08-12T10:00:00Z", status: "Completed", scope: "All branches — operations and compliance.", findings: [[16, "Resolved"], [12, "Resolved"], [3, "Resolved"]] },
  { id: "AUD-1005", ownerId: DEMO_RETAILER_ID, title: "Q3 Smart Audit — Ikeja", type: "Smart Audit (AI)", date: "2026-07-22T13:20:00Z", status: "Completed", scope: "Ikeja flagship branch.", findings: [[0, "Resolved"], [17, "Resolved"], [9, "Resolved"], [5, "Risk Accepted"]] },
  { id: "AUD-1013", ownerId: DEMO_RETAILER_ID, title: "January procurement plan check", type: "Procurement", date: "2026-12-22T09:00:00Z", status: "Draft", scope: "Purchasing plan for the first quarter.", findings: [] },
  { id: "AUD-0981", ownerId: "usr_03", title: "Weekend cash handling review", type: "Cash & POS", date: "2026-12-15T10:00:00Z", status: "Completed", scope: "Main branch tills.", findings: [[7, "Open"], [3, "Open"]] },
  { id: "AUD-0975", ownerId: "usr_04", title: "Controlled stock audit", type: "Inventory Control", date: "2026-12-10T09:00:00Z", status: "In Progress", scope: "Dispensary and stockroom.", findings: [[0, "Open"], [5, "In Progress"]] },
  { id: "AUD-0968", ownerId: "usr_06", title: "Boutique security review", type: "Store Security", date: "2026-11-30T15:00:00Z", status: "Completed", scope: "Flagship boutique.", findings: [[4, "Resolved"], [8, "Open"]] },
  { id: "AUD-0960", ownerId: "usr_08", title: "Smart Audit — wholesale arm", type: "Smart Audit (AI)", date: "2026-11-18T11:30:00Z", status: "Completed", scope: "Wholesale warehouse and cash office.", findings: [[1, "Open"], [13, "Open"], [17, "In Progress"]] },
  { id: "AUD-0954", ownerId: "usr_07", title: "Supplier onboarding check", type: "Procurement", date: "2026-11-02T10:00:00Z", status: "Draft", scope: "New suppliers for the year-end season.", findings: [] },
  { id: "AUD-0949", ownerId: "usr_13", title: "Warehouse general review", type: "General Review", date: "2026-10-21T09:00:00Z", status: "Completed", scope: "Central warehouse.", findings: [[9, "Resolved"], [16, "Open"], [10, "Open"]] },
  { id: "AUD-0941", ownerId: "usr_11", title: "Guided store controls review", type: "Guided Audit", date: "2026-10-05T12:00:00Z", status: "In Progress", scope: "Mall outlet.", findings: [[2, "Open"]] },
];

function buildAudit(s: AuditSeed): Audit {
  const findings = s.findings.map(([index, status], i) => f(`${s.id}-F${i + 1}`, index, status));
  const history = [{ id: `${s.id}-H1`, at: s.date, text: "Audit created" }];
  if (findings.length > 0) {
    history.push({ id: `${s.id}-H2`, at: s.date, text: `${findings.length} findings recorded` });
  }
  if (s.status === "Completed") {
    history.push({ id: `${s.id}-H3`, at: s.date, text: "Audit marked as completed" });
  }
  return {
    id: s.id,
    ownerId: s.ownerId,
    businessName: BUSINESS_BY_USER[s.ownerId] ?? "Unnamed business",
    title: s.title,
    type: s.type,
    date: s.date,
    status: s.status,
    scope: s.scope,
    notes:
      s.status === "Draft"
        ? ""
        : "Branch managers were briefed on the findings. Follow-up visit to confirm corrective actions is planned within 30 days.",
    summary: SUMMARY_BY_TYPE[s.type],
    recommendations: Array.from(new Set(findings.map((x) => x.recommendation))).slice(0, 4),
    findings,
    history,
    files: s.type === "Smart Audit (AI)" ? ["stock-report.xlsx", "pos-sales-export.csv"] : [],
  };
}

export const EMPTY_PROFILE: BusinessProfile = {
  businessName: "",
  sector: "",
  products: "",
  branchCount: "",
  employeeCount: "",
  salesPatterns: "",
  inventorySystem: "",
  posSystem: "",
  cashControls: "",
  procurementControls: "",
  securityControls: "",
  auditPractices: "",
  concerns: [],
  auditGoals: "",
  completed: false,
  updatedAt: null,
};

const retailerProfile: BusinessProfile = {
  businessName: "Greenfield Supermarkets",
  sector: "Supermarket / Grocery",
  products: "Groceries, fresh produce, household goods, personal care and beverages.",
  branchCount: "4",
  employeeCount: "86",
  salesPatterns: "Busiest at weekends and month-end; roughly 70% card and transfer, 30% cash.",
  inventorySystem: "Barcode-based stock system with monthly full counts",
  posSystem: "Cloud POS linked to accounting software",
  cashControls: "Daily cash-up by supervisors, banking three times a week.",
  procurementControls: "Purchase orders raised at head office; receiving done at each branch.",
  securityControls: "",
  auditPractices: "",
  concerns: ["Stock shrinkage", "Cash handling"],
  auditGoals: "",
  completed: false,
  updatedAt: "2026-12-01T10:00:00Z",
};

const providers: AIProvider[] = [
  { id: "prv_1", name: "Primary language model", endpoint: "https://api.primary-llm.example/v1/chat/completions", model: "retail-analyst-large", apiKey: "sk-demo-primary-0000000000004f2a", priority: 1, timeout: 30, enabled: true, health: "Healthy", lastSuccess: "2026-12-25T14:52:00Z", lastError: null, requests30d: 8420 },
  { id: "prv_2", name: "Fallback language model", endpoint: "https://api.fallback-llm.example/v1/messages", model: "assistant-medium", apiKey: "sk-demo-fallback-000000000000c91d", priority: 2, timeout: 45, enabled: true, health: "Degraded", lastSuccess: "2026-12-25T11:07:00Z", lastError: "Timeout after 45s (2026-12-25 13:41)", requests30d: 2130 },
  { id: "prv_3", name: "Document analysis model", endpoint: "https://api.docs-llm.example/v1/analyze", model: "doc-vision-2", apiKey: "sk-demo-docs-00000000000000007be0", priority: 3, timeout: 60, enabled: false, health: "Down", lastSuccess: "2026-12-19T08:15:00Z", lastError: "401 Unauthorized — API key rejected", requests30d: 310 },
];

const payments: PaymentRecord[] = [
  { id: "pay_1", reference: "RP-PAY-20261223-0412", userId: "usr_08", gateway: "Paystack", amount: 10000, credits: 100, status: "Successful", date: "2026-12-23T12:14:00Z" },
  { id: "pay_2", reference: "RP-PAY-20261221-0398", userId: DEMO_RETAILER_ID, gateway: "Paystack", amount: 5000, credits: 50, status: "Successful", date: "2026-12-21T09:02:00Z" },
  { id: "pay_3", reference: "RP-PAY-20261219-0377", userId: "usr_07", gateway: "Flutterwave", amount: 5000, credits: 50, status: "Failed", date: "2026-12-19T17:40:00Z" },
  { id: "pay_4", reference: "RP-PAY-20261216-0351", userId: "usr_03", gateway: "Paystack", amount: 15000, credits: 150, status: "Successful", date: "2026-12-16T10:28:00Z" },
  { id: "pay_5", reference: "RP-PAY-20261214-0340", userId: "usr_13", gateway: "Flutterwave", amount: 10000, credits: 100, status: "Pending", date: "2026-12-14T15:55:00Z" },
  { id: "pay_6", reference: "RP-PAY-20261209-0312", userId: "usr_06", gateway: "Paystack", amount: 5000, credits: 50, status: "Successful", date: "2026-12-09T08:19:00Z" },
  { id: "pay_7", reference: "RP-PAY-20261202-0288", userId: "usr_11", gateway: "Paystack", amount: 5000, credits: 50, status: "Successful", date: "2026-12-02T13:33:00Z" },
  { id: "pay_8", reference: "RP-PAY-20261118-0231", userId: DEMO_RETAILER_ID, gateway: "Flutterwave", amount: 5000, credits: 50, status: "Failed", date: "2026-11-18T11:47:00Z" },
  { id: "pay_9", reference: "RP-PAY-20261104-0190", userId: DEMO_RETAILER_ID, gateway: "Paystack", amount: 10000, credits: 100, status: "Successful", date: "2026-11-04T16:05:00Z" },
];

const activity: ActivityItem[] = [
  { id: "act_1", at: "2026-12-25T14:10:00Z", text: "Fallback language model reported slow responses", kind: "ai" },
  { id: "act_2", at: "2026-12-23T12:14:00Z", text: "Aisha Suleiman bought 100 credits", kind: "payment" },
  { id: "act_3", at: "2026-12-22T09:00:00Z", text: "Amara Okonkwo created audit AUD-1013", kind: "audit" },
  { id: "act_4", at: "2026-12-19T17:40:00Z", text: "Payment by Tunde Bakare failed at the gateway", kind: "payment" },
  { id: "act_5", at: "2026-12-18T09:00:00Z", text: "Amara Okonkwo started audit AUD-1012", kind: "audit" },
  { id: "act_6", at: "2026-12-12T17:05:00Z", text: "Ibrahim Musa registered an account", kind: "user" },
  { id: "act_7", at: "2026-12-10T09:30:00Z", text: "Samuel Otieno's account was suspended", kind: "user" },
];

export function createSeedState(): AppState {
  return {
    sessionUserId: null,
    users: users.map((u) => ({ ...u })),
    audits: auditSeeds.map(buildAudit),
    profiles: { [DEMO_RETAILER_ID]: { ...retailerProfile } },
    conversations: [
      {
        id: "cnv_seed_1",
        ownerId: DEMO_RETAILER_ID,
        title: "Reducing refund abuse at the tills",
        updatedAt: "2026-12-20T15:42:00Z",
        messages: [
          { id: "m1", role: "user", text: "How do I stop refund abuse at my tills?", at: "2026-12-20T15:41:00Z" },
          {
            id: "m2",
            role: "assistant",
            text: "Refund abuse usually comes down to three gaps: no receipt requirement, no supervisor approval and no review of refund totals.\n\n- **Require the original receipt** for every refund, with no exceptions at the till.\n- **Add a supervisor PIN** so a cashier can never approve their own refund.\n- **Review refunds per cashier weekly** and look for anyone well above the store average.\n\nYour Q4 Smart Audit flagged refunds without receipts as a critical finding, so I would start there.",
            at: "2026-12-20T15:42:00Z",
          },
        ],
      },
    ],
    providers: providers.map((p) => ({ ...p })),
    paymentSettings: {
      paymentsEnabled: true,
      requirePaymentForChat: true,
      freeAllowance: 10,
      bundleSize: 50,
      bundlePrice: 5000,
      currency: "NGN",
    },
    payments: payments.map((p) => ({ ...p })),
    activity: activity.map((a) => ({ ...a })),
    readNotifications: [],
    auditSeq: 1014,
  };
}

/** Demonstration AI usage for the admin charts (requests per day, last 14 days). */
export const AI_USAGE_SERIES = [
  { day: "12 Dec", audits: 14, chats: 212 },
  { day: "13 Dec", audits: 9, chats: 168 },
  { day: "14 Dec", audits: 18, chats: 241 },
  { day: "15 Dec", audits: 22, chats: 305 },
  { day: "16 Dec", audits: 19, chats: 288 },
  { day: "17 Dec", audits: 25, chats: 332 },
  { day: "18 Dec", audits: 21, chats: 297 },
  { day: "19 Dec", audits: 12, chats: 190 },
  { day: "20 Dec", audits: 10, chats: 174 },
  { day: "21 Dec", audits: 24, chats: 318 },
  { day: "22 Dec", audits: 28, chats: 356 },
  { day: "23 Dec", audits: 26, chats: 341 },
  { day: "24 Dec", audits: 17, chats: 226 },
  { day: "25 Dec", audits: 8, chats: 121 },
];

export const SYSTEM_CHECKS = [
  { id: "db", name: "Database connection", detail: "MySQL 8.0 — connected in 12 ms", status: "Operational" as const, group: "Database" },
  { id: "schema", name: "Database schema", detail: "24 of 24 tables present, migrations up to date", status: "Operational" as const, group: "Database" },
  { id: "php", name: "PHP version", detail: "PHP 8.3.14 (8.3 or newer required)", status: "Operational" as const, group: "Server" },
  { id: "ext", name: "Required PHP extensions", detail: "pdo_mysql, mbstring, curl, json, openssl loaded — gd missing", status: "Warning" as const, group: "Server" },
  { id: "storage", name: "Storage folder", detail: "/storage/uploads is writable — 71% of disk used", status: "Operational" as const, group: "Server" },
  { id: "ai", name: "AI provider status", detail: "1 healthy, 1 degraded, 1 disabled provider", status: "Warning" as const, group: "Integrations" },
  { id: "pay", name: "Payment gateway status", detail: "Secondary gateway webhook has not responded since 19 Dec", status: "Failed" as const, group: "Integrations" },
];
