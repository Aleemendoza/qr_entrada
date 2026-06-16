"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    setError(null);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password")
      })
    });

    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error ?? "No se pudo iniciar sesion");
      return;
    }

    startTransition(() => {
      router.push(payload.redirectTo ?? "/admin");
      router.refresh();
    });
  }

  return (
    <form
      action={handleSubmit}
      className="card mx-auto flex w-full max-w-md flex-col gap-4 p-8"
    >
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-skyburn">Acceso</p>
        <h1 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold">
          Ingresar al sistema
        </h1>
      </div>

      <label className="text-sm font-medium">
        Email
        <input name="email" type="email" required className="input" />
      </label>

      <label className="text-sm font-medium">
        Password
        <input name="password" type="password" required className="input" />
      </label>

      {error ? <p className="text-sm text-wine">{error}</p> : null}

      <button type="submit" className="btn-primary" disabled={isPending}>
        {isPending ? "Ingresando..." : "Ingresar"}
      </button>

      <p className="text-xs text-ink/60">
        Usuarios seed: `owner@ethertickets.local`, `admin@boxeo.local`, `puerta@boxeo.local`
      </p>
    </form>
  );
}
