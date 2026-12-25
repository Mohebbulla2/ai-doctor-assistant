import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useUserData } from "@/lib/storage";
import { contactUsage, FREE_DOCTOR_CONTACTS } from "@/lib/plans";

export function ContactUsageBanner() {
  const { user, loading } = useAuth();
  const { plan, contacts, ready } = useUserData(user?.id);
  const usage = contactUsage(contacts);
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/20 bg-primary-soft p-4"
      aria-label="Doctor contact usage"
      aria-live="polite"
    >
      {loading || (user && !ready) ? (
        <p className="text-sm text-muted-foreground">Loading plan usage…</p>
      ) : !user ? (
        <>
          <p className="text-sm font-semibold text-navy">Sign in to contact doctors</p>
          <Button size="sm" asChild>
            <Link to="/auth">Sign In</Link>
          </Button>
        </>
      ) : plan !== "free" ? (
        <p className="text-sm font-semibold text-primary">Pro plan: unlimited doctor contacts.</p>
      ) : (
        <>
          <div className="min-w-0 flex-1 basis-64">
            <p className="text-sm font-semibold text-navy">
              {usage.resetAt
                ? `Free plan: ${usage.used} of ${FREE_DOCTOR_CONTACTS} doctor contacts used. Resets on ${new Date(usage.resetAt).toLocaleDateString()}.`
                : "Free plan: 0 of 3 doctor contacts used. Your 30 days start with your first contact."}
            </p>
            <progress
              aria-label="Doctor contacts used"
              value={usage.used}
              max={FREE_DOCTOR_CONTACTS}
              className="mt-3 h-2 w-full overflow-hidden rounded-full bg-card accent-primary [&::-webkit-progress-bar]:bg-card [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary"
            />
          </div>
          <Button size="sm" asChild>
            <Link to="/pricing">Upgrade to Pro</Link>
          </Button>
        </>
      )}
    </div>
  );
}
