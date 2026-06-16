import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireApiSession } from "@/lib/auth";
import { assertValidatorEventAccess } from "@/lib/access";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const session = await requireApiSession([UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.VALIDATOR]);
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("eventId");
    const query = searchParams.get("q");

    if (!eventId || !query) {
      return NextResponse.json({ error: "eventId y q son obligatorios" }, { status: 400 });
    }

    if (session.role === UserRole.VALIDATOR) {
      await assertValidatorEventAccess(session.userId, eventId);
    }

    const tickets = await db.ticket.findMany({
      where: {
        eventId,
        OR: [
          { ticketCode: { contains: query, mode: "insensitive" } },
          { order: { buyerEmail: { contains: query, mode: "insensitive" } } },
          { order: { buyerPhone: { contains: query, mode: "insensitive" } } },
          { order: { buyerName: { contains: query, mode: "insensitive" } } }
        ]
      },
      include: {
        order: true,
        ticketType: true
      },
      take: 20
    });

    return NextResponse.json({
      tickets: tickets.map((ticket) => ({
        ticketCode: ticket.ticketCode,
        buyerName: ticket.order.buyerName,
        buyerEmail: ticket.order.buyerEmail,
        ticketType: ticket.ticketType.name,
        status: ticket.status
      }))
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo buscar entradas" },
      { status: 400 }
    );
  }
}
