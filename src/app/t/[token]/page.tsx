import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TicketTokenRedirectPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const ticket = await db.ticket.findUnique({
    where: { qrToken: token }
  });

  if (!ticket) {
    redirect("/validator");
  }

  redirect(`/tickets/${ticket.ticketCode}`);
}
