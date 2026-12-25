import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground", className)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-[62%]" aria-hidden="true">
        <path d="M12 3l7 2.600v5.700c0 4.600-2.900 8-7 9.200-4.100-1.200-7-4.600-7-9.200V5.600L12 3z" />
        <path d="M8.800 11.800l2.300 2.300 4.200-4.600" />
      </svg>
    </span>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("text-[15px] font-semibold tracking-tight", tone === "light" ? "text-navy-foreground" : "text-foreground")}>
        Retail Protect
      </span>
    </span>
  );
}
