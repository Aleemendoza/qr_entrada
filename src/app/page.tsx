import Link from "next/link";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { SiteHeader } from "@/components/site-header";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const events = await db.event.findMany({
    where: {
      status: "PUBLISHED"
    },
    include: {
      ticketTypes: {
        orderBy: {
          price: "asc"
        }
      }
    },
    orderBy: {
      startsAt: "asc"
    }
  });

  return (
    <>
      <SiteHeader />
      <main className="shell pb-16">
        <section className="card overflow-hidden">
          <div className="grid gap-10 px-8 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-12 lg:py-14">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-skyburn">MVP E2E</p>
              <h1 className="mt-4 max-w-3xl font-[family-name:var(--font-heading)] text-5xl font-bold leading-tight">
                Venta online, QR unico y validacion en puerta desde el navegador.
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-ink/70">
                EtherTickets esta pensado para lanzar rapido con Supabase, Vercel y Mercado Pago sin app nativa.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/eventos" className="btn-primary">
                  Ver eventos
                </Link>
                <Link href="/validator" className="btn-secondary">
                  Abrir validador
                </Link>
              </div>
            </div>

            <div className="rounded-[2rem] bg-ink p-8 text-white">
              <p className="text-sm uppercase tracking-[0.3em] text-white/60">Flujo</p>
              <ol className="mt-6 space-y-4 text-lg">
                <li>1. Admin publica evento y tipos de entrada</li>
                <li>2. Comprador crea orden y paga por Mercado Pago</li>
                <li>3. Webhook aprueba e emite tickets QR</li>
                <li>4. Validador escanea y marca usada la entrada</li>
              </ol>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-skyburn">Eventos publicados</p>
              <h2 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold">
                Listos para vender
              </h2>
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <article key={event.id} className="card overflow-hidden">
                <div className="bg-mesh p-6">
                  <p className="text-sm text-ink/60">{formatDateTime(event.startsAt)}</p>
                  <h3 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold">
                    {event.title}
                  </h3>
                  <p className="mt-3 text-sm text-ink/70">{event.venueName}</p>
                </div>
                <div className="p-6">
                  <p className="text-sm text-ink/70">{event.description}</p>
                  <p className="mt-4 text-sm font-semibold">
                    Desde {event.ticketTypes[0] ? `$${event.ticketTypes[0].price}` : "sin entradas"}
                  </p>
                  <Link href={`/eventos/${event.slug}`} className="btn-primary mt-5 w-full">
                    Comprar
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
