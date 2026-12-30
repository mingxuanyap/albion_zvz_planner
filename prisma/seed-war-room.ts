import "dotenv/config";

import { prisma } from "../lib/prisma";

async function main() {
  const result = await prisma.$transaction(
    async (tx) => {
      const existing = await tx.event.count();

      if (existing > 0) {
        console.log("Event already exists. Skipped.");
        return null;
      }

      return tx.event.create({
        data: {
          title: "Open World Mass",
          date: new Date(),
          location: "Thetford Portal",
          registrationOpen: true,

          parties: {
            create: {
              name: "PT 01",
              description: "主攻队",
              position: 1,

              slots: {
                create: Array.from({ length: 20 }, (_, index) => ({
                  role: "dps" as const,
                  player: "",
                  position: index + 1,
                })),
              },
            },
          },
        },

        include: {
          parties: {
            include: {
              slots: true,
            },
          },
        },
      });
    },

    {
      isolationLevel: "Serializable",
    },
  );

  if (!result) return;

  console.log("War Room created successfully");
  console.log("Event:", result.title);
  console.log("Event ID:", result.id);
  console.log("Total parties:", result.parties.length);

  console.log(
    "Total slots:",
    result.parties.reduce((total, party) => total + party.slots.length, 0),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
