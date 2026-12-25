import { useState } from "react";
import { Check, ChevronRight, Clock, FileText, Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { HealthTip } from "@/lib/tips";
import { cn } from "@/lib/utils";

export function TipCard({ tip }: { tip: HealthTip }) {
  const [open, setOpen] = useState(false);
  const shown = tip.bullets.slice(0, 2);
  const more = tip.bullets.length - shown.length;

  return (
    <>
      <div className="relative flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card transition-transform hover:-translate-y-1">
        <div className="flex items-start justify-between">
          <span className="text-3xl" aria-hidden>{tip.emoji}</span>
          {tip.popular && (
            <span className="rounded-full bg-pro px-2.5 py-0.5 text-[11px] font-semibold text-pro-foreground">
              ★ Popular
            </span>
          )}
        </div>
        <h3 className="mt-3 font-semibold leading-snug text-navy">{tip.title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{tip.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-medium text-success">
            {tip.category}
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
              tip.difficulty === "Easy" ? "bg-success-soft text-success" : "bg-pro-soft text-pro",
            )}
          >
            {tip.difficulty}
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {tip.readTime}</span>
          <span className="flex items-center gap-1 font-semibold text-navy"><Star className="h-3.5 w-3.5 fill-pro text-pro" /> {tip.rating}</span>
        </div>
        <ul className="mt-3 flex-1 space-y-1.5 text-sm text-navy/80">
          {shown.map((b) => (
            <li key={b} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />{b}</li>
          ))}
          {more > 0 && <li className="text-xs font-medium text-primary">+{more} more tips</li>}
        </ul>
        <Button variant="dark" className="mt-5 w-full" onClick={() => setOpen(true)}>
          <FileText /> Read Full Guide <ChevronRight />
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto rounded-2xl">
          <DialogHeader>
            <div className="text-4xl" aria-hidden>{tip.emoji}</div>
            <DialogTitle className="text-xl text-navy">{tip.title}</DialogTitle>
            <DialogDescription>{tip.description}</DialogDescription>
          </DialogHeader>
          <ol className="mt-2 space-y-3">
            {tip.guide.map((g, i) => (
              <li key={g.title} className="flex gap-3 rounded-xl bg-muted p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success text-xs font-bold text-success-foreground">
                  {i + 1}
                </span>
                <div>
                  <div className="font-semibold text-navy">{g.title}</div>
                  <p className="text-sm text-muted-foreground">{g.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <Check className="h-4 w-4 text-success" /> General guidance — talk to a doctor about your specific needs.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
