import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requireApiSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

const bodySchema = z.object({
  organizationId: z.string().optional(),
  title: z.string().min(3),
  description: z.string().min(10),
  venueName: z.string().min(3),
  venueAddress: z.string().min(3),
  startsAt: z.string(),
  endsAt: z.string().optional().or(z.literal("")),
  coverImageUrl: z.string().url().optional().or(z.literal("")),
  salesEndAt: z.string(),
  ticketTypes: z.array(
    z.object({
      name: z.string().min(1),
      price: z.number().int().positive(),
      stock: z.number().int().positive()
    })
  ).min(1)
});

export async function POST(request: Request) {
  try {
    const session = await requireApiSession([UserRole.SUPER_ADMIN, UserRole.ADMIN]);
    const body = bodySchema.parse(await request.json());

    const organizationId = session.role === UserRole.SUPER_ADMIN ? body.organizationId : session.organizationId;
    if (!organizationId) {
      return NextResponse.json({ error: "organizationId es obligatorio" }, { status: 400 });
    }

    const slug = `${slugify(body.title)}-${Date.now().toString().slice(-6)}`;

    const event = await db.event.create({
      data: {
        organizationId,
        title: body.title,
        slug,
        description: body.description,
        venueName: body.venueName,
        venueAddress: body.venueAddress,
        startsAt: new Date(body.startsAt),
        endsAt: body.endsAt ? new Date(body.endsAt) : null,
        coverImageUrl: body.coverImageUrl || null,
        ticketTypes: {
          create: body.ticketTypes.map((ticketType) => ({
            name: ticketType.name,
            price: ticketType.price,
            stock: ticketType.stock,
            salesEndAt: new Date(body.salesEndAt)
          }))
        }
      }
    });

    return NextResponse.json({ ok: true, event });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo crear el evento" },
      { status: 400 }
    );
  }
}
