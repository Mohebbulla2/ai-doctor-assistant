import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { useAuth } from "@/hooks/use-auth";
import type { Doctor } from "@/lib/doctors";
import { checkContact } from "@/lib/plans";
import { getContacts, getPlan, saveAppointment, saveContact } from "@/lib/storage";
import { BOOKING_TIMES, bookingDates, validBooking } from "@/lib/booking";
export function DoctorActions({ doctor, book = false }: { doctor: Doctor; book?: boolean }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [resetAt, setResetAt] = useState<number | null>(null);
  const [date, setDate] = useState(bookingDates()[0] ?? "");
  const [time, setTime] = useState(BOOKING_TIMES[0] ?? "");
  const [patient, setPatient] = useState("");
  const [reason, setReason] = useState("");
  function proceed() {
    if (doctor.availability === "unavailable") {
      toast("This doctor is not available right now.");
      return false;
    }
    if (!user) {
      navigate({ to: "/auth", search: { redirect: `/doctors/${doctor.id}` } });
      return false;
    }
    const result = checkContact(getPlan(user.id), doctor.availability, getContacts(user.id));
    if (!result.allowed) {
      setOpen(false);
      setResetAt(result.resetAt);
      return false;
    }
    return true;
  }
  function chat() {
    if (!proceed() || !user) return;
    saveContact(user.id);
    toast("Doctor chat is coming soon. This feature is not available yet.");
  }
  return (
    <>
      {book && (
        <Button
          onClick={() => {
            if (!user) {
              navigate({ to: "/auth", search: { redirect: `/doctors/${doctor.id}` } });
              return;
            }
            setPatient(
              String(
                user.user_metadata?.["full_name"] ||
                  user.user_metadata?.["name"] ||
                  user.email?.split("@")[0] ||
                  "",
              ),
            );
            setDate(bookingDates()[0] ?? "");
            setOpen(true);
          }}
        >
          Book Appointment
        </Button>
      )}
      <Button variant="outline-primary" onClick={chat}>
        Chat with Doctor
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogTitle>Book Appointment</DialogTitle>
          <DialogDescription>{doctor.name}</DialogDescription>
          <AvailabilityBadge status={doctor.availability} />
          {doctor.availability === "busy" && (
            <p className="text-sm text-navy">
              This doctor is busy right now. You can still book a later time slot.
            </p>
          )}
          {doctor.availability === "unavailable" && (
            <p className="text-sm text-navy">This doctor is not available right now.</p>
          )}
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!validBooking(date, time) || !patient.trim() || !reason.trim()) {
                toast("Choose a date in the next 7 days and complete the patient details.");
                return;
              }
              if (!proceed() || !user) return;
              saveAppointment(user.id, {
                id: crypto.randomUUID(),
                doctorId: doctor.id,
                date,
                time,
                patient: patient.trim(),
                reason: reason.trim(),
                createdAt: Date.now(),
              });
              saveContact(user.id);
              setOpen(false);
              toast("Appointment saved (demo). The doctor has not been notified.");
            }}
          >
            <label className="block text-sm">
              Date
              <select
                aria-label="Date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background p-3"
              >
                {bookingDates().map((d) => (
                  <option key={d} value={d}>
                    {new Date(d + "T12:00:00").toLocaleDateString()}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Time slot
              <select
                aria-label="Time slot"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background p-3"
              >
                {BOOKING_TIMES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Patient name
              <input
                required
                maxLength={120}
                value={patient}
                onChange={(e) => setPatient(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background p-3"
              />
            </label>
            <label className="block text-sm">
              Reason
              <textarea
                required
                maxLength={2000}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background p-3"
              />
            </label>
            <Button
              type="submit"
              className="w-full"
              disabled={doctor.availability === "unavailable" || !patient.trim() || !reason.trim()}
            >
              Confirm
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={resetAt !== null} onOpenChange={(o) => !o && setResetAt(null)}>
        <DialogContent>
          <DialogTitle>Free plan limit reached</DialogTitle>
          <DialogDescription>
            Free plan limit reached. You have used your 3 doctor contacts. You can contact doctors
            again from {resetAt ? new Date(resetAt).toLocaleDateString() : ""}, or upgrade to Pro.
          </DialogDescription>
          <Button asChild>
            <Link to="/pricing">Upgrade to Pro</Link>
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
