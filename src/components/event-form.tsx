"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type EventFormProps = {
  organizationId?: string;
};

export function EventForm({ organizationId }: EventFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    setError(null);

    const ticketTypes = [
      {
        name: formData.get("generalName"),
        price: Number(formData.get("generalPrice")),
        stock: Number(formData.get("generalStock"))
      },
      {
        name: formData.get("vipName"),
        price: Number(formData.get("vipPrice")),
        stock: Number(formData.get("vipStock"))
      }
    ].filter((ticketType) => ticketType.name && ticketType.price > 0 && ticketType.stock > 0);

    const response = await fetch("/api/admin/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        organizationId,
        title: formData.get("title"),
        description: formData.get("description"),
        venueName: formData.get("venueName"),
        venueAddress: formData.get("venueAddress"),
        startsAt: formData.get("startsAt"),
        endsAt: formData.get("endsAt"),
        coverImageUrl: formData.get("coverImageUrl"),
        salesEndAt: formData.get("salesEndAt"),
        ticketTypes
      })
    });

    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error ?? "No se pudo crear el evento");
      return;
    }

    startTransition(() => {
      router.push(`/admin/events/${payload.event.id}`);
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="card grid gap-5 p-8">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-medium">
          Titulo
          <input name="title" required className="input" />
        </label>
        <label className="text-sm font-medium">
          Imagen portada
          <input name="coverImageUrl" type="url" className="input" placeholder="https://..." />
        </label>
      </div>

      <label className="text-sm font-medium">
        Descripcion
        <textarea name="description" required className="input min-h-28" />
      </label>

      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-medium">
          Lugar
          <input name="venueName" required className="input" />
        </label>
        <label className="text-sm font-medium">
          Direccion
          <input name="venueAddress" required className="input" />
        </label>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <label className="text-sm font-medium">
          Inicio evento
          <input name="startsAt" type="datetime-local" required className="input" />
        </label>
        <label className="text-sm font-medium">
          Fin evento
          <input name="endsAt" type="datetime-local" className="input" />
        </label>
        <label className="text-sm font-medium">
          Fin de venta
          <input name="salesEndAt" type="datetime-local" required className="input" />
        </label>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-ink/10 p-5">
          <h2 className="font-semibold">Tipo General</h2>
          <label className="mt-4 block text-sm font-medium">
            Nombre
            <input name="generalName" defaultValue="General" required className="input" />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Precio
            <input name="generalPrice" type="number" min="1" required className="input" />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Stock
            <input name="generalStock" type="number" min="1" required className="input" />
          </label>
        </div>

        <div className="rounded-3xl border border-ink/10 p-5">
          <h2 className="font-semibold">Tipo VIP</h2>
          <label className="mt-4 block text-sm font-medium">
            Nombre
            <input name="vipName" defaultValue="VIP" className="input" />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Precio
            <input name="vipPrice" type="number" min="1" className="input" />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Stock
            <input name="vipStock" type="number" min="1" className="input" />
          </label>
        </div>
      </div>

      {error ? <p className="text-sm text-wine">{error}</p> : null}

      <button type="submit" className="btn-primary" disabled={isPending}>
        {isPending ? "Guardando..." : "Crear evento"}
      </button>
    </form>
  );
}
