// Single data-access layer for the app. Screens read state and call the actions
// below; nothing else touches demo data or browser storage. When the PHP/MySQL API
// is ready, each action becomes a request to it and the screens stay unchanged.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { createSeedState, EMPTY_PROFILE } from "./demo-data";
import { newId, todayIso } from "./format";
import type {
  AIProvider,
  ActivityItem,
  AppState,
  Audit,
  AuditStatus,
  AuditType,
  BusinessProfile,
  ChatMessage,
  Finding,
  PaymentSettings,
  User,
} from "./types";

const STATE_KEY = "retail-protect-demo-v1";
const SESSION_KEY = "retail-protect-session";

export type Result = { ok: true } | { ok: false; error: string };

export interface AuditInput {
  title: string;
  type: AuditType;
  date: string;
  status: AuditStatus;
  scope: string;
  notes: string;
  summary?: string;
  recommendations?: string[];
  findings?: Finding[];
  files?: string[];
}

export type FindingInput = Omit<Finding, "id"> & { id?: string };
export type ProviderInput = Omit<AIProvider, "id" | "health" | "lastSuccess" | "lastError" | "requests30d"> & {
  id?: string;
};

interface StoreValue {
  ready: boolean;
  state: AppState;
  currentUser: User | null;
  login: (email: string, password: string, remember: boolean) => Result;
  register: (name: string, email: string, password: string) => Result;
  logout: () => void;
  updateAccount: (patch: { name: string; email: string }) => Result;
  changePassword: (current: string, next: string) => Result;
  createAudit: (input: AuditInput) => string;
  updateAudit: (id: string, patch: Partial<AuditInput>, event?: string) => void;
  deleteAudit: (id: string) => void;
  saveFinding: (auditId: string, input: FindingInput) => void;
  deleteFinding: (auditId: string, findingId: string) => void;
  saveProfile: (profile: BusinessProfile) => void;
  createConversation: (title: string) => string;
  appendMessage: (conversationId: string, message: Omit<ChatMessage, "id" | "at">) => void;
  deleteConversation: (id: string) => void;
  recordChatUsage: (mode: "free" | "credit" | "unlimited") => void;
  updateUser: (id: string, patch: Partial<Pick<User, "name" | "email" | "role" | "status" | "credits">>, activity?: string) => Result;
  saveProvider: (input: ProviderInput) => void;
  deleteProvider: (id: string) => void;
  updatePaymentSettings: (patch: Partial<PaymentSettings>) => void;
  markNotificationsRead: (ids: string[]) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

function withActivity(state: AppState, text: string, kind: ActivityItem["kind"]): AppState {
  return {
    ...state,
    activity: [{ id: newId("act"), at: todayIso(), text, kind }, ...state.activity].slice(0, 40),
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => createSeedState());
  const [ready, setReady] = useState(false);
  const ref = useRef(state);

  const mutate = useCallback((fn: (s: AppState) => AppState) => {
    ref.current = fn(ref.current);
    setState(ref.current);
  }, []);

  // Browser storage is only read after mount so server and first client render match.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STATE_KEY);
      const base: AppState = raw ? { ...createSeedState(), ...(JSON.parse(raw) as Partial<AppState>) } : createSeedState();
      const session = window.localStorage.getItem(SESSION_KEY) ?? window.sessionStorage.getItem(SESSION_KEY);
      const user = base.users.find((u) => u.id === session && u.status === "active");
      ref.current = { ...base, sessionUserId: user ? user.id : null };
    } catch {
      ref.current = createSeedState();
    }
    setState(ref.current);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      const { sessionUserId: _session, ...rest } = state;
      window.localStorage.setItem(STATE_KEY, JSON.stringify(rest));
    } catch {
      // Storage full or unavailable: the app keeps working in memory.
    }
  }, [state, ready]);

  const value = useMemo<StoreValue>(() => {
    const me = () => ref.current.users.find((u) => u.id === ref.current.sessionUserId) ?? null;

    const setSession = (id: string | null, remember: boolean) => {
      try {
        window.localStorage.removeItem(SESSION_KEY);
        window.sessionStorage.removeItem(SESSION_KEY);
        if (id) (remember ? window.localStorage : window.sessionStorage).setItem(SESSION_KEY, id);
      } catch {
        // ignore
      }
      mutate((s) => ({ ...s, sessionUserId: id }));
    };

    const touchAudit = (s: AppState, id: string, fn: (a: Audit) => Audit, event?: string): AppState => ({
      ...s,
      audits: s.audits.map((a) => {
        if (a.id !== id) return a;
        const next = fn(a);
        return event
          ? { ...next, history: [...next.history, { id: newId("evt"), at: todayIso(), text: event }] }
          : next;
      }),
    });

    return {
      ready,
      state,
      currentUser: state.users.find((u) => u.id === state.sessionUserId) ?? null,

      login(email, password, remember) {
        const user = ref.current.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
        if (!user || !user.password || user.password !== password)
          return { ok: false, error: "The email or password is incorrect." };
        if (user.status === "suspended")
          return { ok: false, error: "This account has been suspended. Contact your administrator." };
        setSession(user.id, remember);
        return { ok: true };
      },

      register(name, email, password) {
        const clean = email.trim().toLowerCase();
        if (ref.current.users.some((u) => u.email.toLowerCase() === clean))
          return { ok: false, error: "An account with this email already exists." };
        const user: User = {
          id: newId("usr"),
          name: name.trim(),
          email: clean,
          password,
          role: "retailer",
          status: "active",
          registeredAt: todayIso(),
          credits: 0,
          freeMessagesUsed: 0,
        };
        mutate((s) => withActivity({ ...s, users: [user, ...s.users] }, `${user.name} registered an account`, "user"));
        setSession(user.id, true);
        return { ok: true };
      },

      logout() {
        setSession(null, false);
      },

      updateAccount(patch) {
        const user = me();
        if (!user) return { ok: false, error: "You are signed out." };
        const email = patch.email.trim().toLowerCase();
        if (ref.current.users.some((u) => u.id !== user.id && u.email.toLowerCase() === email))
          return { ok: false, error: "Another account already uses this email." };
        mutate((s) => ({
          ...s,
          users: s.users.map((u) => (u.id === user.id ? { ...u, name: patch.name.trim(), email } : u)),
        }));
        return { ok: true };
      },

      changePassword(current, next) {
        const user = me();
        if (!user) return { ok: false, error: "You are signed out." };
        if (user.password !== current) return { ok: false, error: "Your current password is incorrect." };
        mutate((s) => ({ ...s, users: s.users.map((u) => (u.id === user.id ? { ...u, password: next } : u)) }));
        return { ok: true };
      },

      createAudit(input) {
        const user = me();
        const id = `AUD-${ref.current.auditSeq}`;
        const audit: Audit = {
          id,
          ownerId: user?.id ?? "",
          businessName: (user && ref.current.profiles[user.id]?.businessName) || "Unnamed business",
          title: input.title,
          type: input.type,
          date: input.date,
          status: input.status,
          scope: input.scope,
          notes: input.notes,
          summary: input.summary ?? "",
          recommendations: input.recommendations ?? [],
          findings: input.findings ?? [],
          files: input.files ?? [],
          history: [{ id: newId("evt"), at: todayIso(), text: "Audit created" }],
        };
        mutate((s) =>
          withActivity(
            { ...s, audits: [audit, ...s.audits], auditSeq: s.auditSeq + 1 },
            `${user?.name ?? "A user"} created audit ${id}`,
            "audit",
          ),
        );
        return id;
      },

      updateAudit(id, patch, event) {
        mutate((s) => touchAudit(s, id, (a) => ({ ...a, ...patch }), event ?? "Audit details updated"));
      },

      deleteAudit(id) {
        mutate((s) => ({ ...s, audits: s.audits.filter((a) => a.id !== id) }));
      },

      saveFinding(auditId, input) {
        mutate((s) =>
          touchAudit(
            s,
            auditId,
            (a) => {
              if (input.id) {
                const id = input.id;
                return { ...a, findings: a.findings.map((f) => (f.id === id ? { ...input, id } : f)) };
              }
              return { ...a, findings: [...a.findings, { ...input, id: newId("fnd") }] };
            },
            input.id ? `Finding updated: ${input.title} (${input.status})` : `Finding added: ${input.title}`,
          ),
        );
      },

      deleteFinding(auditId, findingId) {
        mutate((s) =>
          touchAudit(s, auditId, (a) => ({ ...a, findings: a.findings.filter((f) => f.id !== findingId) }), "Finding removed"),
        );
      },

      saveProfile(profile) {
        const user = me();
        if (!user) return;
        mutate((s) => ({
          ...s,
          profiles: { ...s.profiles, [user.id]: { ...profile, updatedAt: todayIso() } },
          audits: profile.businessName
            ? s.audits.map((a) => (a.ownerId === user.id ? { ...a, businessName: profile.businessName } : a))
            : s.audits,
        }));
      },

      createConversation(title) {
        const id = newId("cnv");
        const ownerId = me()?.id ?? "";
        mutate((s) => ({
          ...s,
          conversations: [{ id, ownerId, title, updatedAt: todayIso(), messages: [] }, ...s.conversations],
        }));
        return id;
      },

      appendMessage(conversationId, message) {
        mutate((s) => ({
          ...s,
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, updatedAt: todayIso(), messages: [...c.messages, { ...message, id: newId("msg"), at: todayIso() }] }
              : c,
          ),
        }));
      },

      deleteConversation(id) {
        mutate((s) => ({ ...s, conversations: s.conversations.filter((c) => c.id !== id) }));
      },

      recordChatUsage(mode) {
        const user = me();
        if (!user || mode === "unlimited") return;
        mutate((s) => ({
          ...s,
          users: s.users.map((u) =>
            u.id !== user.id
              ? u
              : mode === "free"
                ? { ...u, freeMessagesUsed: u.freeMessagesUsed + 1 }
                : { ...u, credits: Math.max(0, u.credits - 1) },
          ),
        }));
      },

      updateUser(id, patch, activity) {
        if (patch.email) {
          const email = patch.email.trim().toLowerCase();
          if (ref.current.users.some((u) => u.id !== id && u.email.toLowerCase() === email))
            return { ok: false, error: "Another account already uses this email." };
        }
        mutate((s) => {
          const next = { ...s, users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) };
          return activity ? withActivity(next, activity, "user") : next;
        });
        return { ok: true };
      },

      saveProvider(input) {
        mutate((s) => {
          if (input.id) {
            const id = input.id;
            return { ...s, providers: s.providers.map((p) => (p.id === id ? { ...p, ...input, id } : p)) };
          }
          const provider: AIProvider = {
            ...input,
            id: newId("prv"),
            health: "Untested",
            lastSuccess: null,
            lastError: null,
            requests30d: 0,
          };
          return withActivity({ ...s, providers: [...s.providers, provider] }, `AI provider "${provider.name}" was added`, "ai");
        });
      },

      deleteProvider(id) {
        mutate((s) => ({ ...s, providers: s.providers.filter((p) => p.id !== id) }));
      },

      updatePaymentSettings(patch) {
        mutate((s) => ({ ...s, paymentSettings: { ...s.paymentSettings, ...patch } }));
      },

      markNotificationsRead(ids) {
        mutate((s) => ({ ...s, readNotifications: Array.from(new Set([...s.readNotifications, ...ids])) }));
      },

      resetDemoData() {
        mutate((s) => ({ ...createSeedState(), sessionUserId: s.sessionUserId }));
      },
    };
  }, [state, ready, mutate]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

/** The signed-in retailer's own records. */
export function useRetailerData() {
  const { state, currentUser } = useStore();
  return useMemo(() => {
    const id = currentUser?.id ?? "";
    return {
      audits: state.audits.filter((a) => a.ownerId === id).sort((a, b) => b.date.localeCompare(a.date)),
      profile: state.profiles[id] ?? EMPTY_PROFILE,
      conversations: state.conversations
        .filter((c) => c.ownerId === id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      currency: state.paymentSettings.currency,
    };
  }, [state, currentUser]);
}

const PROFILE_FIELDS: (keyof BusinessProfile)[] = [
  "businessName", "sector", "products", "branchCount", "employeeCount", "salesPatterns", "inventorySystem",
  "posSystem", "cashControls", "procurementControls", "securityControls", "auditPractices", "concerns", "auditGoals",
];

export function profileCompletion(p: BusinessProfile): number {
  const filled = PROFILE_FIELDS.filter((k) => {
    const v = p[k];
    return Array.isArray(v) ? v.length > 0 : typeof v === "string" && v.trim().length > 0;
  }).length;
  return Math.round((filled / PROFILE_FIELDS.length) * 100);
}
