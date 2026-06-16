import Image from "next/image";
import { formatDateTime } from "@/lib/utils";

type TicketCardProps = {
  eventTitle: string;
  venueName: string;
  startsAt: Date;
  buyerName: string;
  ticketType: string;
  ticketCode: string;
  qrDataUrl: string;
  status: string;
};

export function TicketCard(props: TicketCardProps) {
  return (
    <section className="card mx-auto max-w-3xl overflow-hidden">
      <div className="grid gap-8 p-8 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-skyburn">Ticket</p>
          <h1 className="mt-3 font-[family-name:var(--font-heading)] text-4xl font-bold">
            {props.eventTitle}
          </h1>
          <div className="mt-6 space-y-3 text-ink/75">
            <p>Comprador: {props.buyerName}</p>
            <p>Lugar: {props.venueName}</p>
            <p>Fecha: {formatDateTime(props.startsAt)}</p>
            <p>Tipo: {props.ticketType}</p>
            <p>Codigo: {props.ticketCode}</p>
            <p>Estado: {props.status}</p>
          </div>
        </div>

        <div className="rounded-[2rem] bg-ink p-6 text-white">
          <p className="text-sm uppercase tracking-[0.3em] text-white/70">Acceso</p>
          <div className="mt-5 rounded-[1.5rem] bg-white p-4">
            <Image src={props.qrDataUrl} width={360} height={360} alt="QR de acceso" className="h-full w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
