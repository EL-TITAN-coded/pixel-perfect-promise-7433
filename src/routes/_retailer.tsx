import { Outlet, createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/app/AppShell";

export const Route = createFileRoute("/_retailer")({
  component: RetailerLayout,
});

function RetailerLayout() {
  return (
    <AppShell role="retailer">
      <Outlet />
    </AppShell>
  );
}
