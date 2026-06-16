import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requireApiSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/security";

const bodySchema = z.object({
  eventId: z.string().min(1),
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  try {
    const session = await requireApiSession([UserRole.SUPER_ADMIN, UserRole.ADMIN]);
    const body = bodySchema.parse(await request.json());

    const event = await db.event.findUnique({
      where: { id: body.eventId }
    });

    if (!event) {
      return NextResponse.json({ error: "Evento no encontrado" }, { status: 404 });
    }

    if (session.role !== UserRole.SUPER_ADMIN && event.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const passwordHash = await hashPassword(body.password);
    const user = await db.user.upsert({
      where: { email: body.email.toLowerCase() },
      update: {
        name: body.name,
        passwordHash,
        role: UserRole.VALIDATOR,
        organizationId: event.organizationId
      },
      create: {
        organizationId: event.organizationId,
        name: body.name,
        email: body.email.toLowerCase(),
        passwordHash,
        role: UserRole.VALIDATOR
      }
    });

    await db.validatorAssignment.upsert({
      where: {
        userId_eventId: {
          userId: user.id,
          eventId: event.id
        }
      },
      update: {},
      create: {
        userId: user.id,
        eventId: event.id
      }
    });

    return NextResponse.json({ ok: true, userId: user.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo crear el validador" },
      { status: 400 }
    );
  }
}
