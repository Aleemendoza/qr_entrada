import QRCode from "qrcode";
import { OrderStatus, TicketStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { generateOpaqueToken, generateTicketCode, hashToken } from "@/lib/security";

export async function issueTicketsForApprovedOrder(orderId: string) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            ticketType: true
          }
        },
        event: true,
        tickets: true
      }
    });

    if (!order) {
      throw new Error("Orden no encontrada");
    }

    if (order.status !== OrderStatus.APPROVED) {
      throw new Error("La orden debe estar aprobada para emitir tickets");
    }

    if (order.tickets.length > 0) {
      return order.tickets;
    }

    const ticketsData = order.items.flatMap((item) =>
      Array.from({ length: item.quantity }, () => {
        const token = generateOpaqueToken();
        return {
          orderId: order.id,
          eventId: order.eventId,
          ticketTypeId: item.ticketTypeId,
          ticketCode: generateTicketCode(),
          qrTokenHash: hashToken(token),
          token
        };
      })
    );

    for (const ticket of ticketsData) {
      await tx.ticket.create({
        data: {
          orderId: ticket.orderId,
          eventId: ticket.eventId,
          ticketTypeId: ticket.ticketTypeId,
          ticketCode: ticket.ticketCode,
          qrToken: ticket.token,
          qrTokenHash: ticket.qrTokenHash,
          status: TicketStatus.ACTIVE
        }
      });
    }

    return ticketsData;
  });
}

export function buildTicketUrl(rawToken: string) {
  return `${env.APP_URL}/t/${rawToken}`;
}

export async function buildTicketQrDataUrl(rawToken: string) {
  return QRCode.toDataURL(buildTicketUrl(rawToken), {
    margin: 1,
    width: 360
  });
}
