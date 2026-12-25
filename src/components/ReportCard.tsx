import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Doctor } from "@/lib/doctors";
import type { HealthReport } from "@/lib/storage";

function Section({ title, emoji, items }: { title: string; emoji: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy">
        <span aria-hidden>{emoji}</span> {title}
      </h4>
      <ul className="mt-2 space-y-1.5 text-sm text-navy/85">
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ReportCard({
  report,
  doctor,
  patient,
}: {
  report: HealthReport;
  doctor?: Pick<Doctor, "name"> | undefined;
  patient?: string | undefined;
}) {
  return (
    <div className="print-report rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            🩺 AI Doctor · Health Report
          </div>
          <h3 className="mt-1 text-xl font-bold text-navy">
            {doctor?.name ?? "Consultation"} Report
          </h3>
          <p className="text-xs text-muted-foreground">
            {new Date(report.generatedAt).toLocaleString()}
            {patient ? ` · ${patient}` : ""}
          </p>
        </div>
        <Button variant="default" size="sm" className="no-print" onClick={() => window.print()}>
          <Download /> Download PDF
        </Button>
      </div>
      <div className="mt-5 space-y-5">
        <div>
          <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy">
            📋 Summary
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-navy/85">{report.summary}</p>
        </div>
        <Section title="Symptoms" emoji="🤒" items={report.symptoms} />
        <Section
          title="Findings from your reports or photos"
          emoji="🖼️"
          items={report.findings ?? []}
        />
        <Section title="Possible Conditions" emoji="🔍" items={report.possibleConditions} />
        <Section title="Recommendations" emoji="✅" items={report.recommendations} />
        <Section title="Warning Signs" emoji="⚠️" items={report.warningSigns} />
        <Section title="Recommended Specialists" emoji="👨‍⚕️" items={report.specialists ?? []} />
        {report.followUp && (
          <div className="rounded-xl bg-primary-soft p-4">
            <h4 className="text-sm font-bold uppercase tracking-wide text-primary">⏰ Follow-up</h4>
            <p className="mt-1 text-sm text-navy/85">{report.followUp}</p>
          </div>
        )}
        <p className="border-t border-border pt-3 text-xs text-muted-foreground">
          Not a substitute for professional medical advice.
        </p>
      </div>
    </div>
  );
}

export function ReportDialog({
  report,
  doctor,
  patient,
  onOpenChange,
}: {
  report: HealthReport | null;
  doctor?: Pick<Doctor, "name"> | undefined;
  patient?: string | undefined;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={!!report} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-2xl border-none bg-transparent p-0 shadow-none">
        <DialogTitle className="sr-only">Health report</DialogTitle>
        {report && <ReportCard report={report} doctor={doctor} patient={patient} />}
      </DialogContent>
    </Dialog>
  );
}
