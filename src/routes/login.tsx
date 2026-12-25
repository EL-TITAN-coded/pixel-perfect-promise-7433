import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AuthLayout, FieldError } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_ADMIN, DEMO_RETAILER } from "@/lib/demo-data";
import { useStore } from "@/lib/store";
import { EMAIL_RE } from "@/lib/validation";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Retail Protect" },
      { name: "description", content: "Sign in to your Retail Protect workspace." },
      { property: "og:title", content: "Sign in — Retail Protect" },
      { property: "og:description", content: "Sign in to your Retail Protect workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});


function LoginPage() {
  const { login, state } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = "Enter your email address.";
    else if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0) return;
    const result = login(email, password, remember);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    toast.success("Welcome back.");
    const role = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())?.role;
    void navigate({ to: role === "admin" ? "/admin" : "/dashboard" });
  };

  const fill = (creds: { email: string; password: string }) => {
    setEmail(creds.email);
    setPassword(creds.password);
    setErrors({});
    setFormError(null);
  };

  return (
    <AuthLayout
      title="Sign in to Retail Protect"
      subtitle="Enter your details to open your workspace."
      footer={<>New to Retail Protect? <Link to="/register" className="font-medium text-primary hover:underline">Create an account</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {formError}
          </div>
        )}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} aria-describedby="email-error" className="mt-1.5 h-10" placeholder="you@business.com" />
          <FieldError id="email-error" message={errors.email} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative mt-1.5">
            <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} aria-describedby="password-error" className="h-10 pr-10" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <FieldError id="password-error" message={errors.password} />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="remember" checked={remember} onCheckedChange={(v) => setRemember(v === true)} />
          <Label htmlFor="remember" className="text-sm font-normal">Remember me on this device</Label>
        </div>
        <Button type="submit" className="h-10 w-full">Sign In</Button>
      </form>

      <div className="mt-6 rounded-xl border bg-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Demonstration accounts</p>
        <p className="mt-1 text-xs text-muted-foreground">This prototype runs on sample data in your browser. Pick an account to fill in the form.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button type="button" variant="outline" size="sm" onClick={() => fill(DEMO_RETAILER)}>Use retailer account</Button>
          <Button type="button" variant="outline" size="sm" onClick={() => fill(DEMO_ADMIN)}>Use administrator account</Button>
        </div>
      </div>
    </AuthLayout>
  );
}
