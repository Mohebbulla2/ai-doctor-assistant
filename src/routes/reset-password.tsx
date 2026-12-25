import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { AiDoctorAvatar } from "@/components/AiDoctorAvatar";
import { PasswordField } from "@/components/PasswordField";
import { supabase } from "@/integrations/supabase/client";
import { resetPasswordSchema } from "@/lib/auth-validation";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — AI Doctor Assistant" },
      {
        name: "description",
        content: "Securely reset the password for your AI Doctor Assistant account.",
      },
      { property: "og:title", content: "Reset Password — AI Doctor Assistant" },
      { property: "og:description", content: "Choose a new password for your AI Doctor account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});
function ResetPasswordPage() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    const refreshRecovery = () => {
      const params = new URLSearchParams(window.location.hash.slice(1));
      // The root subscriber retains the flag when the client consumes the hash.
      setRecovery(
        params.get("type") === "recovery" || sessionStorage.getItem("aidoc:recovery") === "true",
      );
    };
    refreshRecovery();
    window.addEventListener("aidoc-recovery", refreshRecovery);
    return () => window.removeEventListener("aidoc-recovery", refreshRecovery);
  }, []);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = resetPasswordSchema.safeParse({ password, confirm });
    if (!result.success) {
      setErrors(
        Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])),
      );
      return;
    }
    if (!recovery) return;
    setBusy(true);
    setErrors({});
    try {
      const { error } = await supabase.auth.updateUser({ password: result.data.password });
      if (error) throw error;
      sessionStorage.removeItem("aidoc:recovery");
      setDone(true);
    } catch (error) {
      setErrors({
        form:
          error instanceof Error
            ? error.message
            : "Could not reset your password. Please request a new link.",
      });
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="bg-hero px-4 py-16">
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 shadow-soft">
        <AiDoctorAvatar className="mx-auto h-14 w-14 text-2xl" />
        <h1 className="mt-4 text-center text-2xl font-bold text-navy">Reset your password</h1>
        {done ? (
          <p role="status" className="mt-6 text-center text-navy">
            Your password has been updated.{" "}
            <Link to="/dashboard" className="text-primary">
              Continue to Dashboard
            </Link>
          </p>
        ) : !recovery ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Open the reset link from your email to choose a new password.{" "}
            <Link to="/auth" search={{ mode: "signin" }} className="text-primary">
              Request a new link
            </Link>
          </p>
        ) : (
          <form noValidate onSubmit={submit} className="mt-6 space-y-4">
            <PasswordField
              id="new-password"
              label="New password"
              value={password}
              onChange={setPassword}
              error={errors["password"]}
              autoComplete="new-password"
            />
            <PasswordField
              id="confirm-password"
              label="Confirm password"
              value={confirm}
              onChange={setConfirm}
              error={errors["confirm"]}
              autoComplete="new-password"
            />
            {errors["form"] && (
              <p role="alert" className="text-sm text-destructive">
                {errors["form"]}
              </p>
            )}
            <Button type="submit" disabled={busy} className="h-11 w-full">
              {busy ? "Saving…" : "Save new password"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
