import { createFileRoute } from "@tanstack/react-router";

import { NotBuiltYet } from "@/components/app/NotBuiltYet";

export const Route = createFileRoute("/admin/payments")({
  head: () => ({ meta: [{ title: "Payments & Access — Retail Protect" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  return <NotBuiltYet title="Payments & Access" />;
}
