import type { Availability } from "@/lib/doctors";
import { cn } from "@/lib/utils";
export function AvailabilityBadge({ status }: { status: Availability }) {
  return (
    <div>
      <span className="inline-flex items-center gap-2 text-xs font-semibold text-navy">
        <span
          className={cn(
            "h-2 w-2 rounded-full",
            status === "available"
              ? "bg-success"
              : status === "busy"
                ? "bg-pro"
                : "bg-muted-foreground",
          )}
        />
        {status === "available"
          ? "Available now"
          : status === "busy"
            ? "Busy right now"
            : "Not available"}
      </span>
      <p className="mt-1 text-[11px] text-muted-foreground">Availability is a demo status.</p>
    </div>
  );
}
