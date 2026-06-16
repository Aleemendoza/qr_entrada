import { describe, expect, it } from "vitest";
import { extractTicketToken } from "@/lib/token";

describe("extractTicketToken", () => {
  it("extracts token from public ticket URLs", () => {
    expect(extractTicketToken("https://tickets.tudominio.com/t/ckx_123")).toBe("ckx_123");
  });

  it("supports legacy query style tokens", () => {
    expect(extractTicketToken("ticket_token=ckx_legacy")).toBe("ckx_legacy");
  });

  it("returns raw manual values unchanged", () => {
    expect(extractTicketToken("manual-token")).toBe("manual-token");
  });
});
