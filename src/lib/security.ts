import bcrypt from "bcryptjs";
import crypto from "node:crypto";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function generateOpaqueToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateTicketCode() {
  return `ET-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}
