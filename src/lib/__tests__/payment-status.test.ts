import { OrderStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { mapMercadoPagoStatus } from "@/lib/payment-status";

describe("mapMercadoPagoStatus", () => {
  it("marks approved payments as approved orders", () => {
    expect(mapMercadoPagoStatus("approved")).toBe(OrderStatus.APPROVED);
  });

  it("keeps pending-like states from issuing tickets", () => {
    expect(mapMercadoPagoStatus("in_process")).toBe(OrderStatus.PENDING);
  });

  it("maps rejected and refunded states explicitly", () => {
    expect(mapMercadoPagoStatus("rejected")).toBe(OrderStatus.REJECTED);
    expect(mapMercadoPagoStatus("refunded")).toBe(OrderStatus.REFUNDED);
  });
});
