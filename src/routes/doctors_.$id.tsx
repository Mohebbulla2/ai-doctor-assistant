import { createFileRoute, notFound } from "@tanstack/react-router";
import { getDoctor } from "@/lib/doctors";
import { DoctorAvatar } from "@/components/DoctorCard";
import { AvailabilityBadge } from "@/components/AvailabilityBadge";
import { DoctorActions } from "@/components/DoctorActions";
import { ContactUsageBanner } from "@/components/ContactUsageBanner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
export const Route = createFileRoute("/doctors_/$id")({
  loader: ({ params }) => {
    const doctor = getDoctor(params.id);
    if (!doctor) throw notFound();
    return doctor;
  },
  head: ({ loaderData: d }) => ({
    meta: [
      { title: `${d?.name ?? "Doctor Profile"} | AI Doctor Assistant` },
      { name: "description", content: d?.about || "Doctor profile and demo booking." },
      { property: "og:title", content: `${d?.name ?? "Doctor Profile"} | AI Doctor Assistant` },
      { property: "og:description", content: d?.about || "Doctor profile and demo booking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Profile,
});
function Profile() {
  const d = Route.useLoaderData();
  return (
    <div className="bg-section pb-32">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="mb-6">
          <ContactUsageBanner />
        </div>
        <div className="flex flex-col gap-6 sm:flex-row">
          <DoctorAvatar doctor={d} large />
          <div>
            <h1 className="text-3xl font-bold text-navy">{d.name}</h1>
            {d.degrees && <p className="mt-3 text-sm text-muted-foreground">{d.degrees}</p>}
            <p className="my-4 inline-flex rounded-full bg-primary-soft px-3 py-1 text-sm text-primary">
              {d.specialty}
            </p>
            <AvailabilityBadge status={d.availability} />
          </div>
        </div>
        <div className="my-8 grid gap-5 border-y border-border py-6 sm:grid-cols-3">
          {d.experienceYears !== null && (
            <div>
              <p className="text-xs text-muted-foreground">Experience</p>
              <p className="mt-1 font-semibold">{d.experienceYears} years</p>
            </div>
          )}
          {d.hospital && (
            <div>
              <p className="text-xs text-muted-foreground">Working in</p>
              <p className="mt-1 font-semibold">{d.hospital}</p>
            </div>
          )}
          {d.consultationFeeBDT !== null && (
            <div>
              <p className="text-xs text-muted-foreground">Consultation Fee</p>
              <p className="mt-1 font-semibold">৳{d.consultationFeeBDT}</p>
            </div>
          )}
        </div>
        <Tabs defaultValue="info">
          <TabsList>
            <TabsTrigger value="info">Info</TabsTrigger>
            <TabsTrigger value="experience">Experience</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>
          <TabsContent value="info" className="space-y-4 py-6">
            <p className="leading-relaxed text-navy">{d.about}</p>
            {d.designation && <p>{d.designation}</p>}
            {d.bmdcNumber && <p>BMDC: {d.bmdcNumber}</p>}
          </TabsContent>
          <TabsContent value="experience" className="py-6">
            {d.experience.map((e, i) => (
              <div key={i} className="border-l-2 border-primary pb-6 pl-4">
                <h2 className="font-semibold">{e.designation}</h2>
                <p>{e.hospital}</p>
                {e.period && <p>{e.period}</p>}
              </div>
            ))}
          </TabsContent>
          <TabsContent value="reviews" className="py-6">
            No reviews yet
          </TabsContent>
        </Tabs>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-4 py-4 shadow-soft">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-end gap-3">
          {d.consultationFeeBDT !== null && (
            <span className="mr-auto text-xl font-bold">৳{d.consultationFeeBDT}</span>
          )}
          <DoctorActions doctor={d} book />
        </div>
      </div>
    </div>
  );
}
