import { Resend } from "resend";
import { env } from "@/lib/env";

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

export async function sendTicketsEmail(input: {
  to: string;
  buyerName: string;
  eventTitle: string;
  ticketLinks: string[];
}) {
  if (!resend || !env.EMAIL_FROM) {
    return;
  }

  await resend.emails.send({
    from: env.EMAIL_FROM,
    to: input.to,
    subject: `Tus entradas para ${input.eventTitle}`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5">
        <h1>Compra confirmada</h1>
        <p>Hola ${input.buyerName}, tu pago fue aprobado.</p>
        <p>Entradas:</p>
        <ul>
          ${input.ticketLinks.map((link) => `<li><a href="${link}">${link}</a></li>`).join("")}
        </ul>
      </div>
    `
  });
}
