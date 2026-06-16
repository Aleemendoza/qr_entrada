export function extractTicketToken(rawValue: string) {
  if (rawValue.includes("/t/")) {
    return rawValue.split("/t/").pop() ?? rawValue;
  }

  if (rawValue.startsWith("ticket_token=")) {
    return rawValue.replace("ticket_token=", "");
  }

  return rawValue.trim();
}
