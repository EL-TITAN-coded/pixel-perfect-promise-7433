// URL state shared by the searchable tables (audits, users, payments).
export interface ListSearch {
  q?: string | undefined;
  status?: string | undefined;
  type?: string | undefined;
  sort?: string | undefined;
  dir?: "asc" | "desc" | undefined;
  page?: number | undefined;
}

export function parseListSearch(search: Record<string, unknown>): ListSearch {
  const out: ListSearch = {};
  const str = (key: string) => {
    const v = search[key];
    return typeof v === "string" && v.length > 0 ? v : undefined;
  };
  const q = str("q");
  const status = str("status");
  const type = str("type");
  const sort = str("sort");
  const dir = search["dir"];
  const page = Number(search["page"]);
  if (q) out.q = q;
  if (status) out.status = status;
  if (type) out.type = type;
  if (sort) out.sort = sort;
  if (dir === "asc" || dir === "desc") out.dir = dir;
  if (Number.isInteger(page) && page > 1) out.page = page;
  return out;
}

export function paginate<T>(rows: T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(Math.max(1, page), pages);
  return { pages, current, rows: rows.slice((current - 1) * size, current * size) };
}
