import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { DoctorCard } from "@/components/DoctorCard";
import { Button } from "@/components/ui/button";
import { doctors } from "@/lib/doctors";
import { ContactUsageBanner } from "@/components/ContactUsageBanner";
import { AiAssistantCard } from "@/components/AiAssistantCard";
export const Route = createFileRoute("/doctors")({
  head: () => ({
    meta: [
      { title: "Find Doctors | AI Doctor Assistant" },
      {
        name: "description",
        content: "Browse six doctor profiles, specialties and demo availability.",
      },
      { property: "og:title", content: "Find Doctors | AI Doctor Assistant" },
      {
        property: "og:description",
        content: "Explore doctor profiles and demo appointment booking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DoctorsPage,
});
function DoctorsPage() {
  const [query, setQuery] = useState("");
  const [specialty, setSpecialty] = useState("all");
  const [available, setAvailable] = useState(false);
  const list = useMemo(
    () =>
      doctors.filter(
        (d) =>
          (!available || d.availability === "available") &&
          (specialty === "all" || d.specialtyKey === specialty) &&
          [d.name, d.specialty, d.hospital].some((s) =>
            s.toLowerCase().includes(query.trim().toLowerCase()),
          ),
      ),
    [query, specialty, available],
  );
  return (
    <div className="bg-section">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h1 className="text-center text-4xl font-bold text-navy">Find Doctors</h1>
        <div className="mx-auto mt-6 max-w-4xl space-y-4">
          <ContactUsageBanner />
        </div>
        <div className="relative mx-auto mt-8 max-w-xl">
          <Search className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
          <input
            aria-label="Search doctors"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, specialty or hospital…"
            className="h-12 w-full rounded-xl border border-border bg-card pl-11 pr-4 text-sm"
          />
        </div>
        <div className="mt-8">
          <AiAssistantCard />
        </div>
        <h2 className="mt-8 text-center text-sm font-semibold text-navy">
          Or choose a doctor directly
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Button
            variant={specialty === "all" ? "default" : "outline"}
            onClick={() => setSpecialty("all")}
          >
            All specialties
          </Button>
          {doctors.map((d) => (
            <Button
              key={d.id}
              variant={specialty === d.specialtyKey ? "default" : "outline"}
              onClick={() => setSpecialty(d.specialtyKey)}
            >
              {d.specialty}
            </Button>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-center gap-3">
          <label htmlFor="availability" className="text-sm text-navy">
            Availability
          </label>
          <select
            id="availability"
            value={available ? "available" : "all"}
            onChange={(e) => setAvailable(e.target.value === "available")}
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
          >
            <option value="all">All</option>
            <option value="available">Available now</option>
          </select>
        </div>
        {list.length ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((d) => (
              <DoctorCard doctor={d} key={d.id} />
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-muted-foreground">No doctors match your search</p>
        )}
      </div>
    </div>
  );
}
