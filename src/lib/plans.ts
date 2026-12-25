import type { Availability } from "./doctors";

export type PlanId = "free" | "pro" | "premium";

export interface PlanInfo {
  id: PlanId;
  name: string;
  price: number;
  tagline: string;
  features: string[];
  cta: string;
  popular?: boolean;
}

export const plans: PlanInfo[] = [
  {
    id: "free",
    name: "Free Plan",
    price: 0,
    tagline: "Perfect for trying out our AI Doctor services",
    features: [
      "AI Health Assistant (unlimited)",
      "3 doctor contacts per 30 days",
      "Unlimited health reports",
      "Basic health consultations",
      "Email support",
      "Community access",
    ],
    cta: "Get Started Free",
  },
  {
    id: "pro",
    name: "Pro Plan",
    price: 29,
    tagline: "Ideal for regular health monitoring and consultations",
    features: [
      "Everything in Free",
      "Unlimited doctor contacts",
      "Unlimited medical reports",
      "Priority AI consultations",
      "24/7 chat support",
      "Advanced health tracking",
      "Prescription management",
      "Health history analytics",
    ],
    cta: "Upgrade to Pro",
    popular: true,
  },
  {
    id: "premium",
    name: "Premium Plan",
    price: 59,
    tagline: "Complete healthcare solution for families",
    features: [
      "Everything in Pro Plan",
      "Family account (up to 6 members)",
      "Video consultations",
      "Personalized health plans",
      "Medicine delivery integration",
      "Emergency consultation priority",
      "Dedicated health coordinator",
      "Monthly health reports",
    ],
    cta: "Go Premium",
  },
];

export const FREE_DOCTOR_CONTACTS = 3;
export const CONTACT_PERIOD_MS = 30 * 24 * 60 * 60 * 1000;
export function contactUsage(timestamps: number[], now = Date.now()) {
  const ordered = [...timestamps].sort((a, b) => a - b);
  let active: number[] = [];
  for (const ts of ordered) {
    if (active[0] !== undefined && ts >= active[0] + CONTACT_PERIOD_MS) active = [];
    active.push(ts);
  }
  if (active[0] !== undefined && now >= active[0] + CONTACT_PERIOD_MS) active = [];
  return {
    used: active.length,
    resetAt: active[0] !== undefined ? active[0] + CONTACT_PERIOD_MS : null,
  };
}
export function checkContact(
  plan: PlanId,
  availability: Availability,
  timestamps: number[],
  now = Date.now(),
) {
  const usage = contactUsage(timestamps, now);
  if (availability === "unavailable")
    return { ...usage, allowed: false, reason: "unavailable" as const };
  if (plan === "free" && usage.used >= FREE_DOCTOR_CONTACTS)
    return { ...usage, allowed: false, reason: "limit" as const };
  return { ...usage, allowed: true, reason: null };
}
export function canConsult(_plan: PlanId): boolean {
  return true;
}

/** Health reports are unlimited for every plan. */
export function canGenerateReport(_plan: PlanId, _reportsThisMonth: number): boolean {
  return true;
}

export function countReportsInMonth(reportDates: number[], now: Date = new Date()): number {
  return reportDates.filter((ts) => {
    const d = new Date(ts);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;
}
