import { createFileRoute } from "@tanstack/react-router";

import { NotBuiltYet } from "@/components/app/NotBuiltYet";

export const Route = createFileRoute("/_retailer/business-profile")({
  head: () => ({ meta: [{ title: "Business Profile — Retail Protect" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  return <NotBuiltYet title="Business Profile" />;
}
