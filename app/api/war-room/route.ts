import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { catalog } from "@/lib/data";
import { getWarRoom } from "@/lib/war-room/service";

import {
  warRoomActionSchema,
  ACTION_PERMISSIONS,
} from "@/lib/war-room/actions";

import { buildClaimKey, parseEventDate } from "@/lib/war-room/validation";

import {
  AdminError,
  requirePermission,
  adminErrorResponse,
} from "@/lib/auth/admin";

import { isSameOrigin } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function GET() {
  try {
    const data = await prisma.$transaction((tx) => getWarRoom(tx), {
      isolationLevel: "RepeatableRead",
    });

    if (!data) {
      return NextResponse.json(
        {
          status: false,
          message: "No event found",
          data: null,
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        status: true,
        message: "Success",
        data,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isSameOrigin(request)) {
      throw new AdminError(403, "Forbidden");
    }

    const body = await request.json().catch(() => null);

    const parsed = warRoomActionSchema.safeParse(body);

    if (!parsed.success) {
      throw new AdminError(
        422,
        parsed.error.issues[0]?.message || "Invalid request",
      );
    }

    const { eventId, command } = parsed.data;

    const result = await prisma.$transaction(
      async (tx) => {
        if (command.action !== "claim" && command.action !== "release") {
          await requirePermission(
            request,
            ACTION_PERMISSIONS[command.action],
            tx,
          );
        }

        const event = await tx.event.findUnique({
          where: { id: eventId },
        });

        if (!event) {
          throw new AdminError(404, "Event not found");
        }

        async function getParty(partyId: string) {
          const party = await tx.party.findFirst({
            where: {
              id: partyId,
              eventId,
            },
            include: {
              slots: {
                orderBy: {
                  position: "asc",
                },
                include: {
                  equipment: true,
                },
              },
            },
          });

          if (!party) {
            throw new AdminError(404, "Party not found");
          }

          return party;
        }

        async function getSlot(slotId: string) {
          const slot = await tx.partySlot.findFirst({
            where: {
              id: slotId,
              party: {
                eventId,
              },
            },
          });

          if (!slot) {
            throw new AdminError(404, "Slot not found");
          }

          return slot;
        }

        async function nextParty() {
          const parties = await tx.party.findMany({
            where: { eventId },
            select: {
              name: true,
              position: true,
            },
          });

          let number = 1;

          while (
            parties.some(
              (p) => p.name === `PT ${String(number).padStart(2, "0")}`,
            )
          ) {
            number++;
          }

          return {
            name: `PT ${String(number).padStart(2, "0")}`,
            position: Math.max(0, ...parties.map((p) => p.position)) + 1,
          };
        }

        switch (command.action) {
          case "event.update": {
            let date: Date;

            try {
              date = parseEventDate(command.date);
            } catch {
              throw new AdminError(422, "Invalid event date");
            }

            await tx.event.update({
              where: { id: eventId },
              data: {
                title: command.title,
                date,
                location: command.location,
              },
            });

            break;
          }

          case "event.registration": {
            await tx.event.update({
              where: { id: eventId },
              data: {
                registrationOpen: command.registrationOpen,
              },
            });

            break;
          }

          case "event.clearPlayers": {
            await tx.partySlot.updateMany({
              where: {
                party: { eventId },
              },
              data: {
                player: "",
                claimKey: null,
                claimedAt: null,
              },
            });

            break;
          }

          case "party.create": {
            const next = await nextParty();

            await tx.party.create({
              data: {
                eventId,
                name: next.name,
                position: next.position,
                description: "新队伍",

                slots: {
                  create: Array.from({ length: 20 }, (_, index) => ({
                    role: "dps" as const,
                    player: "",
                    position: index + 1,
                  })),
                },
              },
            });

            break;
          }

          case "party.copy": {
            const source = await getParty(command.partyId);
            const next = await nextParty();

            await tx.party.create({
              data: {
                eventId,
                name: next.name,
                position: next.position,
                description: source.description,

                slots: {
                  create: source.slots.map((slot, index) => ({
                    role: slot.role,
                    player: "",
                    position: index + 1,

                    equipment: {
                      create: slot.equipment.map((item) => ({
                        itemId: item.itemId,
                        name: item.name,
                        category: item.category,
                        tier: item.tier,
                        enchant: item.enchant,
                      })),
                    },
                  })),
                },
              },
            });

            break;
          }

          case "party.update": {
            const party = await getParty(command.partyId);

            await tx.party.update({
              where: { id: party.id },
              data: {
                description: command.description,
              },
            });

            break;
          }

          case "party.delete": {
            const party = await getParty(command.partyId);

            const count = await tx.party.count({
              where: { eventId },
            });

            if (count <= 1) {
              throw new AdminError(422, "至少需要保留一个队伍");
            }

            await tx.party.delete({
              where: { id: party.id },
            });

            break;
          }

          case "slot.create": {
            const party = await getParty(command.partyId);

            if (party.slots.length >= 20) {
              throw new AdminError(422, "每个队伍最多只能有 20 人");
            }

            const position =
              Math.max(0, ...party.slots.map((s) => s.position)) + 1;

            await tx.partySlot.create({
              data: {
                partyId: party.id,
                role: "dps",
                player: "",
                position,
              },
            });

            break;
          }

          case "slot.delete": {
            const slot = await getSlot(command.slotId);

            await tx.partySlot.delete({
              where: { id: slot.id },
            });

            break;
          }

          case "slot.role": {
            const slot = await getSlot(command.slotId);

            await tx.partySlot.update({
              where: { id: slot.id },
              data: {
                role: command.role,
              },
            });

            break;
          }

          case "slot.reorder": {
            const party = await getParty(command.partyId);

            const existingIds = new Set(party.slots.map((s) => s.id));

            const requestedIds = new Set(command.slotIds);

            if (
              command.slotIds.length !== party.slots.length ||
              requestedIds.size !== party.slots.length ||
              command.slotIds.some((id) => !existingIds.has(id))
            ) {
              throw new AdminError(409, "队伍位置已发生变化，请刷新后重试");
            }

            for (let index = 0; index < command.slotIds.length; index++) {
              await tx.partySlot.update({
                where: {
                  id: command.slotIds[index],
                },
                data: {
                  position: -(index + 1),
                },
              });
            }

            for (let index = 0; index < command.slotIds.length; index++) {
              await tx.partySlot.update({
                where: {
                  id: command.slotIds[index],
                },
                data: {
                  position: index + 1,
                },
              });
            }

            break;
          }

          case "slot.gear": {
            const slot = await getSlot(command.slotId);

            if (
              command.gear.weapon?.id.startsWith("2H_") &&
              command.gear.offhand
            ) {
              throw new AdminError(422, "双手武器不能装备副手");
            }

            const equipment = Object.values(command.gear).flatMap((item) => {
              if (!item) return [];

              const validItem = catalog.find(
                (entry) =>
                  entry.id === item.id &&
                  entry.category === item.category &&
                  entry.tier === item.tier &&
                  entry.enchant === item.enchant,
              );

              if (!validItem) {
                throw new AdminError(422, `Invalid equipment: ${item.id}`);
              }

              return [
                {
                  slotId: slot.id,
                  itemId: validItem.id,
                  name: validItem.name,
                  category: validItem.category,
                  tier: validItem.tier,
                  enchant: validItem.enchant,
                },
              ];
            });

            await tx.slotEquipment.deleteMany({
              where: {
                slotId: slot.id,
              },
            });

            if (equipment.length > 0) {
              await tx.slotEquipment.createMany({
                data: equipment,
              });
            }

            break;
          }

          case "claim": {
            if (!event.registrationOpen) {
              throw new AdminError(403, "报名已经关闭");
            }

            const slot = await getSlot(command.slotId);

            if (slot.player) {
              throw new AdminError(409, "此位置已经被其他玩家认领");
            }

            const claimKey = buildClaimKey(eventId, command.player);

            if (!claimKey) {
              throw new AdminError(422, "玩家名字无效");
            }

            const existing = await tx.partySlot.findUnique({
              where: { claimKey },
            });

            if (existing) {
              throw new AdminError(409, "这名玩家已经认领其他位置");
            }

            const updated = await tx.partySlot.updateMany({
              where: {
                id: slot.id,
                player: "",
                claimKey: null,
              },
              data: {
                player: command.player,
                claimKey,
                claimedAt: new Date(),
              },
            });

            if (updated.count !== 1) {
              throw new AdminError(409, "此位置已被其他玩家认领");
            }

            break;
          }

          case "release": {
            if (!event.registrationOpen) {
              await requirePermission(request, "slots.clear_player", tx);
            }

            const slot = await getSlot(command.slotId);

            const updated = await tx.partySlot.updateMany({
              where: {
                id: slot.id,
                player: command.expectedPlayer,
              },
              data: {
                player: "",
                claimKey: null,
                claimedAt: null,
              },
            });

            if (updated.count !== 1) {
              throw new AdminError(409, "报名玩家已发生变化，请刷新后重试");
            }

            break;
          }
        }

        return getWarRoom(tx, eventId);
      },
      {
        isolationLevel: "Serializable",
        timeout: 15000,
      },
    );

    return NextResponse.json(
      {
        status: true,
        message: "Success",
        data: result,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          status: false,
          message: "数据发生冲突，请刷新后重试",
        },
        { status: 409 },
      );
    }

    return adminErrorResponse(error);
  }
}
