import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PlanInfo } from "@/lib/plans";
import { cn } from "@/lib/utils";

const styles = {
  free: { icon: "💙", bar: "bg-plan-free", check: "text-primary", button: "plan-free" as const },
  pro: { icon: "⚡", bar: "bg-plan-pro", check: "text-violet", button: "plan-pro" as const },
  premium: { icon: "👑", bar: "bg-plan-premium", check: "text-pro", button: "plan-premium" as const },
};

export function PlanCard({
  plan,
  current,
  onSelect,
}: {
  plan: PlanInfo;
  current?: boolean;
  onSelect: () => void;
}) {
  const s = styles[plan.id];
  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-2xl border bg-card p-7 shadow-soft",
        plan.popular ? "border-violet/40 ring-2 ring-violet/30" : "border-border",
      )}
    >
      <div className={cn("absolute inset-x-0 top-0 h-1.5", s.bar)} />
      {plan.popular && (
        <span className="absolute right-5 top-5 rounded-full bg-plan-pro px-3 py-1 text-xs font-bold text-primary-foreground">
          Most Popular
        </span>
      )}
      <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl text-2xl", s.bar)}>{s.icon}</div>
      <h3 className="mt-5 text-xl font-bold text-navy">{plan.name}</h3>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-4xl font-extrabold text-navy">${plan.price}</span>
        <span className="text-sm text-muted-foreground">/month</span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{plan.tagline}</p>
      <ul className="mt-6 flex-1 space-y-3">
        {plan.features.map((f) => (
          <li key={f} className="flex gap-2.5 text-sm text-navy/85">
            <Check className={cn("mt-0.5 h-4 w-4 shrink-0", s.check)} />
            {f}
          </li>
        ))}
      </ul>
      <Button variant={s.button} size="lg" className="mt-8 w-full" onClick={onSelect} disabled={current}>
        {current ? "Current Plan" : plan.cta}
      </Button>
    </div>
  );
}
