import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  FileWarning,
  History,
  Paperclip,
  Pencil,
  Plus,
  RotateCcw,
  SearchX,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AuditFormDialog, FindingFormDialog } from "@/components/audits/AuditDialogs";
import { AuditStatusBadge, ConfirmDialog, EmptyState, FindingStatusBadge, Panel, Pill, ScoreRing, SeverityBadge, riskTone } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { computeRiskScore, isUnresolved, openExposure, riskLevel, storeHealth } from "@/lib/risk";
import { useRetailerData, useStore } from "@/lib/store";
import { FINDING_STATUSES, type Finding, type FindingStatus } from "@/lib/types";

export const Route = createFileRoute("/_retailer/audits/$id")({
  head: ({ params }) => ({ meta: [{ title: `Audit ${params.id} — Retail Protect` }, { name: "robots", content: "noindex" }] }),
  component: AuditDetail,
});

type FindingFilter = "All" | "Unresolved" | "Resolved";

function AuditDetail() {
  const { id } = Route.useParams();
  const { updateAudit, saveFinding, deleteFinding } = useStore();
  const { audits, profile, currency } = useRetailerData();
  const audit = audits.find((a) => a.id === id);

  const [editOpen, setEditOpen] = useState(false);
  const [findingOpen, setFindingOpen] = useState(false);
  const [editingFinding, setEditingFinding] = useState<Finding | null>(null);
  const [removing, setRemoving] = useState<Finding | null>(null);
  const [filter, setFilter] = useState<FindingFilter>("All");
  const [notes, setNotes] = useState("");
  const [newRec, setNewRec] = useState("");

  const savedNotes = audit?.notes ?? "";
  useEffect(() => setNotes(savedNotes), [savedNotes]);

  if (!audit) {
    return (
      <div className="card-surface">
        <EmptyState icon={SearchX} title="Audit not found" description={`There is no audit with the ID ${id} in your workspace.`} action={<Button asChild><Link to="/audits">Back to audits</Link></Button>} />
      </div>
    );
  }

  const risk = computeRiskScore(audit.findings);
  const shown = audit.findings.filter((f) => (filter === "All" ? true : filter === "Unresolved" ? isUnresolved(f) : !isUnresolved(f)));

  const setStatus = (f: Finding, status: FindingStatus) => {
    saveFinding(audit.id, { ...f, status });
    toast.success(`Finding marked as ${status}.`);
  };

  return (
    <div>
      <Link to="/audits" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All audits</Link>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="neutral">{audit.id}</Pill>
            <Pill tone="primary">{audit.type}</Pill>
            <AuditStatusBadge status={audit.status} />
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{audit.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{audit.businessName} · {formatDate(audit.date)}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" onClick={() => setEditOpen(true)}><Pencil className="size-4" /> Edit</Button>
          <Button asChild variant="outline"><Link to="/audits/$id/report" params={{ id: audit.id }}><FileText className="size-4" /> Report</Link></Button>
          {audit.status === "Completed" ? (
            <Button variant="outline" onClick={() => { updateAudit(audit.id, { status: "In Progress" }, "Audit reopened"); toast.success("Audit reopened."); }}><RotateCcw className="size-4" /> Reopen</Button>
          ) : (
            <Button onClick={() => { updateAudit(audit.id, { status: "Completed" }, "Audit marked as completed"); toast.success("Audit marked as completed."); }}><Check className="size-4" /> Mark completed</Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          <Panel
            title={`Findings (${audit.findings.length})`}
            description="Expand a finding to see the evidence and recommended solution"
            action={<Button size="sm" onClick={() => { setEditingFinding(null); setFindingOpen(true); }}><Plus className="size-4" /> Add finding</Button>}
          >
            <Tabs value={filter} onValueChange={(v) => setFilter(v as FindingFilter)} className="mb-4">
              <TabsList>
                <TabsTrigger value="All">All</TabsTrigger>
                <TabsTrigger value="Unresolved">Unresolved ({audit.findings.filter(isUnresolved).length})</TabsTrigger>
                <TabsTrigger value="Resolved">Closed ({audit.findings.filter((f) => !isUnresolved(f)).length})</TabsTrigger>
              </TabsList>
            </Tabs>
            {shown.length === 0 ? (
              <EmptyState icon={FileWarning} title={audit.findings.length === 0 ? "No findings recorded" : "Nothing in this view"} description={audit.findings.length === 0 ? "Add the issues you identify during this audit." : "Switch tabs to see other findings."} />
            ) : (
              <ul className="space-y-3">
                {shown.map((f) => (
                  <li key={f.id}>
                    <Collapsible className="rounded-xl border bg-background">
                      <CollapsibleTrigger className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-4 text-left">
                        <div className="min-w-0">
                          <p className="text-sm font-medium leading-snug">{f.title}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <SeverityBadge severity={f.severity} />
                            <FindingStatusBadge status={f.status} />
                            <span className="text-xs text-muted-foreground">{f.category} · {formatMoney(f.exposure, currency)}</span>
                          </div>
                        </div>
                        <ChevronDown className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="space-y-4 border-t px-4 py-4 text-sm">
                          <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Description</p><p className="mt-1 leading-relaxed">{f.description}</p></div>
                          <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Evidence</p><p className="mt-1 leading-relaxed">{f.evidence || "No evidence recorded."}</p></div>
                          <div className="rounded-lg bg-primary-soft/60 p-3"><p className="text-xs font-semibold uppercase tracking-wide text-primary">Recommended solution</p><p className="mt-1 leading-relaxed">{f.recommendation}</p></div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Select value={f.status} onValueChange={(v) => setStatus(f, v as FindingStatus)}>
                              <SelectTrigger className="h-8 w-40" aria-label={`Status of ${f.title}`}><SelectValue /></SelectTrigger>
                              <SelectContent>{FINDING_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                            </Select>
                            {f.status !== "Resolved" && <Button size="sm" variant="outline" onClick={() => setStatus(f, "Resolved")}><CheckCircle2 className="size-4" /> Resolve</Button>}
                            <Button size="sm" variant="outline" onClick={() => { setEditingFinding(f); setFindingOpen(true); }}><Pencil className="size-4" /> Edit</Button>
                            <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setRemoving(f)}><Trash2 className="size-4" /> Delete</Button>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Recommendations" description="Corrective actions agreed for this audit">
            {audit.recommendations.length === 0 && <p className="mb-3 text-sm text-muted-foreground">No recommendations added yet.</p>}
            <ol className="space-y-2">
              {audit.recommendations.map((r, i) => (
                <li key={`${i}-${r}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-lg border bg-background p-3 text-sm">
                  <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">{i + 1}</span>
                  <span className="leading-relaxed">{r}</span>
                  <button type="button" className="text-muted-foreground hover:text-destructive" aria-label="Remove recommendation" onClick={() => updateAudit(audit.id, { recommendations: audit.recommendations.filter((_, j) => j !== i) }, "Recommendation removed")}><X className="size-4" /></button>
                </li>
              ))}
            </ol>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (newRec.trim().length < 5) { toast.error("Write a recommendation of at least 5 characters."); return; }
                updateAudit(audit.id, { recommendations: [...audit.recommendations, newRec.trim()] }, "Recommendation added");
                setNewRec("");
              }}
            >
              <Input value={newRec} onChange={(e) => setNewRec(e.target.value)} placeholder="Add a recommendation" aria-label="New recommendation" />
              <Button type="submit" variant="outline"><Plus className="size-4" /> Add</Button>
            </form>
          </Panel>

          <Panel title="Notes">
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} placeholder="Observations, follow-up visits and anything else worth recording" aria-label="Audit notes" />
            <div className="mt-3 flex justify-end">
              <Button size="sm" disabled={notes === audit.notes} onClick={() => { updateAudit(audit.id, { notes }, "Notes updated"); toast.success("Notes saved."); }}>Save notes</Button>
            </div>
          </Panel>
        </div>

        <aside className="space-y-4">
          <Panel title="Scores">
            <div className="grid grid-cols-2 gap-2">
              <ScoreRing value={risk} tone={riskTone(risk)} label="Risk score" caption={riskLevel(risk)} size={112} />
              <ScoreRing value={storeHealth(risk)} tone={riskTone(risk)} label="Store health" size={112} />
            </div>
            <div className="mt-4 rounded-lg bg-muted/60 p-3 text-center">
              <p className="text-xs text-muted-foreground">Financial exposure still at risk</p>
              <p className="text-lg font-semibold tabular-nums">{formatMoney(openExposure(audit.findings), currency)}</p>
            </div>
          </Panel>
          <Panel title="Business information">
            <dl className="space-y-2.5 text-sm">
              {[
                ["Business", audit.businessName],
                ["Sector", profile.sector || "Not provided"],
                ["Branches", profile.branchCount || "Not provided"],
                ["Employees", profile.employeeCount || "Not provided"],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          </Panel>
          <Panel title="Audit scope">
            <p className="text-sm leading-relaxed">{audit.scope}</p>
            {audit.summary && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{audit.summary}</p>}
            {audit.files.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {audit.files.map((file) => <li key={file} className="flex items-center gap-2 text-xs text-muted-foreground"><Paperclip className="size-3.5" /> {file}</li>)}
              </ul>
            )}
          </Panel>
          <Panel title="Audit history">
            <ol className="relative space-y-4 border-l pl-4">
              {[...audit.history].reverse().map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full border-2 border-card bg-primary" />
                  <p className="text-sm">{h.text}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(h.at)}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground"><History className="size-3.5" /> {audit.history.length} recorded events</p>
          </Panel>
        </aside>
      </div>

      <AuditFormDialog open={editOpen} onOpenChange={setEditOpen} audit={audit} onSubmit={(input) => { updateAudit(audit.id, input); setEditOpen(false); toast.success("Audit updated."); }} />
      <FindingFormDialog
        open={findingOpen}
        onOpenChange={setFindingOpen}
        finding={editingFinding}
        onSubmit={(input) => { saveFinding(audit.id, input); setFindingOpen(false); toast.success(input.id ? "Finding updated." : "Finding added."); }}
      />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title="Delete this finding?"
        description={`"${removing?.title ?? ""}" will be removed from the audit and its risk score.`}
        confirmLabel="Delete finding"
        destructive
        onConfirm={() => { if (removing) { deleteFinding(audit.id, removing.id); toast.success("Finding deleted."); } setRemoving(null); }}
      />
    </div>
  );
}
