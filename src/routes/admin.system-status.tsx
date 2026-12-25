import { createFileRoute } from "@tanstack/react-router";

import { NotBuiltYet } from "@/components/app/NotBuiltYet";

export const Route = createFileRoute("/admin/system-status")({
  head: () => ({ meta: [{ title: "System Status — Retail Protect" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  return <NotBuiltYet title="System Status" />;
}
