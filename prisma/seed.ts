import { PrismaClient, UserRole, EventStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addDays } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin1234", 10);

  const organization = await prisma.organization.upsert({
    where: { slug: "boxeo-central" },
    update: {},
    create: {
      name: "Boxeo Central",
      slug: "boxeo-central"
    }
  });

  const [superAdmin, admin, validator] = await Promise.all([
    prisma.user.upsert({
      where: { email: "owner@ethertickets.local" },
      update: {},
      create: {
        email: "owner@ethertickets.local",
        name: "Owner EtherTickets",
        passwordHash,
        role: UserRole.SUPER_ADMIN
      }
    }),
    prisma.user.upsert({
      where: { email: "admin@boxeo.local" },
      update: {},
      create: {
        organizationId: organization.id,
        email: "admin@boxeo.local",
        name: "Admin Boxeo",
        passwordHash,
        role: UserRole.ADMIN
      }
    }),
    prisma.user.upsert({
      where: { email: "puerta@boxeo.local" },
      update: {},
      create: {
        organizationId: organization.id,
        email: "puerta@boxeo.local",
        name: "Validador Puerta",
        passwordHash,
        role: UserRole.VALIDATOR
      }
    })
  ]);

  const event = await prisma.event.upsert({
    where: { slug: "noche-boxeo-julio-2026" },
    update: {},
    create: {
      organizationId: organization.id,
      title: "Noche de Boxeo Julio 2026",
      slug: "noche-boxeo-julio-2026",
      description: "Cartelera profesional con dos peleas titulares.",
      venueName: "Arena Central",
      venueAddress: "Av. Principal 123, Buenos Aires",
      startsAt: addDays(new Date(), 20),
      coverImageUrl: "https://images.unsplash.com/photo-1544717684-1243da23b545?auto=format&fit=crop&w=1200&q=80",
      status: EventStatus.PUBLISHED,
      ticketTypes: {
        create: [
          {
            name: "General",
            price: 8000,
            stock: 300
          },
          {
            name: "VIP",
            price: 15000,
            stock: 50
          }
        ]
      }
    }
  });

  await prisma.validatorAssignment.upsert({
    where: {
      userId_eventId: {
        userId: validator.id,
        eventId: event.id
      }
    },
    update: {},
    create: {
      userId: validator.id,
      eventId: event.id
    }
  });

  console.log("Seed completed", {
    superAdmin: superAdmin.email,
    admin: admin.email,
    validator: validator.email
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
