import { UserRole } from "@prisma/client";
import { SiteHeader } from "@/components/site-header";
import { ValidatorConsole } from "@/components/validator-console";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ValidatorPage() {
  const session = await requireSession([UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.VALIDATOR]);

  const events =
    session.role === UserRole.VALIDATOR
      ? await db.validatorAssignment.findMany({
          where: { userId: session.userId },
          include: {
            event: true
          }
        })
      : await db.event.findMany({
          where: session.role === UserRole.SUPER_ADMIN ? {} : { organizationId: session.organizationId },
          orderBy: { startsAt: "asc" }
        }).then((items) => items.map((event) => ({ event })));

  return (
    <>
      <SiteHeader />
      <main className="shell pb-16">
        <ValidatorConsole
          events={events.map((item) => ({
            id: item.event.id,
            title: item.event.title
          }))}
        />
      </main>
    </>
  );
}
