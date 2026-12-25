import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import type { Doctor } from "@/lib/doctors";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { DoctorActions } from "./DoctorActions";
export function DoctorAvatar({ doctor, large = false }: { doctor: Doctor; large?: boolean }) {
  const initials = doctor.name
    .replace(/\b(Assoc|Asst|Prof|Dr|Md)\.?/gi, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join("");
  return doctor.photo ? (
    <img
      src={doctor.photo}
      alt={doctor.name}
      className={
        large ? "h-28 w-28 rounded-full object-cover" : "h-16 w-16 rounded-full object-cover"
      }
    />
  ) : (
    <span
      aria-label={doctor.name}
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary ${large ? "h-28 w-28 text-3xl" : "h-16 w-16 text-xl"}`}
    >
      {initials}
    </span>
  );
}
export function DoctorCard({
  doctor,
  variant = "browse",
}: {
  doctor: Doctor;
  variant?: "browse" | "dashboard" | "recommended";
}) {
  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <DoctorAvatar doctor={doctor} />
      </div>
      <h3 className="mt-4 font-semibold leading-snug text-navy">{doctor.name}</h3>
      {variant !== "recommended" && doctor.degrees && (
        <p className="mt-2 text-xs text-muted-foreground">{doctor.degrees}</p>
      )}
      <p className="mt-2 text-sm font-medium text-primary">{doctor.specialty}</p>
      {doctor.hospital && <p className="mt-2 text-sm text-muted-foreground">{doctor.hospital}</p>}
      {variant !== "recommended" && doctor.experienceYears !== null && (
        <p className="mt-2 text-sm text-navy">{doctor.experienceYears} years of experience</p>
      )}
      {doctor.consultationFeeBDT !== null && (
        <p className="mt-3 font-bold text-navy">৳{doctor.consultationFeeBDT}</p>
      )}
      <div className="mt-4">
        <AvailabilityBadge status={doctor.availability} />
      </div>
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Button variant="dark" className="w-full" asChild>
          <Link to="/doctors/$id" params={{ id: doctor.id }}>
            View Profile
          </Link>
        </Button>
        {variant === "recommended" && <DoctorActions doctor={doctor} />}
      </div>
    </article>
  );
}
