import crypto from "node:crypto";
import { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { createMercadoPagoPreference } from "@/lib/mercadopago";
import { ensureStockAvailable, getOrderExpiry } from "@/lib/stock";

export async function createOrder(input: {
  eventId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  items: Array<{ ticketTypeId: string; quantity: number }>;
}) {
  await ensureStockAvailable(input.eventId, input.items);

  const event = await db.event.findUnique({
    where: { id: input.eventId },
    include: {
      ticketTypes: true
    }
  });

  if (!event || event.status !== "PUBLISHED") {
    throw new Error("Evento no disponible");
  }

  const now = new Date();

  const pricedItems = input.items.map((item) => {
    const ticketType = event.ticketTypes.find((entry) => entry.id === item.ticketTypeId);
    if (!ticketType) {
      throw new Error("Tipo de entrada invalido");
    }

    if (ticketType.salesStartAt && ticketType.salesStartAt > now) {
      throw new Error(`La venta de ${ticketType.name} todavia no comenzo`);
    }

    if (ticketType.salesEndAt && ticketType.salesEndAt < now) {
      throw new Error(`La venta de ${ticketType.name} ya cerro`);
    }

    return {
      ticketTypeId: ticketType.id,
      quantity: item.quantity,
      unitPrice: ticketType.price,
      subtotal: ticketType.price * item.quantity,
      title: `${event.title} - ${ticketType.name}`
    };
  });

  const totalAmount = pricedItems.reduce((sum, item) => sum + item.subtotal, 0);
  const expiresAt = getOrderExpiry();
  const externalReference = crypto.randomUUID();

  const order = await db.order.create({
    data: {
      eventId: event.id,
      buyerName: input.buyerName,
      buyerEmail: input.buyerEmail.toLowerCase(),
      buyerPhone: input.buyerPhone,
      status: OrderStatus.PENDING,
      totalAmount,
      externalReference,
      expiresAt,
      items: {
        create: pricedItems.map((item) => ({
          ticketTypeId: item.ticketTypeId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal
        }))
      }
    }
  });

  const [name, ...rest] = input.buyerName.trim().split(/\s+/);
  const preference = await createMercadoPagoPreference({
    orderId: order.id,
    title: event.title,
    externalReference,
    payer: {
      name,
      surname: rest.join(" ") || "Comprador",
      email: input.buyerEmail,
      phone: input.buyerPhone
    },
    items: pricedItems.map((item) => ({
      title: item.title,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      currency_id: "ARS"
    }))
  });

  await db.order.update({
    where: { id: order.id },
    data: {
      mercadopagoPreferenceId: preference.id
    }
  });

  return {
    orderId: order.id,
    checkoutUrl: preference.init_point
  };
}
