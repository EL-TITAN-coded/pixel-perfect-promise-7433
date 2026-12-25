import { Link, createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileWarning,
  Gauge,
  HeartPulse,
  Loader,
  Plus,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AXIS_TICK, AuditStatusBadge, CHART_TOOLTIP, EmptyState, PageHeader, Panel, RiskBadge, SeverityBadge, StatCard, riskTone } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SEVERITY_COLOR, areaBreakdown, monthlySeries, severityBreakdown, unresolvedWithAudit } from "@/lib/analytics";
import { formatCompactMoney, formatDate, formatMoney } from "@/lib/format";
import { computeRiskScore, openExposure, overallRisk, riskLevel, storeHealth } from "@/lib/risk";
import { profileCompletion, useRetailerData, useStore } from "@/lib/store";

export const Route = createFileRoute("/_retailer/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Retail Protect" }, { name: "robots", content: "noindex" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { currentUser } = useStore();
  const { audits, profile, currency } = useRetailerData();
  const firstName = currentUser?.name.split(" ")[0] ?? "there";

  const open = unresolvedWithAudit(audits);
  const openFindings = open.map((o) => o.finding);
  const priority = open.filter((o) => o.finding.severity === "Critical" || o.finding.severity === "High");
  const risk = overallRisk(audits);
  const health = storeHealth(risk);
  const months = monthlySeries(audits);
  const severity = severityBreakdown(openFindings).filter((s) => s.count > 0);
  const areas = areaBreakdown(openFindings);
  const latestSmart = audits.find((a) => a.type === "Smart Audit (AI)");
  const completion = profileCompletion(profile);
  const hasAudits = audits.length > 0;

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description={profile.businessName ? `Here is the current risk picture for ${profile.businessName}.` : "Add your business profile to personalise your workspace."}
        actions={
          <>
            <Button asChild variant="outline"><Link to="/audits" search={{ create: "1" }}><Plus className="size-4" /> New Audit</Link></Button>
            <Button asChild><Link to="/smart-audit"><Sparkles className="size-4" /> Smart Audit</Link></Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Audits" value={audits.length} hint="Across all audit types" icon={ClipboardList} />
        <StatCard label="Audits In Progress" value={audits.filter((a) => a.status === "In Progress").length} hint={`${audits.filter((a) => a.status === "Draft").length} in draft`} icon={Loader} tone="info" />
        <StatCard label="Completed Audits" value={audits.filter((a) => a.status === "Completed").length} hint="Ready to report" icon={CheckCircle2} tone="success" />
        <StatCard label="Open Findings" value={openFindings.length} hint={`${formatCompactMoney(openExposure(openFindings), currency)} exposure`} icon={FileWarning} tone="warning" />
        <StatCard label="Overall Risk Score" value={<>{risk}<span className="text-base font-normal text-muted-foreground"> / 100</span></>} hint={hasAudits ? `${riskLevel(risk)} risk across audits with open findings` : "Run an audit to get a score"} icon={Gauge} tone={riskTone(risk)} />
        <StatCard label="Store Health" value={<>{health}<span className="text-base font-normal text-muted-foreground"> / 100</span></>} hint="Rises as findings are resolved" icon={HeartPulse} tone={riskTone(risk)} />
        <StatCard label="Critical Findings" value={open.filter((o) => o.finding.severity === "Critical").length} hint="Unresolved" icon={AlertTriangle} tone="danger" />
        <StatCard label="High-Priority Findings" value={open.filter((o) => o.finding.severity === "High").length} hint="Unresolved" icon={AlertTriangle} tone="danger" />
      </div>

      {!hasAudits ? (
        <div className="card-surface mt-6">
          <EmptyState
            icon={Sparkles}
            title="Run your first audit"
            description="Your charts, risk score and priority findings appear here once you have completed an audit. A Smart Audit is the quickest way to start."
            action={<Button asChild><Link to="/smart-audit">Start a Smart Audit</Link></Button>}
          />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 xl:grid-cols-3">
            <Panel title="Risk score trends" description="Average risk when audits were carried out, compared with today" className="xl:col-span-2">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={months} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gCurrent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="month" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={AXIS_TICK} axisLine={false} tickLine={false} />
                    <Tooltip {...CHART_TOOLTIP} cursor={{ stroke: "var(--border)" }} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="atAudit" name="At time of audit" stroke="var(--chart-3)" strokeWidth={2} strokeDasharray="5 4" fill="none" dot={{ r: 3 }} />
                    <Area type="monotone" dataKey="current" name="Current" stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#gCurrent)" dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Panel>
            <Panel title="Findings by severity" description="Unresolved findings">
              {severity.length === 0 ? (
                <EmptyState icon={CheckCircle2} title="Nothing unresolved" description="Every finding has been resolved or accepted." />
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={severity} dataKey="count" nameKey="severity" innerRadius={58} outerRadius={86} paddingAngle={3} stroke="var(--card)" strokeWidth={2}>
                        {severity.map((s) => <Cell key={s.severity} fill={SEVERITY_COLOR[s.severity]} />)}
                      </Pie>
                      <Tooltip {...CHART_TOOLTIP} />
                      <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            <Panel title="Audit activity over time" description="Audits by month and status">
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={months} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="month" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={AXIS_TICK} axisLine={false} tickLine={false} />
                    <Tooltip {...CHART_TOOLTIP} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Completed" stackId="a" fill="var(--chart-1)" maxBarSize={36} />
                    <Bar dataKey="In Progress" stackId="a" fill="var(--chart-2)" maxBarSize={36} />
                    <Bar dataKey="Draft" stackId="a" fill="var(--chart-6)" radius={[4, 4, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
            <Panel title="Risk distribution by business area" description="Financial exposure of unresolved findings">
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={areas} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                    <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v: number) => formatCompactMoney(v, currency)} />
                    <YAxis type="category" dataKey="area" width={92} tick={AXIS_TICK} axisLine={false} tickLine={false} />
                    <Tooltip {...CHART_TOOLTIP} formatter={(v: number) => [formatMoney(v, currency), "Exposure"]} />
                    <Bar dataKey="exposure" fill="var(--chart-5)" radius={[0, 4, 4, 0]} maxBarSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-3">
            <Panel title="Recent audits" className="xl:col-span-2" bodyClassName="p-0 pt-3" action={<Button asChild variant="ghost" size="sm"><Link to="/audits">View all <ArrowRight className="size-3.5" /></Link></Button>}>
              <ul className="divide-y">
                {audits.slice(0, 5).map((a) => (
                  <li key={a.id}>
                    <Link to="/audits/$id" params={{ id: a.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/50">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{a.title}</p>
                        <p className="truncate text-xs text-muted-foreground">{a.id} · {a.type} · {formatDate(a.date)}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden sm:inline-flex"><RiskBadge score={computeRiskScore(a.findings)} /></span>
                        <AuditStatusBadge status={a.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Priority findings" description="Critical and high severity" bodyClassName="p-0 pt-3">
              {priority.length === 0 ? (
                <EmptyState icon={CheckCircle2} title="No priority findings" description="You have no unresolved critical or high findings." />
              ) : (
                <ul className="divide-y">
                  {priority.slice(0, 5).map(({ finding, audit }) => (
                    <li key={finding.id}>
                      <Link to="/audits/$id" params={{ id: audit.id }} className="block px-5 py-3 transition-colors hover:bg-muted/50">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                          <p className="text-sm font-medium leading-snug">{finding.title}</p>
                          <SeverityBadge severity={finding.severity} />
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">{finding.category} · {formatMoney(finding.exposure, currency)} · {audit.id}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Latest Smart Audit">
          {latestSmart ? (
            <div>
              <p className="text-sm font-medium">{latestSmart.title}</p>
              <p className="text-xs text-muted-foreground">{latestSmart.id} · {formatDate(latestSmart.date)}</p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[
                  { l: "Risk", v: computeRiskScore(latestSmart.findings) },
                  { l: "Health", v: storeHealth(computeRiskScore(latestSmart.findings)) },
                  { l: "Findings", v: latestSmart.findings.length },
                ].map((k) => (
                  <div key={k.l} className="rounded-lg bg-muted/60 py-2.5">
                    <p className="text-lg font-semibold tabular-nums">{k.v}</p>
                    <p className="text-[11px] text-muted-foreground">{k.l}</p>
                  </div>
                ))}
              </div>
              <Button asChild variant="outline" size="sm" className="mt-4 w-full"><Link to="/smart-audit/results" search={{ id: latestSmart.id }}>View results</Link></Button>
            </div>
          ) : (
            <div>
              <p className="text-sm text-muted-foreground">You have not run a Smart Audit yet. Upload your records to get a scored risk report.</p>
              <Button asChild size="sm" className="mt-4"><Link to="/smart-audit"><Sparkles className="size-4" /> Start Smart Audit</Link></Button>
            </div>
          )}
        </Panel>
        <Panel title="Business profile">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><Building2 className="size-5" /></span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{profile.businessName || "No business added yet"}</p>
              <p className="text-xs text-muted-foreground">{completion}% complete</p>
            </div>
          </div>
          <Progress value={completion} className="mt-4 h-2" aria-label="Business profile completion" />
          <p className="mt-3 text-xs text-muted-foreground">{completion === 100 ? "Your profile is complete." : "A complete profile gives Smart Audit and ADAMS better context."}</p>
          <Button asChild variant="outline" size="sm" className="mt-4 w-full"><Link to="/business-profile">{completion === 100 ? "View profile" : "Continue profile"}</Link></Button>
        </Panel>
        <section className="relative overflow-hidden rounded-xl bg-hero p-5 text-navy-foreground shadow-card">
          <div className="absolute inset-0 bg-grid" aria-hidden="true" />
          <div className="relative flex h-full flex-col">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-navy-foreground/15"><Bot className="size-5" /></span>
            <h2 className="mt-3 text-base font-semibold">Ask ADAMS</h2>
            <p className="mt-1 flex-1 text-sm text-navy-foreground/75">Get advice on your risks, findings and controls from your retail risk assistant.</p>
            <Button asChild size="sm" className="mt-4 w-full bg-card text-primary hover:bg-card/90"><Link to="/chat">Open ADAMS AI <ArrowRight className="size-3.5" /></Link></Button>
          </div>
        </section>
      </div>
    </div>
  );
}
