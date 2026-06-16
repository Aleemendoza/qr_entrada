import { addMinutes } from "date-fns";
import { db } from "@/lib/db";

export async function ensureStockAvailable(eventId: string, items: Array<{ ticketTypeId: string; quantity: number }>) {
  const now = new Date();
  const ticketTypes = await db.ticketType.findMany({
    where: {
      eventId,
      id: { in: items.map((item) => item.ticketTypeId) }
    }
  });

  if (ticketTypes.length !== items.length) {
    throw new Error("Uno o mas tipos de entrada no existen");
  }

  for (const item of items) {
    const ticketType = ticketTypes.find((entry) => entry.id === item.ticketTypeId);
    if (!ticketType) {
      throw new Error("Tipo de entrada invalido");
    }

    const aggregates = await db.orderItem.aggregate({
      _sum: {
        quantity: true
      },
      where: {
        ticketTypeId: item.ticketTypeId,
        order: {
          OR: [
            { status: "APPROVED" },
            {
              status: "PENDING",
              expiresAt: {
                gt: now
              }
            }
          ]
        }
      }
    });

    const reserved = aggregates._sum.quantity ?? 0;
    const remaining = ticketType.stock - reserved;

    if (remaining < item.quantity) {
      throw new Error(`Stock insuficiente para ${ticketType.name}`);
    }
  }
}

export function getOrderExpiry() {
  return addMinutes(new Date(), 15);
}
