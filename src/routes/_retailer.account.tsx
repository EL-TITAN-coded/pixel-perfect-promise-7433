import { createFileRoute } from "@tanstack/react-router";

import { NotBuiltYet } from "@/components/app/NotBuiltYet";

export const Route = createFileRoute("/_retailer/account")({
  validateSearch: (search: Record<string, unknown>): { tab?: "profile" | "security" | "billing" } => {
    const tab = search["tab"];
    return tab === "profile" || tab === "security" || tab === "billing" ? { tab } : {};
  },
  head: () => ({ meta: [{ title: "Account — Retail Protect" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  return <NotBuiltYet title="Account" />;
}
