import { Link, Navigate, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  Bot,
  Building2,
  ChevronRight,
  ClipboardList,
  Cpu,
  CreditCard,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  Sparkles,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Fragment, useMemo, type ReactNode } from "react";
import { toast } from "sonner";

import { Logo, LogoMark } from "@/components/brand/Logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { initials } from "@/lib/format";
import { canAccess, chatAccess, homeFor, isUnresolved } from "@/lib/risk";
import { profileCompletion, useStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

import { Pill } from "./ui";

const RETAILER_NAV = [
  { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { title: "Audits", to: "/audits", icon: ClipboardList },
  { title: "Smart Audit", to: "/smart-audit", icon: Sparkles },
  { title: "ADAMS AI", to: "/chat", icon: Bot },
  { title: "Business Profile", to: "/business-profile", icon: Building2 },
  { title: "Account", to: "/account", icon: UserCog },
] as const satisfies readonly { title: string; to: string; icon: LucideIcon }[];

const ADMIN_NAV = [
  { title: "Overview", to: "/admin", icon: LayoutDashboard },
  { title: "All Audits", to: "/admin/audits", icon: ClipboardList },
  { title: "Users", to: "/admin/users", icon: Users },
  { title: "AI Providers", to: "/admin/ai-providers", icon: Cpu },
  { title: "Payments & Access", to: "/admin/payments", icon: CreditCard },
  { title: "System Status", to: "/admin/system-status", icon: Activity },
] as const satisfies readonly { title: string; to: string; icon: LucideIcon }[];

const CRUMB_LABEL: Record<string, string> = {
  dashboard: "Dashboard",
  audits: "Audits",
  "smart-audit": "Smart Audit",
  results: "Results",
  chat: "ADAMS AI",
  "business-profile": "Business Profile",
  account: "Account",
  admin: "Administration",
  users: "Users",
  "ai-providers": "AI Providers",
  payments: "Payments & Access",
  "system-status": "System Status",
  report: "Report",
};

function Breadcrumbs({ pathname, role }: { pathname: string; role: Role }) {
  const parts = pathname.split("/").filter(Boolean);
  const crumbs = parts.map((part, i) => {
    const href = `/${parts.slice(0, i + 1).join("/")}`;
    const label = CRUMB_LABEL[part] ?? decodeURIComponent(part);
    const last = i === parts.length - 1;
    let node: ReactNode = label;
    if (!last) {
      if (href === "/audits") node = <Link to="/audits" className="hover:text-foreground">{label}</Link>;
      else if (href === "/smart-audit") node = <Link to="/smart-audit" className="hover:text-foreground">{label}</Link>;
      else if (href === "/admin") node = <Link to="/admin" className="hover:text-foreground">{label}</Link>;
      else if (parts[0] === "audits" && i === 1) node = <Link to="/audits/$id" params={{ id: part }} className="hover:text-foreground">{label}</Link>;
    }
    return { href, node, last };
  });
  if (role === "admin" && parts.length === 1) crumbs.push({ href: "/admin/overview", node: "Overview", last: true });
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {crumbs.map((c, i) => (
          <Fragment key={c.href}>
            {i > 0 && <ChevronRight className="size-3.5 shrink-0" />}
            <li className={cn("truncate", (c.last || i === crumbs.length - 1) && "font-medium text-foreground", i < crumbs.length - 1 && "hidden sm:block")}>
              {c.node}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

interface Notice {
  id: string;
  title: string;
  detail: string;
  tone: "danger" | "warning" | "info";
}

function useNotices(role: Role): Notice[] {
  const { state, currentUser } = useStore();
  return useMemo(() => {
    const out: Notice[] = [];
    if (!currentUser) return out;
    if (role === "retailer") {
      const mine = state.audits.filter((a) => a.ownerId === currentUser.id);
      for (const a of mine) {
        for (const f of a.findings) {
          if (isUnresolved(f) && (f.severity === "Critical" || f.severity === "High")) {
            out.push({ id: `f-${f.id}`, title: `${f.severity} finding needs attention`, detail: `${f.title} — ${a.id}`, tone: "danger" });
          }
        }
      }
      for (const a of mine.filter((x) => x.status === "In Progress")) {
        out.push({ id: `a-${a.id}`, title: "Audit in progress", detail: `${a.title} — ${a.id}`, tone: "info" });
      }
      const profile = state.profiles[currentUser.id];
      if (!profile || profileCompletion(profile) < 100) {
        out.push({ id: "profile", title: "Complete your business profile", detail: "A complete profile gives ADAMS and Smart Audit better context.", tone: "warning" });
      }
    } else {
      for (const p of state.providers.filter((x) => x.health === "Down" || x.health === "Degraded")) {
        out.push({ id: `p-${p.id}-${p.health}`, title: `AI provider ${p.health.toLowerCase()}`, detail: p.name, tone: p.health === "Down" ? "danger" : "warning" });
      }
      for (const p of state.payments.filter((x) => x.status === "Failed").slice(0, 3)) {
        out.push({ id: `pay-${p.id}`, title: "Payment failed", detail: p.reference, tone: "danger" });
      }
      const suspended = state.users.filter((u) => u.status === "suspended").length;
      if (suspended > 0) out.push({ id: `sus-${suspended}`, title: "Suspended accounts", detail: `${suspended} accounts are currently suspended.`, tone: "info" });
    }
    return out.slice(0, 8);
  }, [state, currentUser, role]);
}

function Notifications({ role }: { role: Role }) {
  const { state, markNotificationsRead } = useStore();
  const notices = useNotices(role);
  const unread = notices.filter((n) => !state.readNotifications.includes(n.id));
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications, ${unread.length} unread`}>
          <Bell className="size-[18px]" />
          {unread.length > 0 && (
            <span className="absolute right-1 top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-destructive-foreground">
              {unread.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[340px] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          <Button variant="ghost" size="xs" disabled={unread.length === 0} onClick={() => markNotificationsRead(notices.map((n) => n.id))}>
            Mark all as read
          </Button>
        </div>
        <ul className="max-h-[360px] divide-y overflow-y-auto">
          {notices.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted-foreground">You're all caught up.</li>}
          {notices.map((n) => {
            const isUnread = !state.readNotifications.includes(n.id);
            return (
              <li key={n.id} className={cn("flex gap-3 px-4 py-3", isUnread && "bg-primary-soft/40")}>
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.tone === "danger" ? "bg-destructive" : n.tone === "warning" ? "bg-warning" : "bg-info", !isUnread && "opacity-30")} />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{n.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function AppSidebar({ role, pathname }: { role: Role; pathname: string }) {
  const { state: sidebarState, isMobile, setOpenMobile } = useSidebar();
  const collapsed = sidebarState === "collapsed" && !isMobile;
  const { state, currentUser } = useStore();
  const nav = role === "admin" ? ADMIN_NAV : RETAILER_NAV;
  const isActive = (to: string) => (to === "/admin" ? pathname === "/admin" : pathname === to || pathname.startsWith(`${to}/`));
  const access = currentUser
    ? chatAccess({ ...state.paymentSettings, freeMessagesUsed: currentUser.freeMessagesUsed, credits: currentUser.credits })
    : null;

  return (
    <Sidebar collapsible="icon" className="no-print">
      <SidebarHeader className="h-14 justify-center border-b border-sidebar-border px-3">
        <Link to={homeFor(role)} className="flex items-center gap-2.5" aria-label="Retail Protect home">
          <LogoMark className="bg-sidebar-primary text-sidebar-primary-foreground" />
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-sidebar-accent-foreground">Retail Protect</span>
              <span className="block text-[11px] leading-tight text-sidebar-foreground/70">{role === "admin" ? "Administrator" : "Retailer workspace"}</span>
            </span>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50">{role === "admin" ? "Platform" : "Workspace"}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav.map((item) => {
                const active = isActive(item.to);
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton asChild isActive={active} tooltip={item.title} className={cn("h-9", active && "font-medium")}>
                      <Link to={item.to} onClick={() => setOpenMobile(false)}>
                        <item.icon className={cn("size-4", active && "text-sidebar-primary")} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {!collapsed && role === "retailer" && access && currentUser && (
        <SidebarFooter className="p-3">
          <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/60 p-3 text-xs">
            <p className="font-medium text-sidebar-accent-foreground">ADAMS usage</p>
            <p className="mt-1 text-sidebar-foreground/80">
              {access.mode === "unlimited" ? "Chats are currently free of charge." : `${access.freeRemaining} free messages · ${currentUser.credits} credits`}
            </p>
            <Link to="/account" search={{ tab: "billing" }} onClick={() => setOpenMobile(false)} className="mt-2 inline-block font-medium text-sidebar-primary hover:underline">
              Credits & billing
            </Link>
          </div>
        </SidebarFooter>
      )}
      <SidebarRail />
    </Sidebar>
  );
}

export function AppShell({ role, children }: { role: Role; children: ReactNode }) {
  const { ready, currentUser, logout, resetDemoData } = useStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
          <Logo />
          <span className="h-1 w-28 overflow-hidden rounded-full bg-muted">
            <span className="block h-full w-1/2 animate-pulse rounded-full bg-primary" />
          </span>
        </div>
      </div>
    );
  }
  if (!currentUser) return <Navigate to="/login" />;
  if (!canAccess(currentUser.role, pathname)) return <Navigate to={homeFor(currentUser.role)} />;

  const signOut = () => {
    logout();
    toast.success("You have been signed out.");
    void navigate({ to: "/login" });
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar role={role} pathname={pathname} />
        <SidebarInset className="min-w-0 bg-background">
          <header className="no-print sticky top-0 z-30 grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b bg-card/90 px-3 backdrop-blur-md sm:px-5">
            <SidebarTrigger aria-label="Toggle sidebar" />
            <Breadcrumbs pathname={pathname} role={role} />
            <div className="flex items-center gap-1 sm:gap-2">
              <Pill tone="primary" className="hidden md:inline-flex">Demo data</Pill>
              <Notifications role={role} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" className="flex items-center gap-2 rounded-full p-0.5 outline-hidden ring-ring focus-visible:ring-2 sm:pr-2" aria-label="Account menu">
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">{initials(currentUser.name)}</AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-32 truncate text-sm font-medium sm:block">{currentUser.name}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel className="font-normal">
                    <p className="truncate text-sm font-medium">{currentUser.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{currentUser.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {role === "retailer" && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link to="/account"><UserCog className="size-4" /> Account</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/business-profile"><Building2 className="size-4" /> Business profile</Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuItem
                    onSelect={() => {
                      resetDemoData();
                      toast.success("Demonstration data restored to its starting point.");
                    }}
                  >
                    <RotateCcw className="size-4" /> Reset demo data
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={signOut}>
                    <LogOut className="size-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
