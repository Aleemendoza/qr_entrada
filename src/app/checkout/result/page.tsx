import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { db } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CheckoutResultPage({
  searchParams
}: {
  searchParams: Promise<{ orderId?: string; status?: string }>;
}) {
  const { orderId, status } = await searchParams;

  if (!orderId) {
    notFound();
  }

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      event: true,
      tickets: true
    }
  });

  if (!order) {
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <main className="shell pb-16">
        <section className="card mx-auto max-w-3xl p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-skyburn">Resultado compra</p>
          <h1 className="mt-3 font-[family-name:var(--font-heading)] text-4xl font-bold">
            {status === "approved"
              ? "Pago enviado, esperando confirmacion final"
              : status === "rejected"
                ? "Pago rechazado"
                : "Pago pendiente"}
          </h1>
          <p className="mt-4 text-ink/70">
            Estado de orden actual: <strong>{order.status}</strong> · Total {formatCurrency(order.totalAmount)}
          </p>

          {order.status === "APPROVED" ? (
            <div className="mt-8 space-y-3">
              <p>Tu pago fue confirmado por webhook. Ya podes abrir tus entradas.</p>
              {order.tickets.map((ticket) => (
                <Link key={ticket.id} href={`/tickets/${ticket.ticketCode}`} className="btn-primary mr-3 mt-2">
                  Ver {ticket.ticketCode}
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl bg-paper p-6 text-sm text-ink/70">
              El sistema nunca emite tickets solo por el redirect del checkout. La confirmacion final ocurre cuando Mercado Pago notifica el backend por webhook.
            </div>
          )}
        </section>
      </main>
    </>
  );
}
