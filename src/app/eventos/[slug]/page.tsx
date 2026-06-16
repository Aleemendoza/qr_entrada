import { notFound } from "next/navigation";
import { PurchaseForm } from "@/components/purchase-form";
import { SiteHeader } from "@/components/site-header";
import { db } from "@/lib/db";
import { formatDateTime, formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function EventLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await db.event.findUnique({
    where: { slug },
    include: {
      ticketTypes: {
        orderBy: {
          price: "asc"
        }
      }
    }
  });

  if (!event || event.status !== "PUBLISHED") {
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <main className="shell pb-16">
        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <article className="card overflow-hidden">
            <div className="bg-mesh p-8">
              <p className="text-sm uppercase tracking-[0.3em] text-skyburn">Evento</p>
              <h1 className="mt-4 font-[family-name:var(--font-heading)] text-5xl font-bold">
                {event.title}
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-ink/70">{event.description}</p>
            </div>
            <div className="grid gap-3 p-8 text-ink/75">
              <p>Fecha: {formatDateTime(event.startsAt)}</p>
              <p>Lugar: {event.venueName}</p>
              <p>Direccion: {event.venueAddress}</p>
              <p>
                Precio base: {event.ticketTypes[0] ? formatCurrency(event.ticketTypes[0].price) : "No disponible"}
              </p>
            </div>
          </article>

          <PurchaseForm
            eventId={event.id}
            ticketTypes={event.ticketTypes.map((ticketType) => ({
              id: ticketType.id,
              name: ticketType.name,
              price: ticketType.price,
              stock: ticketType.stock
            }))}
          />
        </section>
      </main>
    </>
  );
}
