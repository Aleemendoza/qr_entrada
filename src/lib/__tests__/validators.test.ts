import { TicketStatus, ValidationResult } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockTx = {
  ticket: {
    findUnique: vi.fn(),
    updateMany: vi.fn()
  },
  validation: {
    create: vi.fn()
  }
};

vi.mock("@/lib/db", () => ({
  db: {
    $transaction: async (callback: (tx: typeof mockTx) => unknown) => callback(mockTx)
  }
}));

vi.mock("@/lib/security", () => ({
  hashToken: (token: string) => `hash:${token}`
}));

const { validateTicketForEvent } = await import("@/lib/validators");

describe("validateTicketForEvent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns invalid when the QR does not exist", async () => {
    mockTx.ticket.findUnique.mockResolvedValue(null);

    const result = await validateTicketForEvent({
      eventId: "event-1",
      ticketToken: "missing-token"
    });

    expect(result.status).toBe("invalid");
    expect(mockTx.validation.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        eventId: "event-1",
        result: ValidationResult.INVALID
      })
    });
  });

  it("marks a valid approved ticket as used", async () => {
    mockTx.ticket.findUnique.mockResolvedValue({
      id: "ticket-1",
      eventId: "event-1",
      status: TicketStatus.ACTIVE,
      usedAt: null,
      order: {
        buyerName: "Juan Perez",
        status: "APPROVED"
      },
      ticketType: {
        name: "General"
      }
    });
    mockTx.ticket.updateMany.mockResolvedValue({ count: 1 });

    const result = await validateTicketForEvent({
      eventId: "event-1",
      ticketToken: "ok-token",
      validatorUserId: "validator-1"
    });

    expect(result).toEqual({
      status: "valid",
      message: "Entrada valida",
      buyerName: "Juan Perez",
      ticketType: "General"
    });
    expect(mockTx.ticket.updateMany).toHaveBeenCalledWith({
      where: {
        id: "ticket-1",
        status: TicketStatus.ACTIVE
      },
      data: expect.objectContaining({
        status: TicketStatus.USED,
        usedByUserId: "validator-1"
      })
    });
  });

  it("returns already_used when the ticket was consumed before", async () => {
    mockTx.ticket.findUnique.mockResolvedValue({
      id: "ticket-1",
      eventId: "event-1",
      status: TicketStatus.USED,
      usedAt: new Date("2026-07-10T22:15:00Z"),
      order: {
        buyerName: "Juan Perez",
        status: "APPROVED"
      },
      ticketType: {
        name: "General"
      }
    });

    const result = await validateTicketForEvent({
      eventId: "event-1",
      ticketToken: "used-token"
    });

    expect(result.status).toBe("already_used");
    expect(result.usedAt).toBe("2026-07-10T22:15:00.000Z");
  });
});
