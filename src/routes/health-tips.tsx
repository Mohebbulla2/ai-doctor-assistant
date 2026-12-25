import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, Heart, Search, Users } from "lucide-react";
import { TipCard } from "@/components/TipCard";
import { tipCategories, tips } from "@/lib/tips";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/health-tips")({
  head: () => ({
    meta: [
      { title: "Daily Health Tips & Insights | AI Doctor Assistant" },
      { name: "description", content: "Evidence-based tips on hydration, sleep, fitness, nutrition, stress, posture, eye care and immunity." },
      { property: "og:title", content: "Daily Health Tips & Insights" },
      { property: "og:description", content: "Simple, expert-backed habits for better everyday health." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HealthTipsPage,
});

function HealthTipsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tips.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (!q) return true;
      return [t.title, t.description, t.category, ...t.bullets].some((s) => s.toLowerCase().includes(q));
    });
  }, [query, category]);

  const chips = ["All", ...tipCategories];

  return (
    <div className="bg-section">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success-soft px-4 py-1.5 text-xs font-semibold text-success">
            🌿 Expert Health Guidance
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-navy sm:text-5xl">
            Daily Health <span className="text-success">Tips &amp; Insights</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Discover evidence-based health tips to improve your well-being. From nutrition to fitness,
            mental health to sleep — we've got you covered.
          </p>
          <div className="relative mx-auto mt-8 max-w-xl">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search health tips, categories, or keywords..."
              className="h-12 w-full rounded-xl border border-border bg-card pl-11 pr-4 text-sm text-navy shadow-card placeholder:text-muted-foreground focus:border-success focus:outline-none focus:ring-2 focus:ring-success/20"
            />
          </div>
          <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-4">
            {[
              [FileText, "50+", "Health Articles"],
              [Heart, "95%", "Success Rate"],
              [Users, "10K+", "Daily Readers"],
            ].map(([Icon, v, l]) => {
              const I = Icon as typeof Users;
              return (
                <div key={l as string}>
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-card text-success shadow-card">
                    <I className="h-5 w-5" />
                  </div>
                  <div className="mt-2 text-xl font-bold text-navy">{v as string}</div>
                  <div className="text-xs text-muted-foreground">{l as string}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-2">
          {chips.map((c) => {
            const count = c === "All" ? tips.length : tips.filter((t) => t.category === c).length;
            const active = category === c;
            return (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-success bg-success text-success-foreground"
                    : "border-border bg-card text-navy hover:border-success hover:text-success",
                )}
              >
                {c}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-xs",
                    active ? "bg-success-foreground/25" : "bg-muted text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {list.length ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((t) => (
              <TipCard key={t.id} tip={t} />
            ))}
          </div>
        ) : (
          <div className="mt-12 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <div className="text-4xl">🔍</div>
            <p className="mt-3 font-semibold text-navy">No tips found</p>
            <p className="text-sm text-muted-foreground">Try another keyword or category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
