import { z } from "zod";
import { gearSchema, roleSchema } from "./validation";
import type { Permission } from "../auth/permissions";

const id = z.string().min(1).max(100);

export const warRoomActionSchema = z.object({
  eventId: id,

  command: z.discriminatedUnion("action", [
    z.object({
      action: z.literal("event.update"),
      title: z.string().trim().min(1).max(300),
      date: z.string(),
      location: z.string().trim().max(200),
    }),

    z.object({
      action: z.literal("event.registration"),
      registrationOpen: z.boolean(),
    }),

    z.object({
      action: z.literal("event.clearPlayers"),
    }),

    z.object({
      action: z.literal("party.create"),
    }),

    z.object({
      action: z.literal("party.copy"),
      partyId: id,
    }),

    z.object({
      action: z.literal("party.update"),
      partyId: id,
      description: z.string().max(200),
    }),

    z.object({
      action: z.literal("party.delete"),
      partyId: id,
    }),

    z.object({
      action: z.literal("slot.create"),
      partyId: id,
    }),

    z.object({
      action: z.literal("slot.delete"),
      slotId: id,
    }),

    z.object({
      action: z.literal("slot.role"),
      slotId: id,
      role: roleSchema,
    }),

    z.object({
      action: z.literal("slot.reorder"),
      partyId: id,
      slotIds: z.array(id).min(1).max(20),
    }),

    z.object({
      action: z.literal("slot.gear"),
      slotId: id,
      gear: gearSchema,
    }),

    z.object({
      action: z.literal("claim"),
      slotId: id,
      player: z.string().trim().min(1).max(24),
    }),

    z.object({
      action: z.literal("release"),
      slotId: id,
      expectedPlayer: z.string().min(1).max(80),
    }),
  ]),
});

type Command = z.infer<
  typeof warRoomActionSchema
>["command"];

type ProtectedAction = Exclude<
  Command["action"],
  "claim" | "release"
>;

export const ACTION_PERMISSIONS: Record<
  ProtectedAction,
  Permission
> = {
  "event.update": "events.update",
  "event.registration": "events.manage_registration",
  "event.clearPlayers": "events.clear_players",

  "party.create": "parties.create",
  "party.copy": "parties.create",
  "party.update": "parties.update",
  "party.delete": "parties.delete",

  "slot.create": "slots.create",
  "slot.delete": "slots.delete",
  "slot.role": "slots.update",
  "slot.reorder": "slots.update",
  "slot.gear": "equipment.update",
};