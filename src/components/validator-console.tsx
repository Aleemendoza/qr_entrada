"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { extractTicketToken } from "@/lib/token";

type EventOption = {
  id: string;
  title: string;
};

type ValidationResult = {
  status: "valid" | "already_used" | "invalid" | "wrong_event" | "cancelled";
  message: string;
  buyerName?: string;
  ticketType?: string;
  usedAt?: string;
};

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats: string[] }) => {
      detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue: string }>>;
    };
  }
}

export function ValidatorConsole({
  events,
  initialEventId
}: {
  events: EventOption[];
  initialEventId?: string;
}) {
  const barcodeSupported = typeof window !== "undefined" && Boolean(window.BarcodeDetector);
  const [eventId, setEventId] = useState(initialEventId ?? events[0]?.id ?? "");
  const [ticketToken, setTicketToken] = useState("");
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanMode, setScanMode] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const validateToken = useCallback(
    async (rawValue: string) => {
      if (!eventId) {
        setError("Selecciona un evento");
        return;
      }

      const parsedToken = extractTicketToken(rawValue);
      setTicketToken(parsedToken);

      const response = await fetch("/api/validator/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          eventId,
          ticketToken: parsedToken
        })
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "No se pudo validar");
        return;
      }

      setError(null);
      setResult(payload);
    },
    [eventId]
  );

  useEffect(() => {
    if (!scanMode || !barcodeSupported || !videoRef.current) {
      return;
    }

    let frameId = 0;
    let stream: MediaStream | null = null;
    const Detector = window.BarcodeDetector;
    if (!Detector) {
      return;
    }
    const detector = new Detector({ formats: ["qr_code"] });

    async function start() {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment"
        }
      });

      if (!videoRef.current) {
        return;
      }

      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      const loop = async () => {
        if (!videoRef.current) {
          return;
        }

        try {
          const codes = await detector.detect(videoRef.current);
          const code = codes[0]?.rawValue;
          if (code) {
            await validateToken(code);
            setScanMode(false);
            return;
          }
        } catch {
          setError("No se pudo leer la camara");
          setScanMode(false);
          return;
        }

        frameId = window.requestAnimationFrame(loop);
      };

      frameId = window.requestAnimationFrame(loop);
    }

    start().catch(() => {
      setError("El navegador no pudo abrir la camara");
      setScanMode(false);
    });

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [barcodeSupported, scanMode, validateToken]);

  const tone =
    result?.status === "valid"
      ? "bg-lagoon text-white"
      : result?.status === "already_used"
        ? "bg-skyburn text-white"
        : result
          ? "bg-wine text-white"
          : "bg-white";

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <section className="card space-y-4 p-6">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-skyburn">Puerta</p>
          <h1 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-bold">
            Validador QR
          </h1>
        </div>

        <label className="text-sm font-medium">
          Evento
          <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="input">
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>
        </label>

        <button type="button" className="btn-primary" onClick={() => setScanMode((current) => !current)}>
          {scanMode ? "Detener camara" : "Escanear QR"}
        </button>

        {barcodeSupported ? null : (
          <p className="text-sm text-ink/60">
            Si el navegador no soporta escaneo QR, usa el modo manual.
          </p>
        )}

        {scanMode ? <video ref={videoRef} className="aspect-square w-full rounded-3xl bg-ink object-cover" /> : null}

        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void validateToken(ticketToken);
          }}
        >
          <label className="text-sm font-medium">
            Modo manual
            <input
              value={ticketToken}
              onChange={(event) => setTicketToken(event.target.value)}
              placeholder="Pega token, URL o codigo"
              className="input"
            />
          </label>
          <button type="submit" className="btn-secondary">
            Validar manualmente
          </button>
        </form>

        {error ? <p className="text-sm text-wine">{error}</p> : null}
      </section>

      <section className={`card min-h-[28rem] p-6 transition ${tone}`}>
        <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold">Resultado</h2>
        {result ? (
          <div className="mt-8 space-y-4">
            <p className="text-4xl font-bold">{result.message}</p>
            {result.buyerName ? <p>Comprador: {result.buyerName}</p> : null}
            {result.ticketType ? <p>Tipo: {result.ticketType}</p> : null}
            {result.usedAt ? <p>Usada: {result.usedAt}</p> : null}
          </div>
        ) : (
          <div className="mt-8 space-y-3 text-ink/70">
            <p>Escanea el QR o usa la busqueda manual.</p>
            <p>Si no hay internet, el sistema debe mostrar error claro. No hay validacion offline en el MVP.</p>
          </div>
        )}
      </section>
    </div>
  );
}
