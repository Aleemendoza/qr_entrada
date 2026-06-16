import Link from "next/link";
import { UserRole } from "@prisma/client";
import { SiteHeader } from "@/components/site-header";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime, formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireSession([UserRole.SUPER_ADMIN, UserRole.ADMIN]);

  const events = await db.event.findMany({
    where: session.role === UserRole.SUPER_ADMIN ? {} : { organizationId: session.organizationId },
    include: {
      ticketTypes: true,
      orders: {
        where: { status: "APPROVED" }
      },
      validations: true
    },
    orderBy: { startsAt: "asc" }
  });

  return (
    <>
      <SiteHeader />
      <main className="shell pb-16">
        <section className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-skyburn">Admin</p>
            <h1 className="mt-2 font-[family-name:var(--font-heading)] text-4xl font-bold">
              Dashboard de eventos
            </h1>
          </div>
          <Link href="/admin/events/new" className="btn-primary">
            Crear evento
          </Link>
        </section>

        <section className="mt-8 grid gap-6">
          {events.map((event) => {
            const billing = event.orders.reduce((sum, order) => sum + order.totalAmount, 0);
            return (
              <article key={event.id} className="card flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm text-ink/60">{formatDateTime(event.startsAt)}</p>
                  <h2 className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold">
                    {event.title}
                  </h2>
                  <p className="mt-2 text-sm text-ink/65">
                    {event.status} · {event.ticketTypes.length} tipos · {event.validations.length} validaciones
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
                    {formatCurrency(billing)}
                  </span>
                  <Link href={`/eventos/${event.slug}`} className="btn-secondary">
                    Landing
                  </Link>
                  <Link href={`/admin/events/${event.id}`} className="btn-primary">
                    Ver detalle
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </>
  );
}
