import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AuthLayout, FieldError } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";
import { EMAIL_RE, passwordProblem } from "@/lib/validation";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create your account — Retail Protect" },
      { name: "description", content: "Create a Retail Protect account and run your first retail audit." },
      { property: "og:title", content: "Create your account — Retail Protect" },
      { property: "og:description", content: "Create a Retail Protect account and run your first retail audit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegisterPage,
});


type Errors = { name?: string; email?: string; password?: string; confirm?: string };

function RegisterPage() {
  const { register } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (form.name.trim().length < 2) next.name = "Enter your full name.";
    if (!form.email.trim()) next.email = "Enter your email address.";
    else if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter a valid email address.";
    const problem = passwordProblem(form.password);
    if (problem) next.password = problem;
    if (!form.confirm) next.confirm = "Confirm your password.";
    else if (form.confirm !== form.password) next.confirm = "The passwords do not match.";
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0) return;
    const result = register(form.name, form.email, form.password);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    toast.success("Account created. Let's set up your business profile.");
    void navigate({ to: "/business-profile" });
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start auditing your stores and monitoring risk."
      footer={<>Already have an account? <Link to="/login" className="font-medium text-primary hover:underline">Sign in</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {formError}
          </div>
        )}
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input id="name" autoComplete="name" value={form.name} onChange={set("name")} aria-invalid={!!errors.name} aria-describedby="name-error" className="mt-1.5 h-10" />
          <FieldError id="name-error" message={errors.name} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} aria-invalid={!!errors.email} aria-describedby="email-error" className="mt-1.5 h-10" placeholder="you@business.com" />
          <FieldError id="email-error" message={errors.email} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative mt-1.5">
            <Input id="password" type={show ? "text" : "password"} autoComplete="new-password" value={form.password} onChange={set("password")} aria-invalid={!!errors.password} aria-describedby="password-error" className="h-10 pr-10" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password ? <FieldError id="password-error" message={errors.password} /> : <p className="mt-1.5 text-xs text-muted-foreground">At least 8 characters, with a letter and a number.</p>}
        </div>
        <div>
          <Label htmlFor="confirm">Confirm password</Label>
          <Input id="confirm" type={show ? "text" : "password"} autoComplete="new-password" value={form.confirm} onChange={set("confirm")} aria-invalid={!!errors.confirm} aria-describedby="confirm-error" className="mt-1.5 h-10" />
          <FieldError id="confirm-error" message={errors.confirm} />
        </div>
        <Button type="submit" className="h-10 w-full">Create account</Button>
        <p className="text-center text-xs text-muted-foreground">This prototype keeps your account in this browser only.</p>
      </form>
    </AuthLayout>
  );
}
