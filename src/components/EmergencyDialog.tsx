import { Phone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function EmergencyDialog({ className }: { className?: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="emergency" size="sm" className={className}>
          <span aria-hidden>⚠️</span> Emergency
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-3xl">
            ⚠️
          </div>
          <DialogTitle className="text-center text-2xl text-navy">
            Call your local emergency number now
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            If you or someone near you has chest pain, trouble breathing, severe bleeding, signs of
            a stroke, or thoughts of self-harm, don't wait for an AI answer. Call emergency services
            immediately.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          {[
            ["911", "US / Canada"],
            ["112", "EU / India"],
            ["999", "UK / BD"],
          ].map(([num, region]) => (
            <a
              key={num}
              href={`tel:${num}`}
              className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 transition-colors hover:bg-destructive/10"
            >
              <div className="flex items-center justify-center gap-1 text-lg font-bold text-destructive">
                <Phone className="h-4 w-4" /> {num}
              </div>
              <div className="text-xs text-muted-foreground">{region}</div>
            </a>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
