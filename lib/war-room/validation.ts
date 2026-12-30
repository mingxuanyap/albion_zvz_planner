import { z } from "zod";

export const roleSchema = z.enum([
  "tank",
  "dps",
  "heal",
  "support",
]);

export const categorySchema = z.enum([
  "weapon",
  "offhand",
  "head",
  "armor",
  "shoes",
  "cape",
  "food",
  "potion",
  "mount",
]);

export const itemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: categorySchema,
  tier: z.number().int().min(1).max(8),
  enchant: z.number().int().min(0).max(4),
});

export const gearSchema = z.object({
  weapon: itemSchema.optional(),
  offhand: itemSchema.optional(),
  head: itemSchema.optional(),
  armor: itemSchema.optional(),
  shoes: itemSchema.optional(),
  cape: itemSchema.optional(),
  food: itemSchema.optional(),
  potion: itemSchema.optional(),
  mount: itemSchema.optional(),
}).strict().superRefine((gear, ctx) => {
  for (const [category, item] of Object.entries(gear)) {
    if (item && item.category !== category) {
      ctx.addIssue({
        code: "custom",
        path: [category],
        message: "Equipment category mismatch",
      });
    }
  }
});

export const slotSchema = z.object({
  id: z.string().min(1),
  role: roleSchema,
  player: z.string().max(80),
  gear: gearSchema,
});

export const partySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  slots: z.array(slotSchema).max(20),
});

export const warRoomSchema = z.object({
  title: z.string().min(1),
  date: z.string().min(1),
  location: z.string(),
  parties: z.array(partySchema).min(1),
});

export function buildClaimKey(
  eventId: string,
  player: string
) {
  const normalized = player
    .normalize("NFKC")
    .trim()
    .toLowerCase();

  return normalized
    ? `${eventId}:${normalized}`
    : null;
}

export function formatEventDate(date: Date) {
  return new Date(
    date.getTime() + 8 * 60 * 60 * 1000
  ).toISOString().slice(0, 16);
}

export function parseEventDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    throw new Error("Invalid event date format");
  }

  const date = new Date(`${value}+08:00`);

  if (
    Number.isNaN(date.getTime()) ||
    formatEventDate(date) !== value
  ) {
    throw new Error("Invalid event date");
  }

  return date;
}