import { Link, Navigate } from "@tanstack/react-router";
import { BarChart3, Bot, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { Logo } from "@/components/brand/Logo";
import { homeFor } from "@/lib/risk";
import { useStore } from "@/lib/store";

const POINTS = [
  { icon: ShieldCheck, text: "Audit inventory, cash, procurement and store security" },
  { icon: BarChart3, text: "Track risk scores, store health and financial exposure" },
  { icon: Bot, text: "Get practical advice from ADAMS, your retail risk assistant" },
];

export function AuthLayout({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  const { ready, currentUser } = useStore();
  if (ready && currentUser) return <Navigate to={homeFor(currentUser.role)} />;

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-hero text-navy-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-grid" aria-hidden="true" />
        <Link to="/" className="relative" aria-label="Retail Protect home"><Logo tone="light" /></Link>
        <div className="relative">
          <h2 className="max-w-md text-3xl font-bold leading-tight tracking-tight">Take control of retail risks. Protect your business.</h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map((p) => (
              <li key={p.text} className="flex items-center gap-3 text-sm text-navy-foreground/85">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-navy-foreground/10"><p.icon className="size-4" /></span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-navy-foreground/60">© 2026 Retail Protect</p>
      </aside>
      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">
          <Link to="/" className="mb-8 inline-block lg:hidden" aria-label="Retail Protect home"><Logo /></Link>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-7">{children}</div>
          <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
        </div>
      </main>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-destructive">{message}</p>;
}
