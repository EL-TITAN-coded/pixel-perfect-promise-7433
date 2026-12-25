import { createFileRoute } from "@tanstack/react-router";

import { NotBuiltYet } from "@/components/app/NotBuiltYet";

export const Route = createFileRoute("/admin/users")({
  head: () => ({ meta: [{ title: "Users — Retail Protect" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  return <NotBuiltYet title="Users" />;
}
