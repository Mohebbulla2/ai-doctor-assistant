import { Download, ExternalLink, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ReportFileCard({
  preparing,
  date,
  canOpen,
  onOpen,
  onDownload,
  onRetry,
}: {
  preparing: boolean;
  date?: number | undefined;
  canOpen: boolean;
  onOpen: () => void;
  onDownload: () => void;
  onRetry?: (() => void) | undefined;
}) {
  if (preparing)
    return (
      <div
        role="status"
        className="flex w-full max-w-sm items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground shadow-card"
      >
        <FileText className="h-5 w-5 shrink-0 animate-pulse text-primary" />
        Preparing your health report...
      </div>
    );
  return (
    <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-3 shadow-card">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
          <FileText className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-navy">Health Report</div>
          <div className="text-xs text-muted-foreground">
            PDF · {new Date(date ?? Date.now()).toLocaleDateString()}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Button size="sm" variant="subtle" disabled={!canOpen} onClick={onOpen}>
          <ExternalLink /> Open
        </Button>
        <Button size="sm" variant="default" disabled={!canOpen} onClick={onDownload}>
          <Download /> Download
        </Button>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="ml-auto text-xs font-semibold text-primary underline underline-offset-2"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
