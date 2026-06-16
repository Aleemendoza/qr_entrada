"use client";

import { useMemo, useState, useTransition } from "react";
import { formatCurrency } from "@/lib/utils";

type PurchaseFormProps = {
  eventId: string;
  ticketTypes: Array<{
    id: string;
    name: string;
    price: number;
    stock: number;
  }>;
};

export function PurchaseForm({ eventId, ticketTypes }: PurchaseFormProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>(
    Object.fromEntries(ticketTypes.map((ticketType) => [ticketType.id, 0]))
  );

  const total = useMemo(
    () =>
      ticketTypes.reduce(
        (sum, ticketType) => sum + ticketType.price * (quantities[ticketType.id] ?? 0),
        0
      ),
    [quantities, ticketTypes]
  );

  async function handleSubmit(formData: FormData) {
    setError(null);

    const items = ticketTypes
      .map((ticketType) => ({
        ticketTypeId: ticketType.id,
        quantity: quantities[ticketType.id] ?? 0
      }))
      .filter((item) => item.quantity > 0);

    if (items.length === 0) {
      setError("Selecciona al menos una entrada");
      return;
    }

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        eventId,
        buyerName: formData.get("buyerName"),
        buyerEmail: formData.get("buyerEmail"),
        buyerPhone: formData.get("buyerPhone"),
        items
      })
    });

    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error ?? "No se pudo crear la orden");
      return;
    }

    startTransition(() => {
      window.location.href = payload.checkoutUrl;
    });
  }

  return (
    <form action={handleSubmit} className="card grid gap-5 p-6">
      <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold">Comprar entradas</h2>

      <div className="grid gap-4">
        {ticketTypes.map((ticketType) => (
          <div key={ticketType.id} className="flex items-center justify-between rounded-2xl border border-ink/10 p-4">
            <div>
              <p className="font-semibold">{ticketType.name}</p>
              <p className="text-sm text-ink/60">
                {formatCurrency(ticketType.price)} · stock {ticketType.stock}
              </p>
            </div>
            <input
              type="number"
              min="0"
              max={ticketType.stock}
              value={quantities[ticketType.id] ?? 0}
              onChange={(event) =>
                setQuantities((current) => ({
                  ...current,
                  [ticketType.id]: Number(event.target.value)
                }))
              }
              className="w-24 rounded-2xl border-ink/10"
            />
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="text-sm font-medium">
          Nombre y apellido
          <input name="buyerName" required className="input" />
        </label>
        <label className="text-sm font-medium">
          Email
          <input name="buyerEmail" type="email" required className="input" />
        </label>
        <label className="text-sm font-medium">
          Telefono
          <input name="buyerPhone" required className="input" />
        </label>
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-ink px-4 py-4 text-white">
        <span>Total</span>
        <strong>{formatCurrency(total)}</strong>
      </div>

      {error ? <p className="text-sm text-wine">{error}</p> : null}

      <button type="submit" className="btn-primary" disabled={isPending}>
        {isPending ? "Redirigiendo..." : "Comprar"}
      </button>
    </form>
  );
}
