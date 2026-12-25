import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ClipboardList, Eye, FileText, MoreHorizontal, Pencil, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AuditFormDialog } from "@/components/audits/AuditDialogs";
import { AuditStatusBadge, ConfirmDialog, EmptyState, PageHeader, Pill, RiskBadge, SortHead, TablePager } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { paginate, parseListSearch, type ListSearch } from "@/lib/list-search";
import { computeRiskScore } from "@/lib/risk";
import { useRetailerData, useStore } from "@/lib/store";
import { AUDIT_STATUSES, AUDIT_TYPES, type Audit } from "@/lib/types";

interface AuditsSearch extends ListSearch {
  create?: "1" | undefined;
}

export const Route = createFileRoute("/_retailer/audits/")({
  validateSearch: (search: Record<string, unknown>): AuditsSearch => ({
    ...parseListSearch(search),
    ...(search["create"] === "1" ? { create: "1" as const } : {}),
  }),
  head: () => ({ meta: [{ title: "Audits — Retail Protect" }, { name: "robots", content: "noindex" }] }),
  component: AuditsPage,
});

const PAGE_SIZE = 6;

function AuditsPage() {
  const search = Route.useSearch();
  const navigateSearch = Route.useNavigate();
  const navigate = useNavigate();
  const { createAudit, updateAudit, deleteAudit } = useStore();
  const { audits } = useRetailerData();
  const [editing, setEditing] = useState<Audit | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Audit | null>(null);

  const setSearch = (patch: AuditsSearch) => void navigateSearch({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });
  const createOpen = search.create === "1";
  const dialogOpen = formOpen || createOpen;

  const q = (search.q ?? "").toLowerCase();
  const filtered = audits.filter(
    (a) =>
      (!q || a.title.toLowerCase().includes(q) || a.id.toLowerCase().includes(q) || a.type.toLowerCase().includes(q)) &&
      (!search.status || a.status === search.status) &&
      (!search.type || a.type === search.type),
  );
  const sort = search.sort ?? "date";
  const dir = search.dir ?? "desc";
  const sorted = [...filtered].sort((a, b) => {
    const m = dir === "asc" ? 1 : -1;
    switch (sort) {
      case "title": return a.title.localeCompare(b.title) * m;
      case "type": return a.type.localeCompare(b.type) * m;
      case "status": return a.status.localeCompare(b.status) * m;
      case "risk": return (computeRiskScore(a.findings) - computeRiskScore(b.findings)) * m;
      case "findings": return (a.findings.length - b.findings.length) * m;
      default: return a.date.localeCompare(b.date) * m;
    }
  });
  const { rows, pages, current } = paginate(sorted, search.page ?? 1, PAGE_SIZE);
  const onSort = (column: string) => setSearch({ sort: column, dir: sort === column && dir === "desc" ? "asc" : "desc", page: undefined });
  const hasFilters = !!(search.q || search.status || search.type);

  const closeDialog = () => {
    setFormOpen(false);
    setEditing(null);
    if (createOpen) setSearch({ create: undefined });
  };

  return (
    <div>
      <PageHeader
        title="Audits"
        description="Create, track and review every audit of your stores."
        actions={
          <>
            <Button asChild variant="outline"><Link to="/smart-audit"><Sparkles className="size-4" /> Smart Audit</Link></Button>
            <Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus className="size-4" /> New Audit</Button>
          </>
        }
      />

      <div className="card-surface">
        <div className="grid gap-3 border-b p-4 md:grid-cols-[minmax(0,1fr)_180px_200px_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search.q ?? ""} onChange={(e) => setSearch({ q: e.target.value || undefined, page: undefined })} placeholder="Search by title, ID or type" className="pl-9" aria-label="Search audits" />
          </div>
          <Select value={search.status ?? "all"} onValueChange={(v) => setSearch({ status: v === "all" ? undefined : v, page: undefined })}>
            <SelectTrigger aria-label="Filter by status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {AUDIT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={search.type ?? "all"} onValueChange={(v) => setSearch({ type: v === "all" ? undefined : v, page: undefined })}>
            <SelectTrigger aria-label="Filter by audit type"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All audit types</SelectItem>
              {AUDIT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="ghost" disabled={!hasFilters} onClick={() => setSearch({ q: undefined, status: undefined, type: undefined, page: undefined })}>Clear</Button>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={hasFilters ? "No audits match your filters" : "No audits yet"}
            description={hasFilters ? "Try a different search or clear the filters." : "Create your first audit or run a Smart Audit to get started."}
            action={hasFilters ? undefined : <Button onClick={() => setFormOpen(true)}><Plus className="size-4" /> New Audit</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="min-w-64 pl-5"><SortHead label="Audit" column="title" sort={sort} dir={dir} onSort={onSort} /></TableHead>
                  <TableHead><SortHead label="Type" column="type" sort={sort} dir={dir} onSort={onSort} /></TableHead>
                  <TableHead><SortHead label="Date" column="date" sort={sort} dir={dir} onSort={onSort} /></TableHead>
                  <TableHead><SortHead label="Status" column="status" sort={sort} dir={dir} onSort={onSort} /></TableHead>
                  <TableHead><SortHead label="Risk score" column="risk" sort={sort} dir={dir} onSort={onSort} /></TableHead>
                  <TableHead><SortHead label="Findings" column="findings" sort={sort} dir={dir} onSort={onSort} /></TableHead>
                  <TableHead className="w-12 pr-5"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="pl-5">
                      <Link to="/audits/$id" params={{ id: a.id }} className="font-medium hover:text-primary hover:underline">{a.title}</Link>
                      <p className="text-xs text-muted-foreground">{a.id}</p>
                    </TableCell>
                    <TableCell>{a.type === "Smart Audit (AI)" ? <Pill tone="primary"><Sparkles className="size-3" /> {a.type}</Pill> : <span className="whitespace-nowrap text-sm">{a.type}</span>}</TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{formatDate(a.date)}</TableCell>
                    <TableCell><AuditStatusBadge status={a.status} /></TableCell>
                    <TableCell>{a.findings.length === 0 ? <span className="text-sm text-muted-foreground">—</span> : <RiskBadge score={computeRiskScore(a.findings)} />}</TableCell>
                    <TableCell className="tabular-nums">{a.findings.length}</TableCell>
                    <TableCell className="pr-5">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-8" aria-label={`Actions for ${a.title}`}><MoreHorizontal className="size-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link to="/audits/$id" params={{ id: a.id }}><Eye className="size-4" /> View details</Link></DropdownMenuItem>
                          <DropdownMenuItem asChild><Link to="/audits/$id/report" params={{ id: a.id }}><FileText className="size-4" /> Open report</Link></DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => { setEditing(a); setFormOpen(true); }}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setDeleting(a)}><Trash2 className="size-4" /> Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        {sorted.length > 0 && <TablePager page={current} pages={pages} total={sorted.length} noun="audit" onPage={(p) => setSearch({ page: p > 1 ? p : undefined })} />}
      </div>

      <AuditFormDialog
        open={dialogOpen}
        onOpenChange={(o) => (o ? setFormOpen(true) : closeDialog())}
        audit={editing}
        onSubmit={(input) => {
          if (editing) {
            updateAudit(editing.id, input);
            toast.success("Audit updated.");
            closeDialog();
          } else {
            const id = createAudit(input);
            toast.success(`Audit ${id} created.`);
            closeDialog();
            void navigate({ to: "/audits/$id", params: { id } });
          }
        }}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this audit?"
        description={`"${deleting?.title ?? ""}" and its ${deleting?.findings.length ?? 0} findings will be permanently removed.`}
        confirmLabel="Delete audit"
        destructive
        onConfirm={() => {
          if (deleting) {
            deleteAudit(deleting.id);
            toast.success("Audit deleted.");
          }
          setDeleting(null);
        }}
      />
    </div>
  );
}
