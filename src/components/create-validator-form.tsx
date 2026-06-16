"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function CreateValidatorForm({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    setError(null);

    const response = await fetch("/api/admin/validators", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        eventId,
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password")
      })
    });

    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error ?? "No se pudo crear el validador");
      return;
    }

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="mt-4 rounded-2xl border border-ink/10 p-4">
      <h3 className="font-semibold">Agregar validador</h3>
      <div className="mt-4 grid gap-4">
        <input name="name" required placeholder="Nombre" className="input" />
        <input name="email" type="email" required placeholder="Email" className="input" />
        <input name="password" type="password" required placeholder="Password inicial" className="input" />
      </div>
      {error ? <p className="mt-3 text-sm text-wine">{error}</p> : null}
      <button type="submit" className="btn-secondary mt-4" disabled={isPending}>
        {isPending ? "Creando..." : "Crear y asignar"}
      </button>
    </form>
  );
}
