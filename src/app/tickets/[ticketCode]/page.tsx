import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { TicketCard } from "@/components/ticket-card";
import { buildTicketQrDataUrl } from "@/lib/tickets";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TicketPage({ params }: { params: Promise<{ ticketCode: string }> }) {
  const { ticketCode } = await params;
  const ticket = await db.ticket.findUnique({
    where: { ticketCode },
    include: {
      event: true,
      order: true,
      ticketType: true
    }
  });

  if (!ticket) {
    notFound();
  }

  const qrDataUrl = await buildTicketQrDataUrl(ticket.qrToken);

  return (
    <>
      <SiteHeader />
      <main className="shell pb-16">
        <TicketCard
          eventTitle={ticket.event.title}
          venueName={ticket.event.venueName}
          startsAt={ticket.event.startsAt}
          buyerName={ticket.order.buyerName}
          ticketType={ticket.ticketType.name}
          ticketCode={ticket.ticketCode}
          qrDataUrl={qrDataUrl}
          status={ticket.status}
        />
      </main>
    </>
  );
}
