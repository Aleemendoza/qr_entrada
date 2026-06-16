import { NextResponse } from "next/server";
import { z } from "zod";
import { authenticate, createSession } from "@/lib/auth";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const user = await authenticate(body.email, body.password);

    if (!user) {
      return NextResponse.json({ error: "Credenciales invalidas" }, { status: 401 });
    }

    await createSession({
      sub: user.id,
      role: user.role,
      organizationId: user.organizationId ?? undefined,
      email: user.email,
      name: user.name
    });

    return NextResponse.json({
      ok: true,
      redirectTo: user.role === "VALIDATOR" ? "/validator" : "/admin"
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo iniciar sesion" },
      { status: 400 }
    );
  }
}
