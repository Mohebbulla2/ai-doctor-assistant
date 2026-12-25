import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Download, FileText, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReportDialog } from "@/components/ReportCard";

import { aiAssistant } from "@/lib/doctors";
import type { Consultation } from "@/lib/storage";

export function ConsultationList({
  consultations,
  patient,
}: {
  consultations: Consultation[];
  patient?: string | undefined;
}) {
  const [active, setActive] = useState<Consultation | null>(null);

  return (
    <>
      <ul className="divide-y divide-border">
        {consultations.map((c) => {
          const doctor = aiAssistant;
          const lastUser = [...c.messages].reverse().find((m) => m.role === "user");
          return (
            <li key={c.id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-2xl">
                🩺
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-navy">{doctor?.name ?? "Doctor"}</span>
                  {c.report && (
                    <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
                      Report ready
                    </span>
                  )}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {lastUser?.content ?? "No messages yet"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(c.updatedAt).toLocaleString()} · {c.messages.length} messages
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button variant="subtle" size="sm" asChild>
                  <Link to="/consult/$id" params={{ id: "ai" }} search={{ c: c.id }}>
                    <MessageCircle /> Open
                  </Link>
                </Button>
                {c.report ? (
                  <Button variant="default" size="sm" onClick={() => setActive(c)}>
                    <FileText /> View Report
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled
                    title="Generate a report from the chat first"
                  >
                    <Download /> No report
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <ReportDialog
        report={active?.report ?? null}
        doctor={active ? aiAssistant : undefined}
        patient={patient}
        onOpenChange={(o) => !o && setActive(null)}
      />
    </>
  );
}
