export const PERMISSIONS = {
  events: [
    "events.create",
    "events.update",
    "events.delete",
    "events.manage_registration",
    "events.clear_players",
  ],

  parties: [
    "parties.create",
    "parties.update",
    "parties.delete",
  ],

  slots: [
    "slots.create",
    "slots.update",
    "slots.delete",
    "slots.clear_player",
  ],

  equipment: [
    "equipment.update",
  ],

  accounts: [
    "accounts.view",
    "accounts.create",
    "accounts.update",
    "accounts.delete",
  ],

  permissions: [
    "permissions.view",
    "permissions.update",
  ],
} as const;

export const ALL_PERMISSIONS =
  Object.values(PERMISSIONS).flat();

export type Permission = (typeof ALL_PERMISSIONS)[number];