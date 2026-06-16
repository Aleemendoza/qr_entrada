import { UserRole } from "@prisma/client";
import { db } from "@/lib/db";

export async function assertValidatorEventAccess(userId: string, eventId: string) {
  const assignment = await db.validatorAssignment.findUnique({
    where: {
      userId_eventId: {
        userId,
        eventId
      }
    }
  });

  if (!assignment) {
    throw new Error("No autorizado para validar este evento");
  }
}

export function canManageOrganization(role: UserRole) {
  return role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN;
}
