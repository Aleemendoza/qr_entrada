import { CreateValidatorForm } from "@/components/create-validator-form";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UserRole } from "@prisma/client";
import { PublishEventButton } from "@/components/publish-event-button";
import { SiteHeader } from "@/components/site-header";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminEventDetailPage({ params }: { params: Promise<{ eventId: string }> }) {
  const session = await requireSession([UserRole.SUPER_ADMIN, UserRole.ADMIN]);
  const { eventId } = await params;

  const event = await db.event.findUnique({
    where: { id: eventId },
    include: {
      ticketTypes: true,
      orders: {
        include: {
          tickets: true
        },
        orderBy: {
          createdAt: "desc"
        }
      },
      assignments: {
        include: {
          user: true
        }
      },
      validations: {
        orderBy: {
          createdAt: "desc"
        },
        take: 20
      }
    }
  });

  if (!event) {
    notFound();
  }

  if (session.role !== UserRole.SUPER_ADMIN && event.organizationId !== session.organizationId) {
    notFound();
  }

  const approvedOrders = event.orders.filter((order) => order.status === "APPROVED");
  const revenue = approvedOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  return (
    <>
      <SiteHeader />
      <main className="shell pb-16">
        <section className="card p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-skyburn">Evento</p>
              <h1 className="mt-2 font-[family-name:var(--font-heading)] text-4xl font-bold">
                {event.title}
              </h1>
              <p className="mt-3 text-ink/70">
                {formatDateTime(event.startsAt)} · {event.venueName}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <PublishEventButton eventId={event.id} published={event.status === "PUBLISHED"} />
              <Link href={`/eventos/${event.slug}`} className="btn-secondary">
                Abrir landing
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-4">
            <div className="rounded-3xl bg-paper p-5">
              <p className="text-sm text-ink/60">Estado</p>
              <strong className="mt-2 block text-2xl">{event.status}</strong>
            </div>
            <div className="rounded-3xl bg-paper p-5">
              <p className="text-sm text-ink/60">Facturacion</p>
              <strong className="mt-2 block text-2xl">{formatCurrency(revenue)}</strong>
            </div>
            <div className="rounded-3xl bg-paper p-5">
              <p className="text-sm text-ink/60">Ventas aprobadas</p>
              <strong className="mt-2 block text-2xl">{approvedOrders.length}</strong>
            </div>
            <div className="rounded-3xl bg-paper p-5">
              <p className="text-sm text-ink/60">Validaciones</p>
              <strong className="mt-2 block text-2xl">{event.validations.length}</strong>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <article className="card p-6">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold">Tipos de entrada</h2>
            <div className="mt-4 space-y-4">
              {event.ticketTypes.map((ticketType) => (
                <div key={ticketType.id} className="rounded-2xl border border-ink/10 p-4">
                  <p className="font-semibold">{ticketType.name}</p>
                  <p className="text-sm text-ink/65">
                    {formatCurrency(ticketType.price)} · stock {ticketType.stock}
                  </p>
                </div>
              ))}
            </div>

            <h2 className="mt-8 font-[family-name:var(--font-heading)] text-2xl font-bold">Validadores</h2>
            <div className="mt-4 space-y-3">
              {event.assignments.map((assignment) => (
                <div key={assignment.id} className="rounded-2xl border border-ink/10 p-4">
                  <p className="font-semibold">{assignment.user.name}</p>
                  <p className="text-sm text-ink/65">{assignment.user.email}</p>
                </div>
              ))}
            </div>
            <CreateValidatorForm eventId={event.id} />
          </article>

          <article className="card p-6">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold">Ventas</h2>
            <div className="mt-4 space-y-4">
              {event.orders.map((order) => (
                <div key={order.id} className="rounded-2xl border border-ink/10 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">{order.buyerName}</p>
                      <p className="text-sm text-ink/65">
                        {order.buyerEmail} · {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                    <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-ink/70">
                    Total {formatCurrency(order.totalAmount)} · Tickets {order.tickets.length}
                  </p>
                </div>
              ))}
            </div>

            <h2 className="mt-8 font-[family-name:var(--font-heading)] text-2xl font-bold">
              Historial de validaciones
            </h2>
            <div className="mt-4 space-y-3">
              {event.validations.map((validation) => (
                <div key={validation.id} className="rounded-2xl border border-ink/10 p-4 text-sm">
                  <p className="font-semibold">{validation.result}</p>
                  <p className="text-ink/60">{formatDateTime(validation.createdAt)}</p>
                </div>
              ))}
            </div>
          </article>
        </section>
      </main>
    </>
  );
}
