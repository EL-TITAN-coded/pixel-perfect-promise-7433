// Domain types shared by the whole frontend. These mirror the records the future
// PHP/MySQL API is expected to return, so screens never depend on demo-only shapes.

export type Role = "retailer" | "admin";
export type UserStatus = "active" | "suspended";

export interface User {
  id: string;
  name: string;
  email: string;
  /** Demo only: replaced by server-side password hashing once the API exists. */
  password: string;
  role: Role;
  status: UserStatus;
  registeredAt: string;
  credits: number;
  freeMessagesUsed: number;
}

export const AUDIT_TYPES = [
  "Smart Audit (AI)",
  "Guided Audit",
  "Inventory Control",
  "Cash & POS",
  "Procurement",
  "Store Security",
  "General Review",
] as const;
export type AuditType = (typeof AUDIT_TYPES)[number];

export const AUDIT_STATUSES = ["Draft", "In Progress", "Completed"] as const;
export type AuditStatus = (typeof AUDIT_STATUSES)[number];

export const SEVERITIES = ["Low", "Moderate", "High", "Critical"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const FINDING_STATUSES = ["Open", "In Progress", "Resolved", "Risk Accepted"] as const;
export type FindingStatus = (typeof FINDING_STATUSES)[number];

export const BUSINESS_AREAS = [
  "Inventory",
  "Cash & POS",
  "Procurement",
  "Store Security",
  "Staffing",
  "Compliance",
] as const;
export type BusinessArea = (typeof BUSINESS_AREAS)[number];

export interface Finding {
  id: string;
  title: string;
  category: BusinessArea;
  description: string;
  evidence: string;
  severity: Severity;
  recommendation: string;
  exposure: number;
  status: FindingStatus;
}

export interface AuditEvent {
  id: string;
  at: string;
  text: string;
}

export interface Audit {
  id: string;
  ownerId: string;
  businessName: string;
  title: string;
  type: AuditType;
  date: string;
  status: AuditStatus;
  scope: string;
  notes: string;
  summary: string;
  recommendations: string[];
  findings: Finding[];
  history: AuditEvent[];
  files: string[];
}

export interface BusinessProfile {
  businessName: string;
  sector: string;
  products: string;
  branchCount: string;
  employeeCount: string;
  salesPatterns: string;
  inventorySystem: string;
  posSystem: string;
  cashControls: string;
  procurementControls: string;
  securityControls: string;
  auditPractices: string;
  concerns: string[];
  auditGoals: string;
  completed: boolean;
  updatedAt: string | null;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: string;
}

export interface Conversation {
  id: string;
  ownerId: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export type HealthStatus = "Healthy" | "Degraded" | "Down" | "Untested";

export interface AIProvider {
  id: string;
  name: string;
  endpoint: string;
  model: string;
  apiKey: string;
  priority: number;
  timeout: number;
  enabled: boolean;
  health: HealthStatus;
  lastSuccess: string | null;
  lastError: string | null;
  requests30d: number;
}

export interface PaymentSettings {
  paymentsEnabled: boolean;
  requirePaymentForChat: boolean;
  freeAllowance: number;
  bundleSize: number;
  bundlePrice: number;
  currency: string;
}

export type PaymentStatus = "Successful" | "Pending" | "Failed";

export interface PaymentRecord {
  id: string;
  reference: string;
  userId: string;
  gateway: string;
  amount: number;
  credits: number;
  status: PaymentStatus;
  date: string;
}

export interface ActivityItem {
  id: string;
  at: string;
  text: string;
  kind: "user" | "audit" | "ai" | "payment" | "system";
}

export interface AppState {
  sessionUserId: string | null;
  users: User[];
  audits: Audit[];
  profiles: Record<string, BusinessProfile>;
  conversations: Conversation[];
  providers: AIProvider[];
  paymentSettings: PaymentSettings;
  payments: PaymentRecord[];
  activity: ActivityItem[];
  readNotifications: string[];
  auditSeq: number;
}
