import { prisma } from "../prisma";
import { formatEventDate } from "./validation";

type Database = Pick<typeof prisma, "event">;

export async function getWarRoom(db: Database = prisma, eventId?: string) {
  const event = await db.event.findFirst({
    where: eventId ? { id: eventId } : undefined,

    orderBy: [{ createdAt: "desc" }, { id: "desc" }],

    select: {
      id: true,
      title: true,
      date: true,
      location: true,
      registrationOpen: true,

      parties: {
        orderBy: {
          position: "asc",
        },

        select: {
          id: true,
          name: true,
          description: true,

          slots: {
            orderBy: {
              position: "asc",
            },

            select: {
              id: true,
              role: true,
              player: true,

              equipment: {
                select: {
                  itemId: true,
                  name: true,
                  category: true,
                  tier: true,
                  enchant: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!event) return null;

  return {
    id: event.id,
    title: event.title,
    date: formatEventDate(event.date),
    location: event.location,
    registrationOpen: event.registrationOpen,

    parties: event.parties.map((party) => ({
      id: party.id,
      name: party.name,
      description: party.description,

      slots: party.slots.map((slot) => ({
        id: slot.id,
        role: slot.role,
        player: slot.player,

        gear: Object.fromEntries(
          slot.equipment.map((item) => [
            item.category,
            {
              id: item.itemId,
              name: item.name,
              category: item.category,
              tier: item.tier,
              enchant: item.enchant,
            },
          ]),
        ),
      })),
    })),
  };
}
