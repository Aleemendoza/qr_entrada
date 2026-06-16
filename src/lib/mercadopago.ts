import { env } from "@/lib/env";

type PreferenceItem = {
  title: string;
  quantity: number;
  unit_price: number;
  currency_id: "ARS";
};

export type MercadoPagoPaymentMethod = {
  id: string;
  name: string;
  payment_type_id: string;
  status: string;
  secure_thumbnail?: string;
  thumbnail?: string;
  deferred_capture?: string;
  settings?: {
    card_number?: {
      length?: number;
      validation?: string;
    };
    security_code?: {
      mode?: string;
      length?: number;
      card_location?: string;
    };
  };
  additional_info_needed?: Array<string | null>;
  min_allowed_amount?: number;
  max_allowed_amount?: number;
  accreditation_time?: number;
  financial_institutions?:
    | Array<{
        id: number;
        description: string;
      }>
    | {
        id: number;
        description: string;
      };
  processing_modes?: string[] | string;
};

function hasRealMercadoPagoAccessToken() {
  const token = env.MERCADOPAGO_ACCESS_TOKEN;
  return Boolean(token && token.trim() && !token.includes("..."));
}

function isLocalAppUrl() {
  return /localhost|127\.0\.0\.1/i.test(env.APP_URL);
}

export async function createMercadoPagoPreference(input: {
  orderId: string;
  title: string;
  items: PreferenceItem[];
  externalReference: string;
  payer: {
    name: string;
    surname: string;
    email: string;
    phone: string;
  };
}) {
  if (!env.MERCADOPAGO_ACCESS_TOKEN) {
    return {
      id: "sandbox-disabled",
      init_point: `${env.APP_URL}/checkout/result?orderId=${input.orderId}&status=pending`
    };
  }

  if (!hasRealMercadoPagoAccessToken()) {
    throw new Error(
      "MERCADOPAGO_ACCESS_TOKEN sigue con valor placeholder. Reemplazalo por un access token real de Mercado Pago."
    );
  }

  const payload = {
    items: input.items,
    external_reference: input.externalReference,
    payer: {
      name: input.payer.name,
      surname: input.payer.surname,
      email: input.payer.email,
      phone: {
        number: input.payer.phone
      }
    },
    back_urls: {
      success: `${env.APP_URL}/checkout/result?orderId=${input.orderId}&status=approved`,
      failure: `${env.APP_URL}/checkout/result?orderId=${input.orderId}&status=rejected`,
      pending: `${env.APP_URL}/checkout/result?orderId=${input.orderId}&status=pending`
    },
    auto_return: "approved" as const,
    ...(isLocalAppUrl() ? {} : { notification_url: `${env.APP_URL}/api/webhooks/mercadopago` })
  };

  const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.MERCADOPAGO_ACCESS_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `No se pudo crear la preferencia de Mercado Pago (${response.status}). ${errorBody}`
    );
  }

  return response.json() as Promise<{ id: string; init_point: string }>;
}

export async function getMercadoPagoPayment(paymentId: string) {
  if (!env.MERCADOPAGO_ACCESS_TOKEN || !hasRealMercadoPagoAccessToken()) {
    throw new Error("MERCADOPAGO_ACCESS_TOKEN no configurado");
  }

  const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: {
      Authorization: `Bearer ${env.MERCADOPAGO_ACCESS_TOKEN}`
    }
  });

  if (!response.ok) {
    throw new Error("No se pudo obtener el pago desde Mercado Pago");
  }

  return response.json() as Promise<{
    id: number;
    status: string;
    external_reference?: string;
  }>;
}

export async function getMercadoPagoPaymentMethods() {
  if (!env.MERCADOPAGO_ACCESS_TOKEN || !hasRealMercadoPagoAccessToken()) {
    throw new Error("MERCADOPAGO_ACCESS_TOKEN no configurado");
  }

  const response = await fetch("https://api.mercadopago.com/v1/payment_methods", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${env.MERCADOPAGO_ACCESS_TOKEN}`,
      "Content-Type": "application/json"
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`No se pudieron obtener los metodos de pago de Mercado Pago (${response.status})`);
  }

  return response.json() as Promise<MercadoPagoPaymentMethod[]>;
}

export function verifyMercadoPagoWebhook(signature: string | null) {
  if (!env.MERCADOPAGO_WEBHOOK_SECRET) {
    return true;
  }

  return signature === env.MERCADOPAGO_WEBHOOK_SECRET;
}
