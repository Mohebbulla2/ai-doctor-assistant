import { createFileRoute, Link } from "@tanstack/react-router";
import { Calendar, Clock, FileText, Heart, MessageCircle, Plus, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DoctorCard } from "@/components/DoctorCard";
import { ConsultationList } from "@/components/ConsultationList";
import { ContactUsageBanner } from "@/components/ContactUsageBanner";
import { doctors } from "@/lib/doctors";
import { FREE_DOCTOR_CONTACTS, countReportsInMonth, contactUsage } from "@/lib/plans";
import { useUserData } from "@/lib/storage";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Medical Dashboard | AI Doctor Assistant" },
      {
        name: "description",
        content: "Your AI consultations, health reports and specialists in one place.",
      },
      { property: "og:title", content: "Medical Dashboard | AI Doctor Assistant" },
      {
        property: "og:description",
        content: "Your AI consultations, health reports and specialists in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = Route.useRouteContext();
  const { consultations, plan, contacts, appointments } = useUserData(user.id);
  const reports = consultations.filter((c) => c.report);
  const usedThisMonth = countReportsInMonth(reports.map((c) => c.report?.generatedAt ?? 0));
  const pct = Math.min(100, (contactUsage(contacts).used / FREE_DOCTOR_CONTACTS) * 100);
  const name =
    (user.user_metadata?.["full_name"] as string | undefined) ||
    (user.user_metadata?.["name"] as string | undefined) ||
    user.email?.split("@")[0];

  const statCards = [
    {
      label: "Total Consultations",
      value: consultations.length,
      icon: MessageCircle,
      bg: "bg-sky-soft",
      chip: "bg-primary",
    },
    {
      label: "Reports Generated",
      value: reports.length,
      icon: FileText,
      bg: "bg-mint-soft",
      chip: "bg-success",
    },
    {
      label: "Doctors",
      value: doctors.length,
      icon: Users,
      bg: "bg-violet-soft",
      chip: "bg-violet",
    },
    { label: "Success Rate", value: "98%", icon: Heart, bg: "bg-pro-soft", chip: "bg-pro" },
  ];

  return (
    <div className="bg-section">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <ContactUsageBanner />
        {/* Header + stats */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-primary">Medical Dashboard</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Welcome back{name ? `, ${name}` : ""}! Manage your AI medical consultations.
              </p>
            </div>
            <Button variant="hero" asChild>
              <Link to="/consult/$id" params={{ id: "ai" }}>
                <Plus /> Start New Consultation
              </Link>
            </Button>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {statCards.map((s) => (
              <div key={s.label} className={`rounded-xl ${s.bg} p-4`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-navy/70">{s.label}</div>
                    <div className="mt-1 text-2xl font-bold text-navy">{s.value}</div>
                  </div>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${s.chip} text-primary-foreground`}
                  >
                    <s.icon className="h-4 w-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-xl border border-primary/15 bg-primary-soft p-4">
            {plan === "free" ? (
              <>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-semibold text-primary">
                    <span className="h-2 w-2 rounded-full bg-primary" /> Free Plan Usage
                  </span>
                  <span className="rounded-full bg-card px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {usedThisMonth} reports · unlimited
                  </span>
                </div>
                <p className="mt-3 text-sm text-navy">
                  Doctor contacts used: {contactUsage(contacts).used}/3
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {contactUsage(contacts).resetAt
                    ? `Resets on ${new Date(contactUsage(contacts).resetAt ?? 0).toLocaleDateString()}`
                    : "Your 30-day period starts with your first doctor contact."}
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-card">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-primary">
                  {plan === "pro" ? "⚡ Pro Plan" : "👑 Premium Plan"} — unlimited reports & doctor
                  contacts
                </span>
                <span className="text-xs text-muted-foreground">
                  {usedThisMonth} reports this month
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Consultations */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
          {consultations.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-primary-soft text-5xl shadow-card">
                👨‍⚕️
              </div>
              <h2 className="mt-6 text-2xl font-bold text-navy">Start Your Medical Journey</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                Connect with AI-powered medical specialists for instant consultations and
                personalized healthcare guidance.
              </p>
              <div className="mx-auto mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  [Users, "AI Health Assistant", "First-aid guidance"],
                  [Clock, "24/7 Available", "Instant access"],
                  [FileText, "Detailed Reports", "Comprehensive analysis"],
                  [Calendar, "Track Progress", "Health monitoring"],
                ].map(([Icon, t, s]) => {
                  const I = Icon as typeof Users;
                  return (
                    <div key={t as string} className="rounded-xl border border-border p-3">
                      <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <I className="h-4 w-4" />
                      </span>
                      <div className="mt-2 text-xs font-semibold text-navy">{t as string}</div>
                      <div className="text-[11px] text-muted-foreground">{s as string}</div>
                    </div>
                  );
                })}
              </div>
              <Button variant="hero" className="mt-8" asChild>
                <Link to="/consult/$id" params={{ id: "ai" }}>
                  <Plus /> Start New Consultation
                </Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-navy">Recent Consultations</h2>
                <Link to="/history" className="text-sm font-semibold text-primary hover:underline">
                  View all
                </Link>
              </div>
              <div className="mt-2">
                <ConsultationList consultations={consultations.slice(0, 5)} patient={name} />
              </div>
            </>
          )}
        </section>

        <section>
          <h2 className="text-xl font-bold text-navy">My Appointments</h2>
          {appointments.length ? (
            <ul className="mt-4 divide-y divide-border">
              {appointments.map((a) => (
                <li key={a.id} className="py-4">
                  <p className="font-semibold text-navy">
                    {doctors.find((d) => d.id === a.doctorId)?.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {a.date} · {a.time} · {a.patient}
                  </p>
                  <p className="text-sm">{a.reason}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Appointment saved (demo). The doctor has not been notified.
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No appointments yet</p>
          )}
        </section>
        <section>
          <h2 className="text-2xl font-bold text-navy">Doctors</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((d) => (
              <DoctorCard key={d.id} doctor={d} variant="dashboard" />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
