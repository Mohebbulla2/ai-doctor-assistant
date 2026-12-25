import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI Doctor Assistant — Instant AI Medical Consultations" },
      {
        name: "description",
        content:
          "Chat with AI specialist doctors 24/7, get personalized treatment guidance and download comprehensive health reports.",
      },
      { property: "og:title", content: "AI Doctor Assistant — Instant AI Medical Consultations" },
      {
        property: "og:description",
        content: "Chat with AI specialist doctors 24/7 and get personalized health reports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const features = [
  {
    emoji: "🔍",
    title: "Smart Doctor Search",
    text: "Find the perfect specialist based on your symptoms and medical needs with our AI-powered search.",
  },
  {
    emoji: "💬",
    title: "Real-time Consultation",
    text: "Chat with AI doctors instantly and get immediate medical advice and treatment recommendations.",
  },
  {
    emoji: "💊",
    title: "Personalized Treatment",
    text: "Receive customized medicine suggestions and health guidelines tailored to your specific condition.",
  },
  {
    emoji: "📋",
    title: "Automated Reports",
    text: "Get comprehensive medical reports automatically generated after each consultation session.",
  },
  {
    emoji: "⏰",
    title: "24/7 Availability",
    text: "Access medical consultation anytime, anywhere with our round-the-clock AI doctor service.",
  },
  {
    emoji: "🔒",
    title: "Secure & Private",
    text: "Your conversations stay tied to your account and private to you.",
  },
];

const stats = [
  ["6", "Demo Doctor Profiles"],
  ["AI", "First-Aid Guidance"],
  ["PDF", "Health Report"],
  ["24/7", "AI Assistant"],
];

const steps = [
  {
    emoji: "📝",
    title: "Describe Your Problem",
    text: "Tell us your symptoms or health concern in your own words.",
  },
  {
    emoji: "👨‍⚕️",
    title: "Choose a Specialist",
    text: "Pick the AI doctor that matches your needs, or start with a General Physician.",
  },
  {
    emoji: "💬",
    title: "Chat in Real Time",
    text: "Answer a few follow-up questions so the doctor understands you.",
  },
  {
    emoji: "💊",
    title: "Get Recommendations",
    text: "Receive possible causes, home care and when to see a real doctor.",
  },
  {
    emoji: "📋",
    title: "Download Your Report",
    text: "Generate a structured health report and save it as a PDF.",
  },
];

function Home() {
  const { user, loading } = useAuth();

  return (
    <>
      {/* Hero */}
      <section className="bg-hero">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:py-28">
          <div className="flex justify-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-soft text-2xl shadow-card">
              🩺
            </span>
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-mint-soft text-2xl shadow-card">
              💊
            </span>
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-soft text-2xl shadow-card">
              🤖
            </span>
          </div>
          <h1 className="mt-8 text-4xl font-extrabold tracking-tight text-navy sm:text-6xl">
            AI Doctor Assistant
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Get instant medical consultation with our AI-powered doctor. Find the right specialist,
            get personalized treatment recommendations, and receive comprehensive health reports.
          </p>
          <div className="mt-10 flex min-h-12 flex-wrap justify-center gap-4">
            {loading ? null : user ? (
              <Button variant="hero" size="lg" asChild>
                <Link to="/dashboard">
                  📊 Dashboard <ArrowRight />
                </Link>
              </Button>
            ) : (
              <>
                <Button variant="hero" size="lg" asChild>
                  <Link to="/consult/$id" params={{ id: "ai" }}>
                    Start Consultation
                  </Link>
                </Button>
                <Button variant="outline-primary" size="lg" asChild>
                  <Link to="/doctors">Browse Doctors</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">Why Choose Our AI Doctor?</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Experience the future of healthcare with advanced AI technology that provides accurate,
            fast, and personalized medical assistance.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-border bg-feature p-6 shadow-card transition-transform hover:-translate-y-1"
            >
              <div className="text-3xl" aria-hidden>
                {f.emoji}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-navy">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-2 gap-6 rounded-2xl bg-stats px-6 py-10 text-center text-primary-foreground shadow-soft md:grid-cols-4">
          {stats.map(([v, l]) => (
            <div key={l}>
              <div className="text-3xl font-extrabold sm:text-4xl">{v}</div>
              <div className="mt-1 text-sm opacity-90">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-section">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-navy sm:text-4xl">How It Works</h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Get medical consultation in just 5 simple steps. Our streamlined process ensures you
              receive quality healthcare quickly and efficiently.
            </p>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s, i) => (
              <div key={s.title} className="text-center">
                <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl shadow-glow">
                  {s.emoji}
                  <span className="absolute -bottom-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-success text-xs font-bold text-success-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-5 font-semibold text-navy">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-3xl bg-cta px-6 py-16 text-center text-primary-foreground shadow-soft">
          <div className="text-4xl" aria-hidden>
            🩺
          </div>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">Ready to feel better?</h2>
          <p className="mx-auto mt-4 max-w-xl opacity-90">
            Start a free consultation with our AI Health Assistant today — no waiting rooms, no
            appointments.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button variant="light" size="lg" asChild>
              {user ? (
                <Link to="/dashboard">
                  Go to Dashboard <ArrowRight />
                </Link>
              ) : (
                <Link to="/consult/$id" params={{ id: "ai" }}>
                  Start Free Consultation <ArrowRight />
                </Link>
              )}
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-primary-foreground/60 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              asChild
            >
              <Link to="/pricing">View Plans</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
