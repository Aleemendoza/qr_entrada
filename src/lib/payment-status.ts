import { OrderStatus } from "@prisma/client";

export function mapMercadoPagoStatus(status: string) {
  switch (status) {
    case "approved":
      return OrderStatus.APPROVED;
    case "rejected":
      return OrderStatus.REJECTED;
    case "cancelled":
      return OrderStatus.CANCELLED;
    case "refunded":
      return OrderStatus.REFUNDED;
    default:
      return OrderStatus.PENDING;
  }
}
