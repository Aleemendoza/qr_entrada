import { Prisma, TicketStatus, ValidationResult } from "@prisma/client";
import { db } from "@/lib/db";
import { hashToken } from "@/lib/security";

export type ValidationResponse = {
  status: "valid" | "already_used" | "invalid" | "wrong_event" | "cancelled";
  message: string;
  buyerName?: string;
  ticketType?: string;
  usedAt?: string;
};

export async function validateTicketForEvent(params: {
  eventId: string;
  ticketToken: string;
  validatorUserId?: string;
  deviceInfo?: string;
}): Promise<ValidationResponse> {
  const qrTokenHash = hashToken(params.ticketToken);

  return db.$transaction(async (tx) => {
    const ticket = await tx.ticket.findUnique({
      where: { qrTokenHash },
      include: {
        order: true,
        ticketType: true
      }
    });

    if (!ticket) {
      await tx.validation.create({
        data: {
          eventId: params.eventId,
          validatorUserId: params.validatorUserId,
          deviceInfo: params.deviceInfo,
          result: ValidationResult.INVALID
        }
      });

      return {
        status: "invalid",
        message: "QR invalido"
      };
    }

    if (ticket.eventId !== params.eventId) {
      await tx.validation.create({
        data: {
          eventId: params.eventId,
          ticketId: ticket.id,
          validatorUserId: params.validatorUserId,
          deviceInfo: params.deviceInfo,
          result: ValidationResult.WRONG_EVENT
        }
      });

      return {
        status: "wrong_event",
        message: "Esta entrada pertenece a otro evento"
      };
    }

    if (ticket.status === TicketStatus.CANCELLED || ticket.status === TicketStatus.REFUNDED) {
      await tx.validation.create({
        data: {
          eventId: params.eventId,
          ticketId: ticket.id,
          validatorUserId: params.validatorUserId,
          deviceInfo: params.deviceInfo,
          result: ValidationResult.CANCELLED
        }
      });

      return {
        status: "cancelled",
        message: "Entrada anulada"
      };
    }

    if (ticket.status === TicketStatus.USED) {
      await tx.validation.create({
        data: {
          eventId: params.eventId,
          ticketId: ticket.id,
          validatorUserId: params.validatorUserId,
          deviceInfo: params.deviceInfo,
          result: ValidationResult.ALREADY_USED
        }
      });

      return {
        status: "already_used",
        message: "Entrada ya utilizada",
        usedAt: ticket.usedAt?.toISOString()
      };
    }

    if (ticket.order.status !== "APPROVED") {
      await tx.validation.create({
        data: {
          eventId: params.eventId,
          ticketId: ticket.id,
          validatorUserId: params.validatorUserId,
          deviceInfo: params.deviceInfo,
          result: ValidationResult.INVALID
        }
      });

      return {
        status: "invalid",
        message: "Entrada no pagada"
      };
    }

    const usedAt = new Date();
    const update = await tx.ticket.updateMany({
      where: {
        id: ticket.id,
        status: TicketStatus.ACTIVE
      },
      data: {
        status: TicketStatus.USED,
        usedAt,
        usedByUserId: params.validatorUserId
      }
    });

    if (update.count === 0) {
      return {
        status: "already_used",
        message: "Entrada ya utilizada",
        usedAt: ticket.usedAt?.toISOString()
      };
    }

    await tx.validation.create({
      data: {
        eventId: params.eventId,
        ticketId: ticket.id,
        validatorUserId: params.validatorUserId,
        deviceInfo: params.deviceInfo,
        result: ValidationResult.VALID
      }
    });

    return {
      status: "valid",
      message: "Entrada valida",
      buyerName: ticket.order.buyerName,
      ticketType: ticket.ticketType.name
    };
  }, {
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable
  });
}
