import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, FileText, Info, Loader2, ScanSearch, Sparkles, UploadCloud, X } from "lucide-react";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";

import { PageHeader, Panel, Pill } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { newId } from "@/lib/format";
import { ACCEPTED_EXTENSIONS, MAX_FILES, MAX_FILE_BYTES, SMART_AUDIT_STAGES, buildSmartAuditFindings, buildSmartAuditSummary } from "@/lib/smart-audit";
import { useRetailerData, useStore } from "@/lib/store";
import { BUSINESS_AREAS, type BusinessArea } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_retailer/smart-audit/")({
  head: () => ({ meta: [{ title: "Smart Audit — Retail Protect" }, { name: "robots", content: "noindex" }] }),
  component: SmartAuditPage,
});

interface UploadItem {
  id: string;
  name: string;
  size: number;
  progress: number;
}

const formatSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`);

function SmartAuditPage() {
  const navigate = useNavigate();
  const { createAudit } = useStore();
  const { profile, currency } = useRetailerData();
  const [title, setTitle] = useState("");
  const [scope, setScope] = useState("");
  const [areas, setAreas] = useState<BusinessArea[]>(["Inventory", "Cash & POS", "Procurement", "Store Security"]);
  const [files, setFiles] = useState<UploadItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [stage, setStage] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const business = profile.businessName || "your business";

  // Upload progress: files are read in the browser only, so this advances locally.
  const uploading = files.some((f) => f.progress < 100);
  useEffect(() => {
    if (!uploading) return;
    const t = window.setInterval(() => {
      setFiles((list) => list.map((f) => (f.progress >= 100 ? f : { ...f, progress: Math.min(100, f.progress + 12 + Math.round(Math.random() * 14)) })));
    }, 180);
    return () => window.clearInterval(t);
  }, [uploading]);

  const running = stage !== null;
  useEffect(() => {
    if (stage === null) return;
    if (stage < SMART_AUDIT_STAGES.length) {
      const t = window.setTimeout(() => setStage(stage + 1), 1100);
      return () => window.clearTimeout(t);
    }
    const findings = buildSmartAuditFindings(areas);
    const id = createAudit({
      title: title.trim() || `Smart Audit — ${business}`,
      type: "Smart Audit (AI)",
      date: new Date().toISOString(),
      status: "Completed",
      scope: scope.trim() || `Smart Audit covering ${areas.join(", ")}.`,
      notes: "",
      summary: buildSmartAuditSummary(business, findings, currency),
      recommendations: Array.from(new Set(findings.map((f) => f.recommendation))).slice(0, 6),
      findings,
      files: files.map((f) => f.name),
    });
    toast.success("Smart Audit complete.");
    void navigate({ to: "/smart-audit/results", search: { id } });
    return undefined;
    // The run reads the form once, when the last stage finishes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next: UploadItem[] = [];
    for (const file of Array.from(list)) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!ACCEPTED_EXTENSIONS.includes(ext)) { toast.error(`${file.name} is not a supported file type.`); continue; }
      if (file.size > MAX_FILE_BYTES) { toast.error(`${file.name} is larger than 10 MB.`); continue; }
      if (files.some((f) => f.name === file.name) || next.some((f) => f.name === file.name)) { toast.error(`${file.name} has already been added.`); continue; }
      if (files.length + next.length >= MAX_FILES) { toast.error(`You can add up to ${MAX_FILES} files.`); break; }
      next.push({ id: newId("fil"), name: file.name, size: file.size, progress: 0 });
    }
    if (next.length > 0) setFiles((f) => [...f, ...next]);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const canStart = files.length > 0 && !uploading && areas.length > 0;

  if (running) {
    const done = Math.min(stage, SMART_AUDIT_STAGES.length);
    return (
      <div className="mx-auto max-w-2xl py-6">
        <div className="relative overflow-hidden rounded-2xl bg-hero p-8 text-navy-foreground shadow-elevated">
          <div className="absolute inset-0 bg-grid" aria-hidden="true" />
          <div className="relative">
            <div className="relative mx-auto flex size-20 items-center justify-center overflow-hidden rounded-2xl border border-navy-foreground/20 bg-navy-foreground/10">
              <ScanSearch className="size-9" />
              <span className="scan-line absolute inset-x-0 top-0 h-6 bg-linear-to-b from-transparent via-primary-glow/60 to-transparent" />
            </div>
            <h1 className="mt-5 text-center text-2xl font-semibold tracking-tight">Analysing {business}</h1>
            <p className="mt-1 text-center text-sm text-navy-foreground/70">{files.length} {files.length === 1 ? "file" : "files"} · {areas.length} business {areas.length === 1 ? "area" : "areas"}</p>
            <Progress value={(done / SMART_AUDIT_STAGES.length) * 100} className="mt-6 h-2 bg-navy-foreground/15" aria-label="Analysis progress" />
            <ol className="mt-6 space-y-3" aria-live="polite">
              {SMART_AUDIT_STAGES.map((s, i) => (
                <li key={s} className={cn("flex items-center gap-3 text-sm", i > done && "text-navy-foreground/40")}>
                  <span className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded-full border", i < done ? "border-primary-glow bg-primary-glow text-navy" : "border-navy-foreground/30")}>
                    {i < done ? <Check className="size-3.5" /> : i === done ? <Loader2 className="size-3.5 animate-spin" /> : <span className="text-[10px]">{i + 1}</span>}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Smart Audit" description="Upload your records and get a scored risk report with findings, financial exposure and corrective actions." actions={<Pill tone="primary"><Sparkles className="size-3" /> AI-powered</Pill>} />

      <div className="mb-4 flex items-start gap-3 rounded-xl border border-info/25 bg-info/10 p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-info" />
        <p><span className="font-medium">Demonstration mode.</span> Files stay in your browser and are not sent anywhere or analysed. The results use sample findings for the business areas you select, so you can explore the full report experience.</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Panel title="Business information" description="Taken from your business profile">
          <dl className="grid gap-3 rounded-xl bg-muted/50 p-4 text-sm sm:grid-cols-2">
            {[
              ["Business", profile.businessName || "Not provided"],
              ["Sector", profile.sector || "Not provided"],
              ["Branches", profile.branchCount || "Not provided"],
              ["Employees", profile.employeeCount || "Not provided"],
            ].map(([k, v]) => (
              <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-5 space-y-4">
            <div>
              <Label htmlFor="sa-title">Audit title <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Input id="sa-title" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1.5" placeholder={`Smart Audit — ${business}`} />
            </div>
            <div>
              <Label htmlFor="sa-scope">What should this audit cover? <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Textarea id="sa-scope" value={scope} onChange={(e) => setScope(e.target.value)} className="mt-1.5" rows={3} placeholder="Branches, period and any concerns to focus on" />
            </div>
            <fieldset>
              <legend className="text-sm font-medium">Business areas to analyse</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {BUSINESS_AREAS.map((area) => {
                  const checked = areas.includes(area);
                  return (
                    <label key={area} className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 text-sm transition-colors", checked ? "border-primary/40 bg-primary-soft/60" : "hover:bg-muted/50")}>
                      <Checkbox checked={checked} onCheckedChange={(v) => setAreas((a) => (v === true ? [...a, area] : a.filter((x) => x !== area)))} />
                      {area}
                    </label>
                  );
                })}
              </div>
              {areas.length === 0 && <p className="mt-2 text-xs font-medium text-destructive">Select at least one business area.</p>}
            </fieldset>
          </div>
        </Panel>

        <Panel title="Upload your records" description="Stock reports, sales exports, purchasing documents and cash-up sheets">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn("flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors", dragging ? "border-primary bg-primary-soft" : "border-primary/30 bg-primary-soft/40")}
          >
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-card"><UploadCloud className="size-7" /></span>
            <p className="mt-4 text-base font-semibold">Drag and drop files here</p>
            <p className="mt-1 text-sm text-muted-foreground">CSV, Excel, PDF, Word, text or images · up to 10 MB each · {MAX_FILES} files maximum</p>
            <Button type="button" variant="outline" className="mt-4" onClick={() => inputRef.current?.click()}>Select files</Button>
            <input ref={inputRef} type="file" multiple className="sr-only" aria-label="Select files to upload" accept={ACCEPTED_EXTENSIONS.map((e) => `.${e}`).join(",")} onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
          </div>

          {files.length > 0 && (
            <ul className="mt-4 space-y-2">
              {files.map((f) => (
                <li key={f.id} className="rounded-xl border bg-background p-3">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                    <span className="inline-flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground"><FileText className="size-4" /></span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{f.name}</p>
                      <p className="text-xs text-muted-foreground">{formatSize(f.size)} · {f.progress >= 100 ? "Ready" : `Uploading ${f.progress}%`}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {f.progress >= 100 && <span className="inline-flex size-6 items-center justify-center rounded-full bg-success/15 text-success"><Check className="size-3.5" /></span>}
                      <Button variant="ghost" size="icon" className="size-8" aria-label={`Remove ${f.name}`} onClick={() => setFiles((list) => list.filter((x) => x.id !== f.id))}><X className="size-4" /></Button>
                    </div>
                  </div>
                  {f.progress < 100 && <Progress value={f.progress} className="mt-3 h-1.5" aria-label={`Upload progress for ${f.name}`} />}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 flex flex-col items-stretch gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">{files.length === 0 ? "Add at least one file to begin." : uploading ? "Finishing uploads…" : `${files.length} ${files.length === 1 ? "file" : "files"} ready.`}</p>
            <Button size="lg" disabled={!canStart} onClick={() => setStage(0)}><Sparkles className="size-4" /> Start Smart Audit</Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
