import { NextResponse } from "next/server";
import { z } from "zod";
import { createOrder } from "@/lib/orders";

const bodySchema = z.object({
  eventId: z.string().min(1),
  buyerName: z.string().min(3),
  buyerEmail: z.string().email(),
  buyerPhone: z.string().min(6),
  items: z.array(
    z.object({
      ticketTypeId: z.string().min(1),
      quantity: z.number().int().positive().max(10)
    })
  ).min(1)
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const order = await createOrder(body);
    return NextResponse.json(order);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo crear la orden" },
      { status: 400 }
    );
  }
}
