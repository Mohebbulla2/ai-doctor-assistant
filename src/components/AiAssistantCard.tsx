import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AiDoctorAvatar } from "./AiDoctorAvatar";

export function AiAssistantCard() {
  return (
    <div className="mx-auto w-full max-w-[420px] pt-3">
      <p className="mb-3 text-center text-xs font-semibold text-primary">Start here</p>
      <article className="relative flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card ring-4 ring-primary/10">
        <span className="absolute right-4 top-4 rounded-full bg-success px-2.5 py-1 text-[10px] font-bold text-success-foreground">
          FREE · UNLIMITED
        </span>
        <AiDoctorAvatar className="h-16 w-16 text-3xl ring-4 ring-primary-soft" />
        <h2 className="mt-4 font-semibold text-navy">AI Health Assistant</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Describe your symptoms, share photos or reports, and get first-aid guidance and the right
          specialist.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {["First aid", "Warning signs", "Finds your doctor"].map((label) => (
            <span
              key={label}
              className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary"
            >
              {label}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-primary" />
            24/7
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="text-lg text-primary">
              ∞
            </span>
            Unlimited
          </span>
        </div>
        <Button variant="dark" className="mt-5 w-full" asChild>
          <Link to="/consult/$id" params={{ id: "ai" }}>
            Consult Now <ArrowRight />
          </Link>
        </Button>
      </article>
    </div>
  );
}
