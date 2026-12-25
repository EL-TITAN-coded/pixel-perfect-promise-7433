import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Download, Printer, SearchX } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, FindingStatusBadge, SeverityBadge } from "@/components/app/ui";
import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { areaBreakdown, severityBreakdown } from "@/lib/analytics";
import { formatDate, formatMoney } from "@/lib/format";
import { computeRiskScore, isUnresolved, openExposure, riskLevel, storeHealth } from "@/lib/risk";
import { useRetailerData, useStore } from "@/lib/store";

export const Route = createFileRoute("/_retailer/audits/$id_/report")({
  head: ({ params }) => ({ meta: [{ title: `Audit report ${params.id} — Retail Protect` }, { name: "robots", content: "noindex" }] }),
  component: ReportPage,
});

function ReportPage() {
  const { id } = Route.useParams();
  const { currentUser } = useStore();
  const { audits, profile, currency } = useRetailerData();
  const audit = audits.find((a) => a.id === id);

  if (!audit) {
    return (
      <div className="card-surface">
        <EmptyState icon={SearchX} title="Report not found" description={`There is no audit with the ID ${id} in your workspace.`} action={<Button asChild><Link to="/audits">Back to audits</Link></Button>} />
      </div>
    );
  }

  const risk = computeRiskScore(audit.findings);
  const severity = severityBreakdown(audit.findings);
  const areas = areaBreakdown(audit.findings).filter((a) => a.findings > 0);
  const total = audit.findings.reduce((s, f) => s + f.exposure, 0);
  const order = { Critical: 0, High: 1, Moderate: 2, Low: 3 } as const;
  const findings = [...audit.findings].sort((a, b) => order[a.severity] - order[b.severity]);

  return (
    <div>
      <div className="no-print mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link to="/audits/$id" params={{ id: audit.id }} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Back to audit</Link>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()}><Printer className="size-4" /> Print</Button>
          <Button onClick={() => { toast.info("Choose \"Save as PDF\" as the destination in the print window."); window.setTimeout(() => window.print(), 400); }}><Download className="size-4" /> Save as PDF</Button>
        </div>
      </div>

      <article className="print-area card-surface mx-auto max-w-4xl p-6 sm:p-10">
        <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <LogoMark className="size-10" />
            <div>
              <p className="text-base font-semibold tracking-tight">Retail Protect</p>
              <p className="text-xs text-muted-foreground">Retail risk management and loss prevention</p>
            </div>
          </div>
          <div className="text-left text-xs text-muted-foreground sm:text-right">
            <p className="text-sm font-semibold text-foreground">Audit Report</p>
            <p>Reference {audit.id}</p>
            <p>Generated {formatDate(new Date().toISOString())}</p>
          </div>
        </header>

        <section className="mt-6">
          <h1 className="text-2xl font-semibold tracking-tight">{audit.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{audit.type} · {audit.status}</p>
          <div className="mt-5 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            {[
              ["Business", audit.businessName],
              ["Sector", profile.sector || "Not provided"],
              ["Branches", profile.branchCount || "Not provided"],
              ["Employees", profile.employeeCount || "Not provided"],
              ["Audit date", formatDate(audit.date)],
              ["Prepared by", currentUser?.name ?? "—"],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_minmax(0,1fr)] gap-2 border-b py-1.5"><span className="text-muted-foreground">{k}</span><span className="font-medium">{v}</span></div>
            ))}
          </div>
          <div className="mt-4"><h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Audit scope</h2><p className="mt-1 text-sm leading-relaxed">{audit.scope}</p></div>
          {audit.summary && <div className="mt-4"><h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Summary</h2><p className="mt-1 text-sm leading-relaxed">{audit.summary}</p></div>}
        </section>

        <section className="print-avoid-break mt-8 grid gap-3 sm:grid-cols-4">
          {[
            { l: "Risk score", v: `${risk} / 100`, s: riskLevel(risk) },
            { l: "Store health", v: `${storeHealth(risk)} / 100`, s: "Higher is better" },
            { l: "Findings", v: String(audit.findings.length), s: `${audit.findings.filter(isUnresolved).length} unresolved` },
            { l: "Financial exposure", v: formatMoney(total, currency), s: `${formatMoney(openExposure(audit.findings), currency)} still at risk` },
          ].map((k) => (
            <div key={k.l} className="rounded-xl border bg-muted/40 p-4">
              <p className="text-xs text-muted-foreground">{k.l}</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">{k.v}</p>
              <p className="text-xs text-muted-foreground">{k.s}</p>
            </div>
          ))}
        </section>

        <section className="print-avoid-break mt-8 grid gap-6 sm:grid-cols-2">
          <div>
            <h2 className="text-sm font-semibold">Severity breakdown</h2>
            <table className="mt-3 w-full text-sm">
              <tbody>
                {severity.map((s) => (
                  <tr key={s.severity} className="border-b">
                    <td className="py-2"><SeverityBadge severity={s.severity} /></td>
                    <td className="py-2 text-right font-medium tabular-nums">{s.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h2 className="text-sm font-semibold">Findings summary by business area</h2>
            {areas.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No findings were recorded.</p> : (
              <table className="mt-3 w-full text-sm">
                <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-2 font-medium">Area</th><th className="py-2 text-right font-medium">Findings</th><th className="py-2 text-right font-medium">Exposure</th></tr></thead>
                <tbody>
                  {areas.map((a) => (
                    <tr key={a.area} className="border-b"><td className="py-2">{a.area}</td><td className="py-2 text-right tabular-nums">{a.findings}</td><td className="py-2 text-right tabular-nums">{formatMoney(a.exposure, currency)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-sm font-semibold">Individual findings</h2>
          {findings.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No findings were recorded for this audit.</p>}
          <ol className="mt-3 space-y-4">
            {findings.map((f, i) => (
              <li key={f.id} className="print-avoid-break rounded-xl border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold">{i + 1}. {f.title}</h3>
                  <div className="flex gap-2"><SeverityBadge severity={f.severity} /><FindingStatusBadge status={f.status} /></div>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{f.category} · Financial exposure {formatMoney(f.exposure, currency)}</p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Description</dt><dd className="leading-relaxed">{f.description}</dd></div>
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Evidence</dt><dd className="leading-relaxed">{f.evidence || "No evidence recorded."}</dd></div>
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Recommendation</dt><dd className="leading-relaxed">{f.recommendation}</dd></div>
                </dl>
              </li>
            ))}
          </ol>
        </section>

        {audit.recommendations.length > 0 && (
          <section className="print-avoid-break mt-8">
            <h2 className="text-sm font-semibold">Recommended corrective actions</h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
              {audit.recommendations.map((r, i) => <li key={i}>{r}</li>)}
            </ol>
          </section>
        )}

        {audit.notes && (
          <section className="print-avoid-break mt-8"><h2 className="text-sm font-semibold">Notes</h2><p className="mt-2 text-sm leading-relaxed">{audit.notes}</p></section>
        )}

        <footer className="mt-10 border-t pt-4 text-xs text-muted-foreground">
          Prepared with Retail Protect for {audit.businessName}. Scores reflect the status of findings on the date this report was generated.
        </footer>
      </article>
    </div>
  );
}
