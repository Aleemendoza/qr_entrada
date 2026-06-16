import { NextResponse } from "next/server";
import { getMercadoPagoPaymentMethods } from "@/lib/mercadopago";

export async function GET() {
  try {
    const paymentMethods = await getMercadoPagoPaymentMethods();

    return NextResponse.json({
      paymentMethods
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudieron consultar los metodos de pago de Mercado Pago"
      },
      { status: 400 }
    );
  }
}
