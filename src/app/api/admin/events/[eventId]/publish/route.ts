import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireApiSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const session = await requireApiSession([UserRole.SUPER_ADMIN, UserRole.ADMIN]);
    const { eventId } = await params;
    const event = await db.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      return NextResponse.json({ error: "Evento no encontrado" }, { status: 404 });
    }

    if (session.role !== UserRole.SUPER_ADMIN && event.organizationId !== session.organizationId) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const updated = await db.event.update({
      where: { id: eventId },
      data: {
        status: "PUBLISHED"
      }
    });

    return NextResponse.json({ ok: true, event: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo publicar el evento" },
      { status: 400 }
    );
  }
}
