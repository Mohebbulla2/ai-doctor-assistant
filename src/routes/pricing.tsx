import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { PlanCard } from "@/components/PlanCard";
import { plans, type PlanId } from "@/lib/plans";
import { setPlan, useUserData } from "@/lib/storage";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — Choose Your Health Plan | AI Doctor Assistant" },
      { name: "description", content: "Free, Pro and Premium plans for AI medical consultations, unlimited reports and family accounts." },
      { property: "og:title", content: "Choose Your Health Plan — AI Doctor" },
      { property: "og:description", content: "Free, Pro ($29) and Premium ($59) plans for AI medical consultations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PricingPage,
});

const faqs = [
  { q: "Can I upgrade or downgrade my plan anytime?", a: "Yes, you can change your plan at any time. Changes take effect immediately." },
  { q: "Is there a limit on health reports?", a: "No. Health reports are unlimited on every plan, including Free." },
  { q: "Are the AI doctors licensed medical professionals?", a: "No. Our AI doctors give general guidance and should not replace professional medical advice. Always consult a licensed doctor for serious conditions." },
  { q: "Is my health data private?", a: "Your consultations are linked to your account and are not shared with other users." },
];

function PricingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { plan: current } = useUserData(user?.id);

  function choose(id: PlanId) {
    if (!user) {
      navigate({ to: "/auth", search: { mode: "signup", redirect: "/pricing" } });
      return;
    }
    if (id === "free") {
      setPlan(user.id, "free");
      navigate({ to: "/dashboard" });
      return;
    }
    setPlan(user.id, id);
    toast.success(`${id === "pro" ? "Pro" : "Premium"} plan activated (demo — no payment taken).`);
  }

  return (
    <>
      <section className="bg-pricing">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 text-center sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-4 py-1.5 text-xs font-semibold text-primary shadow-card">
            University prototype — demo pricing, no real payments.
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl">
            <span className="text-gradient">Choose Your Health Plan</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-muted-foreground">
            Get instant access to AI-powered medical consultations with specialized doctors. Choose the
            plan that fits your healthcare needs.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs font-medium text-navy">
            {[
              ["bg-success", "Secure"],
              ["bg-primary", "Private"],
              ["bg-violet", "24/7 Available"],
            ].map(([dot, label]) => (
              <span key={label} className="flex items-center gap-2 rounded-full bg-card px-3 py-1.5 shadow-card">
                <span className={`h-2 w-2 rounded-full ${dot}`} /> {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto -mt-16 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((p) => (
            <PlanCard key={p.id} plan={p} current={!!user && current === p.id} onSelect={() => choose(p.id)} />
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center gap-3">
          <p className="text-xs text-muted-foreground">Demo project. Payments are not real.</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
        <h2 className="text-center text-3xl font-bold text-navy">Frequently Asked Questions</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {faqs.map((f) => (
            <div key={f.q} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <h3 className="font-semibold text-navy">{f.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
