"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function PublishEventButton({ eventId, published }: { eventId: string; published: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  async function handlePublish() {
    const response = await fetch(`/api/admin/events/${eventId}/publish`, {
      method: "PATCH"
    });

    if (!response.ok) {
      return;
    }

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <button type="button" className="btn-primary" onClick={handlePublish} disabled={isPending || published}>
      {published ? "Publicado" : isPending ? "Publicando..." : "Publicar evento"}
    </button>
  );
}
