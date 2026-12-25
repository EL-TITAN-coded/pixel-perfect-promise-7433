import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Bot, Download, FileText, Info, Paperclip, Sparkles } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AXIS_TICK, CHART_TOOLTIP, EmptyState, FindingStatusBadge, Panel, ScoreRing, SeverityBadge, riskTone } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { SEVERITY_COLOR, areaBreakdown, severityBreakdown } from "@/lib/analytics";
import { formatDate, formatMoney } from "@/lib/format";
import { computeRiskScore, isUnresolved, openExposure, riskLevel, storeHealth } from "@/lib/risk";
import { useRetailerData } from "@/lib/store";

export const Route = createFileRoute("/_retailer/smart-audit/results")({
  validateSearch: (search: Record<string, unknown>): { id?: string } => {
    const id = search["id"];
    return typeof id === "string" && id ? { id } : {};
  },
  head: () => ({ meta: [{ title: "Smart Audit results — Retail Protect" }, { name: "robots", content: "noindex" }] }),
  component: ResultsPage,
});

function ResultsPage() {
  const { id } = Route.useSearch();
  const { audits, currency } = useRetailerData();
  const smart = audits.filter((a) => a.type === "Smart Audit (AI)");
  const audit = (id ? smart.find((a) => a.id === id) : undefined) ?? smart[0];

  if (!audit) {
    return (
      <div className="card-surface">
        <EmptyState icon={Sparkles} title="No Smart Audit results yet" description="Run a Smart Audit to see your risk score, findings and recommended actions here." action={<Button asChild><Link to="/smart-audit">Start a Smart Audit</Link></Button>} />
      </div>
    );
  }

  const risk = computeRiskScore(audit.findings);
  const severity = severityBreakdown(audit.findings).filter((s) => s.count > 0);
  const areas = areaBreakdown(audit.findings).filter((a) => a.findings > 0);
  const total = audit.findings.reduce((s, f) => s + f.exposure, 0);
  const order = { Critical: 0, High: 1, Moderate: 2, Low: 3 } as const;
  const findings = [...audit.findings].sort((a, b) => order[a.severity] - order[b.severity]);

  return (
    <div>
      <section className="relative overflow-hidden rounded-2xl bg-hero p-6 text-navy-foreground shadow-elevated sm:p-8">
        <div className="absolute inset-0 bg-grid" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-foreground/20 bg-navy-foreground/10 px-2.5 py-1 text-xs font-medium"><Sparkles className="size-3" /> Smart Audit results · {audit.id}</span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{audit.title}</h1>
            <p className="mt-1 text-sm text-navy-foreground/70">{audit.businessName} · {formatDate(audit.date)} · {audit.findings.length} findings</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="bg-card text-primary hover:bg-card/90"><Link to="/audits/$id/report" params={{ id: audit.id }}><Download className="size-4" /> Download report</Link></Button>
            <Button asChild variant="outline" className="border-navy-foreground/30 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"><Link to="/audits/$id" params={{ id: audit.id }}><FileText className="size-4" /> Manage findings</Link></Button>
          </div>
        </div>
      </section>

      <div className="mt-4 flex items-start gap-3 rounded-xl border border-info/25 bg-info/10 p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-info" />
        <p>These results are a demonstration built from sample findings, not from the contents of the uploaded files.</p>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Panel title="Scores">
          <div className="grid grid-cols-2 gap-2">
            <ScoreRing value={risk} tone={riskTone(risk)} label="Overall risk" caption={riskLevel(risk)} size={120} />
            <ScoreRing value={storeHealth(risk)} tone={riskTone(risk)} label="Store health" size={120} />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-lg bg-muted/60 p-3"><p className="text-lg font-semibold tabular-nums">{audit.findings.length}</p><p className="text-[11px] text-muted-foreground">Findings</p></div>
            <div className="rounded-lg bg-muted/60 p-3"><p className="text-lg font-semibold tabular-nums">{audit.findings.filter(isUnresolved).length}</p><p className="text-[11px] text-muted-foreground">Unresolved</p></div>
          </div>
        </Panel>
        <div className="grid gap-4">
          <Panel title="AI-generated summary">
            <div className="flex gap-3">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground"><Bot className="size-4" /></span>
              <p className="text-sm leading-relaxed">{audit.summary}</p>
            </div>
          </Panel>
          <Panel title="Financial exposure">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><p className="text-xs text-muted-foreground">Total across all findings</p><p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{formatMoney(total, currency)}</p></div>
              <div><p className="text-xs text-muted-foreground">Still at risk (not yet resolved)</p><p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums text-destructive">{formatMoney(openExposure(audit.findings), currency)}</p></div>
            </div>
          </Panel>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Severity breakdown">
          {severity.length === 0 ? <p className="text-sm text-muted-foreground">No findings.</p> : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={severity} dataKey="count" nameKey="severity" innerRadius={54} outerRadius={82} paddingAngle={3} stroke="var(--card)" strokeWidth={2}>
                    {severity.map((s) => <Cell key={s.severity} fill={SEVERITY_COLOR[s.severity]} />)}
                  </Pie>
                  <Tooltip {...CHART_TOOLTIP} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
        <Panel title="Business area analysis" description="Financial exposure by area">
          {areas.length === 0 ? <p className="text-sm text-muted-foreground">No findings.</p> : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={areas} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="area" tick={AXIS_TICK} axisLine={false} tickLine={false} interval={0} />
                  <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={56} tickFormatter={(v: number) => new Intl.NumberFormat("en", { notation: "compact" }).format(v)} />
                  <Tooltip {...CHART_TOOLTIP} formatter={(v: number) => [formatMoney(v, currency), "Exposure"]} />
                  <Bar dataKey="exposure" fill="var(--chart-1)" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="Findings overview" action={<Button asChild variant="ghost" size="sm"><Link to="/audits/$id" params={{ id: audit.id }}>Manage <ArrowRight className="size-3.5" /></Link></Button>}>
          <ul className="space-y-3">
            {findings.map((f) => (
              <li key={f.id} className="rounded-xl border bg-background p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="min-w-0 text-sm font-medium leading-snug">{f.title}</p>
                  <div className="flex gap-2"><SeverityBadge severity={f.severity} /><FindingStatusBadge status={f.status} /></div>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{f.category} · {formatMoney(f.exposure, currency)} exposure</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
              </li>
            ))}
          </ul>
        </Panel>
        <div className="space-y-4">
          <Panel title="Recommended corrective actions">
            <ol className="space-y-3">
              {audit.recommendations.map((r, i) => (
                <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm">
                  <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{i + 1}</span>
                  <span className="leading-relaxed">{r}</span>
                </li>
              ))}
            </ol>
          </Panel>
          {audit.files.length > 0 && (
            <Panel title="Files in this audit">
              <ul className="space-y-2">
                {audit.files.map((f) => <li key={f} className="flex items-center gap-2 text-sm"><Paperclip className="size-4 text-muted-foreground" /> <span className="truncate">{f}</span></li>)}
              </ul>
            </Panel>
          )}
          <Button asChild variant="outline" className="w-full"><Link to="/smart-audit"><Sparkles className="size-4" /> Run another Smart Audit</Link></Button>
        </div>
      </div>
    </div>
  );
}
