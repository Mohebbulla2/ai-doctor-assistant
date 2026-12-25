import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConsultationList } from "@/components/ConsultationList";
import { useUserData } from "@/lib/storage";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({
    meta: [
      { title: "My Reports & Consultations | AI Doctor Assistant" },
      {
        name: "description",
        content: "Review your saved AI consultations and download your health reports.",
      },
      { property: "og:title", content: "My Reports & Consultations | AI Doctor Assistant" },
      {
        property: "og:description",
        content: "Review your saved AI consultations and download your health reports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { user } = Route.useRouteContext();
  const { consultations } = useUserData(user.id);
  const reports = consultations.filter((c) => c.report).length;
  const name = (user.user_metadata?.["full_name"] as string | undefined) || user.email || undefined;

  return (
    <div className="bg-section">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold text-navy">
              <FileText className="h-7 w-7 text-primary" /> Reports & History
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {consultations.length} consultations · {reports} reports
            </p>
          </div>
          <Button variant="hero" asChild>
            <Link to="/consult/$id" params={{ id: "ai" }}>
              <Plus /> New Consultation
            </Link>
          </Button>
        </div>
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-soft">
          {consultations.length ? (
            <ConsultationList consultations={consultations} patient={name} />
          ) : (
            <div className="py-10 text-center">
              <div className="text-5xl">📋</div>
              <p className="mt-4 font-semibold text-navy">No consultations yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Your chats and health reports will appear here.
              </p>
              <Button variant="default" className="mt-6" asChild>
                <Link to="/consult/$id" params={{ id: "ai" }}>
                  Talk to the AI Health Assistant
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
