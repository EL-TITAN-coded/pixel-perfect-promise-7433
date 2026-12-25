import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  FileText,
  LineChart,
  Lock,
  Menu,
  PackageSearch,
  Receipt,
  ShieldCheck,
  Sparkles,
  Truck,
  UploadCloud,
  Wallet,
} from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const DESCRIPTION =
  "Retail Protect helps retailers audit their stores, spot losses early, monitor risk and act on AI-powered recommendations.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Retail Protect — Take Control of Retail Risks" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Retail Protect — Take Control of Retail Risks" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const NAV = [
  { href: "#platform", label: "Platform" },
  { href: "#smart-audit", label: "Smart Audit" },
  { href: "#adams", label: "ADAMS AI" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

const PILLARS = [
  { icon: ClipboardCheck, title: "Store auditing", text: "Run guided or specialist audits for inventory, cash and POS, procurement and store security, and track every one from draft to completion." },
  { icon: Sparkles, title: "Smart Audit", text: "Upload your stock, sales and purchasing records and receive a structured risk report with scored findings and corrective actions." },
  { icon: Bot, title: "ADAMS AI assistant", text: "Ask questions about your risks in plain language and get practical advice grounded in your own audits and business profile." },
];

const MONITORING = [
  { icon: PackageSearch, title: "Inventory", text: "Stock variance, expired goods, unapproved adjustments and damaged stock." },
  { icon: Receipt, title: "Cash & POS", text: "Refunds, voids, price overrides, cash-up differences and late banking." },
  { icon: Truck, title: "Procurement", text: "Deliveries without orders, duplicate payments and supplier dependency." },
  { icon: Lock, title: "Store security", text: "Camera coverage, key control, exits and staff access." },
];

const BENEFITS = [
  { icon: Wallet, title: "See what losses cost you", text: "Every finding carries an estimated financial exposure, so you know where money is leaking and what to fix first." },
  { icon: LineChart, title: "Track risk over time", text: "Risk scores and store health are recalculated as findings are resolved, giving you a clear trend for every audit." },
  { icon: FileText, title: "Share professional reports", text: "Produce a branded, printable audit report for owners, managers, lenders or insurers in one click." },
  { icon: Building2, title: "One view of every branch", text: "Keep audits, findings and follow-up actions for all your locations in a single workspace." },
];

const STEPS = [
  { title: "Create your account", text: "Register in under a minute and tell us about your business in a short four-step profile." },
  { title: "Run an audit", text: "Start a Smart Audit with your records, or work through a guided audit for a specific area of the store." },
  { title: "Review your findings", text: "See your risk score, store health and each finding ranked by severity and financial exposure." },
  { title: "Act and follow up", text: "Assign corrective actions, mark findings as resolved and ask ADAMS for help along the way." },
];

const FAQS = [
  { q: "Who is Retail Protect for?", a: "Retail Protect is built for retail businesses of any size — supermarkets, pharmacies, fashion and electronics stores, wholesalers and multi-branch chains — that want tighter control over stock, cash and operations." },
  { q: "What is a Smart Audit?", a: "A Smart Audit analyses the records you upload, such as stock reports, sales exports and purchasing documents, and returns a risk score, store health score, scored findings, financial exposure and recommended corrective actions." },
  { q: "What does ADAMS do?", a: "ADAMS is the platform's retail risk assistant. You can ask it to analyse your risks, review your latest audit findings or recommend improvements to areas such as inventory control and cash handling." },
  { q: "How is the risk score calculated?", a: "Each unresolved finding adds to the score according to its severity. As you resolve findings the score falls and your store health rises, so the numbers always reflect your current position." },
  { q: "Can I print or share audit reports?", a: "Yes. Every audit has a professional report with your business details, scores, findings, evidence and recommendations that you can print or save as a PDF." },
  { q: "How do credits work?", a: "Every account includes a free allowance of ADAMS conversations. After that, conversations use credits, which are sold in bundles. You can see your balance and payment history in your account." },
];

function DashboardPreview() {
  const bars = [38, 52, 44, 61, 47, 34, 28];
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div className="overflow-hidden rounded-2xl border border-navy-foreground/15 bg-card text-foreground shadow-elevated">
        <div className="flex items-center gap-2 border-b bg-muted/60 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-destructive/60" />
          <span className="size-2.5 rounded-full bg-warning/80" />
          <span className="size-2.5 rounded-full bg-success/70" />
          <span className="ml-3 truncate rounded-md bg-background px-3 py-1 text-[11px] text-muted-foreground">app.retailprotect.com/dashboard</span>
        </div>
        <div className="grid gap-4 bg-background p-4 sm:p-5 md:grid-cols-[1.35fr_1fr]">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { l: "Risk score", v: "46", s: "Moderate" },
                { l: "Store health", v: "54", s: "Improving" },
                { l: "Open findings", v: "9", s: "3 critical or high" },
              ].map((k) => (
                <div key={k.l} className="rounded-xl border bg-card p-3">
                  <p className="text-[11px] text-muted-foreground">{k.l}</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">{k.v}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{k.s}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border bg-card p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold">Risk score trend</p>
                <span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">Falling</span>
              </div>
              <div className="mt-4 flex h-28 items-end gap-2 sm:h-36">
                {bars.map((h, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="w-full rounded-t-md bg-gradient-primary" style={{ height: `${h * 1.5}%`, opacity: 0.45 + i * 0.08 }} />
                    <span className="text-[9px] text-muted-foreground">{["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-3 rounded-xl border bg-card p-4">
            <p className="text-xs font-semibold">Priority findings</p>
            {[
              { t: "Refunds without receipts or approval", s: "Critical", c: "bg-destructive text-destructive-foreground" },
              { t: "Stock variance above tolerance", s: "Critical", c: "bg-destructive text-destructive-foreground" },
              { t: "Goods received without purchase orders", s: "High", c: "bg-destructive/10 text-destructive" },
              { t: "CCTV blind spots at receiving bay", s: "High", c: "bg-destructive/10 text-destructive" },
              { t: "Cash-up differences not investigated", s: "Moderate", c: "bg-warning/15 text-warning-strong" },
            ].map((f) => (
              <div key={f.t} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border px-3 py-2">
                <p className="truncate text-[11px] font-medium sm:text-xs">{f.t}</p>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${f.c}`}>{f.s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-navy-foreground/60">Illustrative preview of the retailer dashboard.</p>
    </div>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-navy-foreground/10 bg-navy/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="Retail Protect home"><Logo tone="light" /></Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="text-sm text-navy-foreground/75 transition-colors hover:text-navy-foreground">{n.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" className="hidden text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground sm:inline-flex">
              <Link to="/login">Sign In</Link>
            </Button>
            <Button asChild className="hidden sm:inline-flex"><Link to="/register">Get Started</Link></Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground md:hidden" aria-label="Open menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <div className="mt-8 flex flex-col gap-1">
                  {NAV.map((n) => (
                    <a key={n.href} href={n.href} className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-accent">{n.label}</a>
                  ))}
                  <div className="mt-4 grid gap-2">
                    <Button asChild variant="outline"><Link to="/login">Sign In</Link></Button>
                    <Button asChild><Link to="/register">Get Started</Link></Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-hero text-navy-foreground">
          <div className="absolute inset-0 bg-grid" aria-hidden="true" />
          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24 lg:pb-24">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/20 bg-navy-foreground/10 px-3 py-1 text-xs font-medium">
                <ShieldCheck className="size-3.5" /> Retail risk management, auditing and loss prevention
              </span>
              <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Take Control of Retail Risks. Protect Your Business.
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base text-navy-foreground/75 sm:text-lg">
                Retail Protect helps you find operational weaknesses, detect potential losses, monitor business risks, run store audits and act on AI-powered recommendations — all in one platform.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-11 w-full bg-card px-6 text-primary shadow-lg hover:bg-card/90 sm:w-auto">
                  <Link to="/register">Get Started <ArrowRight className="size-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-11 w-full border-navy-foreground/30 bg-transparent px-6 text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground sm:w-auto">
                  <Link to="/login">Sign In</Link>
                </Button>
              </div>
            </div>
            <div className="mt-14"><DashboardPreview /></div>
          </div>
        </section>

        <section id="platform" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">Platform overview</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Everything you need to understand and reduce retail risk</h2>
            <p className="mt-3 text-muted-foreground">Three connected tools that take you from raw records to clear priorities and practical next steps.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PILLARS.map((p) => (
              <div key={p.title} className="card-surface p-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><p.icon className="size-5" /></span>
                <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="smart-audit" className="scroll-mt-20 border-y bg-card">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-primary">Smart Audit</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">From uploaded records to a full risk report</h2>
              <p className="mt-3 text-muted-foreground">Smart Audit reads the documents you already have and turns them into a structured assessment of your store.</p>
              <ul className="mt-6 space-y-3">
                {[
                  "Drag and drop stock reports, sales exports and purchasing records",
                  "Overall risk score and store health score",
                  "Findings ranked by severity with estimated financial exposure",
                  "Analysis by business area: inventory, cash, procurement and security",
                  "Recommended corrective actions and a downloadable report",
                ].map((t) => (
                  <li key={t} className="flex gap-3 text-sm"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" /> {t}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border bg-background p-5 shadow-card">
              <div className="rounded-xl border-2 border-dashed border-primary/30 bg-primary-soft/50 p-6 text-center">
                <UploadCloud className="mx-auto size-8 text-primary" />
                <p className="mt-2 text-sm font-medium">Drop your files to start a Smart Audit</p>
                <p className="text-xs text-muted-foreground">Spreadsheets, CSV exports and PDF documents</p>
              </div>
              <div className="mt-4 space-y-2">
                {[
                  { n: "stock-report-december.xlsx", p: 100 },
                  { n: "pos-sales-export.csv", p: 100 },
                  { n: "supplier-invoices.pdf", p: 64 },
                ].map((f) => (
                  <div key={f.n} className="rounded-lg border bg-card p-3">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="flex min-w-0 items-center gap-2"><FileSearch className="size-3.5 shrink-0 text-muted-foreground" /><span className="truncate font-medium">{f.n}</span></span>
                      <span className="tabular-nums text-muted-foreground">{f.p}%</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${f.p}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="adams" className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div className="order-2 rounded-2xl border bg-card p-5 shadow-card lg:order-1">
            <div className="flex items-center gap-3 border-b pb-4">
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground"><Bot className="size-4" /></span>
              <div><p className="text-sm font-semibold">ADAMS</p><p className="text-xs text-muted-foreground">Retail risk assistant</p></div>
            </div>
            <div className="space-y-3 pt-4 text-sm">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground">How can I reduce retail losses?</div>
              <div className="w-fit max-w-[92%] rounded-2xl rounded-bl-md bg-muted px-4 py-3">
                Most losses come from four places: stock shrinkage, till losses, receiving errors and physical theft. Based on your audits, I would start with refund approvals and weekly blind counts on fast-moving lines.
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {["Analyse my business risks", "Review my latest audit findings"].map((s) => (
                  <span key={s} className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground">{s}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="text-sm font-semibold text-primary">ADAMS AI assistant</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">A retail risk specialist you can ask anything</h2>
            <p className="mt-3 text-muted-foreground">ADAMS knows your business profile and your audit history, so its advice is specific to your stores rather than generic checklists.</p>
            <ul className="mt-6 space-y-3">
              {["Analyse risks across all your audits", "Explain findings and what to fix first", "Recommend controls for inventory, cash and procurement", "Type or speak your question, and listen to the answer"].map((t) => (
                <li key={t} className="flex gap-3 text-sm"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" /> {t}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="monitoring" className="scroll-mt-20 bg-navy text-navy-foreground">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-primary-glow">Retail risk monitoring</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Watch the areas where retailers lose the most</h2>
              <p className="mt-3 text-navy-foreground/70">Findings are grouped by business area so you can see at a glance where your exposure sits.</p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {MONITORING.map((m) => (
                <div key={m.title} className="rounded-xl border border-navy-foreground/15 bg-navy-foreground/5 p-5">
                  <m.icon className="size-5 text-primary-glow" />
                  <h3 className="mt-3 font-semibold">{m.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-foreground/70">{m.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="benefits" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">Business benefits</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Built to protect your margin</h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {BENEFITS.map((b) => (
              <div key={b.title} className="card-surface flex gap-4 p-6">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><b.icon className="size-5" /></span>
                <div><h3 className="font-semibold">{b.title}</h3><p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{b.text}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-20 border-y bg-card">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-primary">How it works</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Four steps from sign-up to safer stores</h2>
            </div>
            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-xl border bg-background p-5">
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span>
                  <h3 className="mt-4 font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-20 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-semibold text-primary">FAQs</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Frequently asked questions</h2>
          </div>
          <Accordion type="single" collapsible className="mt-8">
            {FAQS.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left text-base font-medium">{f.q}</AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section className="px-4 pb-20 sm:px-6">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-hero px-6 py-14 text-center text-navy-foreground sm:px-12">
            <div className="absolute inset-0 bg-grid" aria-hidden="true" />
            <div className="relative">
              <BarChart3 className="mx-auto size-8 text-primary-glow" />
              <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Start protecting your business today</h2>
              <p className="mx-auto mt-3 max-w-xl text-navy-foreground/75">Create your account, complete your business profile and run your first audit in minutes.</p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-11 w-full bg-card px-6 text-primary hover:bg-card/90 sm:w-auto"><Link to="/register">Get Started <ArrowRight className="size-4" /></Link></Button>
                <Button asChild size="lg" variant="outline" className="h-11 w-full border-navy-foreground/30 bg-transparent px-6 text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground sm:w-auto"><Link to="/login">Sign In</Link></Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Logo />
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">AI-powered retail risk management, store auditing and loss prevention.</p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground" aria-label="Footer">
            {NAV.map((n) => <a key={n.href} href={n.href} className="hover:text-foreground">{n.label}</a>)}
            <Link to="/login" className="hover:text-foreground">Sign In</Link>
            <Link to="/register" className="hover:text-foreground">Get Started</Link>
          </nav>
        </div>
        <div className="border-t">
          <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted-foreground sm:px-6">© 2026 Retail Protect. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
