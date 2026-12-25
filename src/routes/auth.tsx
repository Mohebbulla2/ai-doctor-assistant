import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AiDoctorAvatar } from "@/components/AiDoctorAvatar";
import { PasswordField } from "@/components/PasswordField";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/use-auth";
import { emailSchema, safeAuthRedirect, signInSchema, signUpSchema } from "@/lib/auth-validation";

type Mode = "signin" | "signup";
export const Route = createFileRoute("/auth")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { mode?: Mode | undefined; redirect?: string | undefined } => ({
    mode: search["mode"] === "signup" ? "signup" : "signin",
    redirect: typeof search["redirect"] === "string" ? search["redirect"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign In or Sign Up — AI Doctor Assistant" },
      {
        name: "description",
        content:
          "Access your AI Doctor account or create an account for first-aid guidance and specialist matching.",
      },
      { property: "og:title", content: "Your Account — AI Doctor Assistant" },
      { property: "og:description", content: "Sign in or create your AI Doctor account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const mode = search.mode ?? "signin";
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const target = safeAuthRedirect(search.redirect);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!loading && user) void navigate({ to: target, replace: true });
  }, [user, loading, navigate, target]);
  useEffect(() => {
    setErrors({});
    setNotice("");
  }, [mode]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = (mode === "signup" ? signUpSchema : signInSchema).safeParse({
      email,
      password,
      name,
      confirm,
      agreed,
    });
    if (!result.success) {
      setErrors(
        Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])),
      );
      return;
    }
    setErrors({});
    setNotice("");
    setBusy(true);
    sessionStorage.setItem("aidoc:post-auth", target);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: result.data.email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth?redirect=${encodeURIComponent(target)}`,
            data: { full_name: name.trim() },
          },
        });
        if (error) throw error;
        if (!data.session) setNotice("Check your email to confirm your account before signing in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: result.data.email,
          password,
        });
        if (error) throw error;
      }
    } catch (error) {
      sessionStorage.removeItem("aidoc:post-auth");
      setErrors({
        form:
          error instanceof Error && /invalid login credentials/i.test(error.message)
            ? "Wrong email or password."
            : error instanceof Error
              ? error.message
              : "Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function forgotPassword() {
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setErrors({ email: result.error.issues[0]?.message ?? "Enter a valid email address." });
      return;
    }
    setBusy(true);
    setErrors({});
    setNotice("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(result.data, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setNotice("Check your email for the reset link.");
    } catch (error) {
      setErrors({
        form:
          error instanceof Error
            ? error.message
            : "Could not send the reset link. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function oauth() {
    setBusy(true);
    setErrors({});
    sessionStorage.setItem("aidoc:post-auth", target);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        sessionStorage.removeItem("aidoc:post-auth");
        setErrors({ form: result.error.message ?? "Google sign-in failed. Please try again." });
      }
    } catch {
      setErrors({ form: "Google sign-in failed. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-hero px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <div className="text-center">
          <AiDoctorAvatar className="mx-auto h-14 w-14 text-2xl" />
          <h1 className="mt-4 text-2xl font-bold text-navy">
            {mode === "signup" ? "Create your account" : "Welcome back"}
          </h1>
        </div>
        <div
          role="tablist"
          aria-label="Account access"
          className="mt-6 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1"
        >
          {(["signin", "signup"] as const).map((tab) => (
            <Button asChild variant={mode === tab ? "default" : "ghost"} key={tab} disabled={busy}>
              <Link
                role="tab"
                aria-selected={mode === tab}
                to="/auth"
                search={{ ...search, mode: tab }}
              >
                {tab === "signin" ? "Sign In" : "Sign Up"}
              </Link>
            </Button>
          ))}
        </div>
        <div className="mt-6">
          <GoogleSignInButton busy={busy} signUp={mode === "signup"} onClick={() => void oauth()} />
        </div>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>
        <form onSubmit={submit} noValidate className="space-y-4">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                maxLength={100}
                className="h-11"
                aria-invalid={Boolean(errors["name"])}
              />
              {errors["name"] && (
                <p role="alert" className="text-xs text-destructive">
                  {errors["name"]}
                </p>
              )}
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              maxLength={255}
              className="h-11"
              aria-invalid={Boolean(errors["email"])}
            />
            {errors["email"] && (
              <p role="alert" className="text-xs text-destructive">
                {errors["email"]}
              </p>
            )}
          </div>
          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            error={errors["password"]}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
          />
          {mode === "signup" ? (
            <>
              <PasswordField
                id="confirm"
                label="Confirm password"
                value={confirm}
                onChange={setConfirm}
                error={errors["confirm"]}
                autoComplete="new-password"
              />
              <div>
                <div className="flex items-start gap-2">
                  <Checkbox
                    id="prototype"
                    checked={agreed}
                    onCheckedChange={(value) => setAgreed(value === true)}
                    className="mt-0.5"
                  />
                  <Label htmlFor="prototype" className="text-sm leading-5">
                    I agree this is a prototype for educational purposes
                  </Label>
                </div>
                {errors["agreed"] && (
                  <p role="alert" className="mt-1 text-xs text-destructive">
                    {errors["agreed"]}
                  </p>
                )}
              </div>
            </>
          ) : (
            <Button
              type="button"
              variant="link"
              className="h-auto p-0 text-sm"
              disabled={busy}
              onClick={() => void forgotPassword()}
            >
              Forgot password?
            </Button>
          )}
          {errors["form"] && (
            <p role="alert" className="text-sm text-destructive">
              {errors["form"]}
            </p>
          )}
          {notice && (
            <p role="status" className="rounded-lg bg-success-soft p-3 text-sm text-navy">
              {notice}
            </p>
          )}
          <Button type="submit" className="h-11 w-full" disabled={busy}>
            {busy && (
              <span
                role="status"
                aria-label="Loading"
                className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
              />
            )}
            {mode === "signup" ? "Create Account" : "Sign In"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {mode === "signup" ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link
            to="/auth"
            search={{ ...search, mode: mode === "signup" ? "signin" : "signup" }}
            className="font-semibold text-primary hover:underline"
          >
            {mode === "signup" ? "Sign in" : "Sign up"}
          </Link>
        </p>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
