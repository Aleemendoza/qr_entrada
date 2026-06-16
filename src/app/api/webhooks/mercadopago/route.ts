import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendTicketsEmail } from "@/lib/email";
import { getMercadoPagoPayment, verifyMercadoPagoWebhook } from "@/lib/mercadopago";
import { mapMercadoPagoStatus } from "@/lib/payment-status";
import { issueTicketsForApprovedOrder } from "@/lib/tickets";
import { buildTicketUrl } from "@/lib/tickets";

export async function POST(request: Request) {
  try {
    const signature = request.headers.get("x-signature");
    if (!verifyMercadoPagoWebhook(signature)) {
      return NextResponse.json({ error: "Firma invalida" }, { status: 401 });
    }

    const payload = await request.json();
    const paymentId =
      payload?.data?.id?.toString() ??
      payload?.id?.toString() ??
      request.headers.get("x-payment-id");

    if (!paymentId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const payment = await getMercadoPagoPayment(paymentId);
    const externalReference = payment.external_reference;

    if (!externalReference) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const order = await db.order.findUnique({
      where: { externalReference },
      include: {
        event: true,
        tickets: true
      }
    });

    if (!order) {
      return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
    }

    if (payment.status === "approved") {
      await db.order.update({
        where: { id: order.id },
        data: {
          status: mapMercadoPagoStatus(payment.status),
          paidAt: order.paidAt ?? new Date(),
          mercadopagoPaymentId: payment.id.toString()
        }
      });

      if (order.tickets.length === 0) {
        await issueTicketsForApprovedOrder(order.id);
      }

      const freshOrder = await db.order.findUnique({
        where: { id: order.id },
        include: {
          event: true,
          tickets: true
        }
      });

      if (freshOrder) {
        await sendTicketsEmail({
          to: freshOrder.buyerEmail,
          buyerName: freshOrder.buyerName,
          eventTitle: freshOrder.event.title,
          ticketLinks: freshOrder.tickets.map((ticket) => buildTicketUrl(ticket.qrToken))
        });
      }
    } else {
      await db.order.update({
        where: { id: order.id },
        data: {
          status: mapMercadoPagoStatus(payment.status),
          mercadopagoPaymentId: payment.id.toString()
        }
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo procesar el webhook" },
      { status: 400 }
    );
  }
}
