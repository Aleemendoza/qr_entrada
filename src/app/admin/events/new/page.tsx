import { UserRole } from "@prisma/client";
import { EventForm } from "@/components/event-form";
import { SiteHeader } from "@/components/site-header";
import { requireSession } from "@/lib/auth";

export default async function NewEventPage() {
  const session = await requireSession([UserRole.SUPER_ADMIN, UserRole.ADMIN]);

  return (
    <>
      <SiteHeader />
      <main className="shell pb-16">
        <section className="mb-8">
          <p className="text-sm uppercase tracking-[0.3em] text-skyburn">Admin</p>
          <h1 className="mt-2 font-[family-name:var(--font-heading)] text-4xl font-bold">
            Crear evento
          </h1>
        </section>
        <EventForm organizationId={session.organizationId} />
      </main>
    </>
  );
}
