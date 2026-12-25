import { cn } from "@/lib/utils";

export function AiDoctorAvatar({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="AI Doctor logo"
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-lg",
        className,
      )}
    >
      🩺
    </span>
  );
}
