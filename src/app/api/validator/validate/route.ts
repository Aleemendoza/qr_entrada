import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requireApiSession } from "@/lib/auth";
import { assertValidatorEventAccess } from "@/lib/access";
import { validateTicketForEvent } from "@/lib/validators";

const bodySchema = z.object({
  eventId: z.string().min(1),
  ticketToken: z.string().min(6)
});

export async function POST(request: Request) {
  try {
    const session = await requireApiSession([UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.VALIDATOR]);
    const body = bodySchema.parse(await request.json());

    if (session.role === UserRole.VALIDATOR) {
      await assertValidatorEventAccess(session.userId, body.eventId);
    }

    const result = await validateTicketForEvent({
      eventId: body.eventId,
      ticketToken: body.ticketToken,
      validatorUserId: session.userId,
      deviceInfo: request.headers.get("user-agent") ?? undefined
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo validar el ticket" },
      { status: 400 }
    );
  }
}
