import { useEffect, useState, type FormEvent } from "react";

import { FieldError } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { AuditInput, FindingInput } from "@/lib/store";
import {
  AUDIT_STATUSES,
  AUDIT_TYPES,
  BUSINESS_AREAS,
  FINDING_STATUSES,
  SEVERITIES,
  type Audit,
  type AuditStatus,
  type AuditType,
  type BusinessArea,
  type Finding,
  type FindingStatus,
  type Severity,
} from "@/lib/types";

export function PickField<T extends string>({ id, label, value, options, onChange, disabled = false }: { id: string; label: string; value: T; options: readonly T[]; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(v) => onChange(v as T)} disabled={disabled}>
        <SelectTrigger id={id} className="mt-1.5 w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

const MANUAL_TYPES = AUDIT_TYPES.filter((t) => t !== "Smart Audit (AI)");

export function AuditFormDialog({ open, onOpenChange, audit, onSubmit }: { open: boolean; onOpenChange: (o: boolean) => void; audit: Audit | null; onSubmit: (input: AuditInput) => void }) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<AuditType>("Guided Audit");
  const [status, setStatus] = useState<AuditStatus>("Draft");
  const [date, setDate] = useState("");
  const [scope, setScope] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<{ title?: string; date?: string; scope?: string }>({});

  useEffect(() => {
    if (!open) return;
    setTitle(audit?.title ?? "");
    setType(audit?.type ?? "Guided Audit");
    setStatus(audit?.status ?? "Draft");
    setDate((audit?.date ?? new Date().toISOString()).slice(0, 10));
    setScope(audit?.scope ?? "");
    setNotes(audit?.notes ?? "");
    setErrors({});
  }, [open, audit]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (title.trim().length < 3) next.title = "Give the audit a title of at least 3 characters.";
    if (!date) next.date = "Choose the audit date.";
    if (scope.trim().length < 5) next.scope = "Describe what the audit covers.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({ title: title.trim(), type, status, date: `${date}T09:00:00.000Z`, scope: scope.trim(), notes: notes.trim() });
  };

  const isSmart = audit?.type === "Smart Audit (AI)";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{audit ? "Edit audit" : "New audit"}</DialogTitle>
          <DialogDescription>{audit ? "Update the audit details." : "Set up the audit, then add findings as you work through it."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <Label htmlFor="audit-title">Title</Label>
            <Input id="audit-title" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1.5" placeholder="e.g. January stock count review" aria-invalid={!!errors.title} aria-describedby="audit-title-error" />
            <FieldError id="audit-title-error" message={errors.title} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {isSmart ? (
              <PickField id="audit-type" label="Audit type" value={type} options={AUDIT_TYPES} onChange={setType} disabled />
            ) : (
              <PickField id="audit-type" label="Audit type" value={type} options={MANUAL_TYPES} onChange={setType} />
            )}
            <PickField id="audit-status" label="Status" value={status} options={AUDIT_STATUSES} onChange={setStatus} />
          </div>
          <div>
            <Label htmlFor="audit-date">Audit date</Label>
            <Input id="audit-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5" aria-invalid={!!errors.date} aria-describedby="audit-date-error" />
            <FieldError id="audit-date-error" message={errors.date} />
          </div>
          <div>
            <Label htmlFor="audit-scope">Audit scope</Label>
            <Textarea id="audit-scope" value={scope} onChange={(e) => setScope(e.target.value)} className="mt-1.5" rows={3} placeholder="Branches, departments and processes covered" aria-invalid={!!errors.scope} aria-describedby="audit-scope-error" />
            <FieldError id="audit-scope-error" message={errors.scope} />
          </div>
          <div>
            <Label htmlFor="audit-notes">Notes <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <Textarea id="audit-notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1.5" rows={3} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{audit ? "Save changes" : "Create audit"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type FindingErrors = { title?: string; description?: string; recommendation?: string; exposure?: string };

export function FindingFormDialog({ open, onOpenChange, finding, onSubmit }: { open: boolean; onOpenChange: (o: boolean) => void; finding: Finding | null; onSubmit: (input: FindingInput) => void }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<BusinessArea>("Inventory");
  const [severity, setSeverity] = useState<Severity>("Moderate");
  const [status, setStatus] = useState<FindingStatus>("Open");
  const [exposure, setExposure] = useState("0");
  const [description, setDescription] = useState("");
  const [evidence, setEvidence] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [errors, setErrors] = useState<FindingErrors>({});

  useEffect(() => {
    if (!open) return;
    setTitle(finding?.title ?? "");
    setCategory(finding?.category ?? "Inventory");
    setSeverity(finding?.severity ?? "Moderate");
    setStatus(finding?.status ?? "Open");
    setExposure(String(finding?.exposure ?? 0));
    setDescription(finding?.description ?? "");
    setEvidence(finding?.evidence ?? "");
    setRecommendation(finding?.recommendation ?? "");
    setErrors({});
  }, [open, finding]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: FindingErrors = {};
    const amount = Number(exposure);
    if (title.trim().length < 3) next.title = "Give the finding a short title.";
    if (description.trim().length < 10) next.description = "Describe what was found (at least 10 characters).";
    if (recommendation.trim().length < 5) next.recommendation = "Add a recommended solution.";
    if (exposure.trim() === "" || !Number.isFinite(amount) || amount < 0) next.exposure = "Enter an amount of 0 or more.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({
      ...(finding ? { id: finding.id } : {}),
      title: title.trim(),
      category,
      severity,
      status,
      exposure: Math.round(amount),
      description: description.trim(),
      evidence: evidence.trim(),
      recommendation: recommendation.trim(),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{finding ? "Edit finding" : "Add finding"}</DialogTitle>
          <DialogDescription>Record what was found, the evidence, and how it should be fixed.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <Label htmlFor="finding-title">Title</Label>
            <Input id="finding-title" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1.5" aria-invalid={!!errors.title} aria-describedby="finding-title-error" />
            <FieldError id="finding-title-error" message={errors.title} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <PickField id="finding-category" label="Category" value={category} options={BUSINESS_AREAS} onChange={setCategory} />
            <PickField id="finding-severity" label="Severity" value={severity} options={SEVERITIES} onChange={setSeverity} />
            <PickField id="finding-status" label="Status" value={status} options={FINDING_STATUSES} onChange={setStatus} />
          </div>
          <div>
            <Label htmlFor="finding-exposure">Financial exposure</Label>
            <Input id="finding-exposure" type="number" min={0} inputMode="numeric" value={exposure} onChange={(e) => setExposure(e.target.value)} className="mt-1.5" aria-invalid={!!errors.exposure} aria-describedby="finding-exposure-error" />
            <FieldError id="finding-exposure-error" message={errors.exposure} />
          </div>
          <div>
            <Label htmlFor="finding-description">Description</Label>
            <Textarea id="finding-description" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1.5" rows={3} aria-invalid={!!errors.description} aria-describedby="finding-description-error" />
            <FieldError id="finding-description-error" message={errors.description} />
          </div>
          <div>
            <Label htmlFor="finding-evidence">Evidence <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <Textarea id="finding-evidence" value={evidence} onChange={(e) => setEvidence(e.target.value)} className="mt-1.5" rows={2} placeholder="Documents, reports or observations that support the finding" />
          </div>
          <div>
            <Label htmlFor="finding-recommendation">Recommended solution</Label>
            <Textarea id="finding-recommendation" value={recommendation} onChange={(e) => setRecommendation(e.target.value)} className="mt-1.5" rows={3} aria-invalid={!!errors.recommendation} aria-describedby="finding-recommendation-error" />
            <FieldError id="finding-recommendation-error" message={errors.recommendation} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{finding ? "Save finding" : "Add finding"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
