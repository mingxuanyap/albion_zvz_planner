import generatedItems from "./items.generated.json";
export type Role = "tank" | "dps" | "heal" | "support";
export type Category =
  | "weapon"
  | "offhand"
  | "head"
  | "armor"
  | "shoes"
  | "cape"
  | "food"
  | "potion"
  | "mount";
export type Item = {
  id: string;
  name: string;
  enName?: string;
  category: Category;
  tier: number;
  enchant: number;
};
export type Gear = Partial<Record<Category, Item>>;
export type Slot = { id: string; role: Role; player: string; gear: Gear };
export type Party = {
  id: string;
  name: string;
  description: string;
  slots: Slot[];
};
export type WarRoom = {
  title: string;
  date: string;
  location: string;
  parties: Party[];
};
export const categoryLabels: Record<Category, string> = {
  weapon: "武器",
  offhand: "副手",
  head: "头",
  armor: "衣服",
  shoes: "鞋子",
  cape: "披风",
  food: "食物",
  potion: "药水",
  mount: "坐骑",
};
export const categories: Category[] = [
  "weapon",
  "offhand",
  "head",
  "armor",
  "shoes",
  "cape",
  "food",
  "potion",
  "mount",
];
export const roles: Record<Role, { label: string; en: string; color: string }> =
  {
    tank: { label: "坦克", en: "Tank", color: "#78a8d7" },
    dps: { label: "DPS", en: "Damage", color: "#e38d82" },
    heal: { label: "治疗", en: "Healer", color: "#80cba7" },
    support: { label: "辅助", en: "Support", color: "#b5a0e0" },
  };
const item = (
  id: string,
  name: string,
  category: Category,
  tier = 6,
  enchant = 3,
): Item => ({ id, name, category, tier, enchant });
const starterCatalog: Item[] = [
  item("MAIN_MACE", "单手锤钉", "weapon"),
  item("2H_HAMMER", "重锤", "weapon"),
  item("2H_GLAIVE_CRYSTAL", "裂域斧 · Rift Glaive", "weapon"),
  item("2H_DUALSWORD", "双剑", "weapon"),
  item("2H_KNUCKLES_SET3", "刺拳", "weapon"),
  item("MAIN_HOLYSTAFF", "神圣法杖", "weapon"),
  item("MAIN_ARCANESTAFF", "奥术法杖", "weapon"),
  item("OFF_SHIELD", "盾牌", "offhand"),
  item("HEAD_PLATE_SET1", "士兵头", "head", 5),
  item("HEAD_LEATHER_SET3", "刺客头", "head", 5),
  item("ARMOR_PLATE_SET1", "士兵盔甲", "armor"),
  item("ARMOR_LEATHER_SET3", "刺客外套", "armor"),
  item("ARMOR_CLOTH_SET1", "学者长袍", "armor"),
  item("SHOES_PLATE_SET1", "士兵鞋", "shoes", 5),
  item("SHOES_LEATHER_SET3", "刺客鞋", "shoes", 5),
  item("CAPEITEM_FW_THETFORD", "紫光披风", "cape", 6, 1),
  item("MEAL_STEW", "炖牛肉", "food", 8, 2),
  item("MEAL_SANDWICH", "三明治", "food", 8, 2),
  item("POTION_REVIVE", "巨大药水", "potion", 7, 0),
  item("MOUNT_HORSE", "骑乘马", "mount", 6, 0),
];
export const catalog: Item[] = generatedItems as Item[];

export const equipmentOptions: Item[] = Array.from(
  new Map(catalog.map((item) => [item.id, item])).values(),
);

export function getVariants(id: string): Item[] {
  return catalog.filter((item) => item.id === id);
}
export function imageUrl(i: Item, size = 128) {
  return `https://render.albiononline.com/v1/item/T${i.tier}_${i.id}${i.enchant ? "@" + i.enchant : ""}.png?quality=1&size=${size}`;
}
const get = (id: string): Item => starterCatalog.find((x) => x.id === id)!;
export function makeSlot(
  id: string,
  role: Role,
  weapon: string,
  player = "",
): Slot {
  const gear: Gear = {
    weapon: get(weapon),
    head: get("HEAD_PLATE_SET1"),
    armor: get(
      role === "tank"
        ? "ARMOR_PLATE_SET1"
        : role === "dps"
          ? "ARMOR_LEATHER_SET3"
          : "ARMOR_CLOTH_SET1",
    ),
    shoes: get("SHOES_PLATE_SET1"),
    cape: get("CAPEITEM_FW_THETFORD"),
    food: get("MEAL_STEW"),
    potion: get("POTION_REVIVE"),
    mount: get("MOUNT_HORSE"),
  };
  if (weapon.startsWith("MAIN_")) gear.offhand = get("OFF_SHIELD");
  return { id, role, player, gear };
}
export const initial: WarRoom = {
  title: "Open World Mass",
  date: "2026-12-30T21:00",
  location: "Thetford Portal",
  parties: [
    {
      id: "p1",
      name: "PT 01",
      description: "主攻队 · Main Engage",
      slots: [
        makeSlot("1", "tank", "MAIN_MACE", "ShieldBear"),
        makeSlot("2", "tank", "2H_HAMMER"),
        makeSlot("3", "dps", "2H_GLAIVE_CRYSTAL", "MingXuan"),
        makeSlot("4", "dps", "2H_KNUCKLES_SET3"),
        makeSlot("5", "heal", "MAIN_HOLYSTAFF", "Luna"),
        makeSlot("6", "support", "MAIN_ARCANESTAFF", "Kuro"),
      ],
    },
    {
      id: "p2",
      name: "PT 02",
      description: "防守队 · Defensive",
      slots: [
        makeSlot("7", "tank", "MAIN_MACE", "Raven"),
        makeSlot("8", "dps", "2H_DUALSWORD", "Ace"),
        makeSlot("9", "dps", "2H_KNUCKLES_SET3"),
        makeSlot("10", "heal", "MAIN_HOLYSTAFF", "Mia"),
        makeSlot("11", "support", "MAIN_ARCANESTAFF"),
        makeSlot("12", "tank", "2H_HAMMER", "Neo"),
      ],
    },
  ],
};

export const weaponFamilies = [
  "剑",
  "斧",
  "锤",
  "钉锤",
  "长矛",
  "匕首",
  "战斗手套",
  "长棍",
  "弓",
  "弩",
  "火焰法杖",
  "冰霜法杖",
  "诅咒法杖",
  "奥术法杖",
  "神圣法杖",
  "自然法杖",
  "变形法杖",
  "其他",
] as const;

export function getWeaponFamily(id: string): string {
  const type = id.split("_")[1] || "";

  const mapping: Record<string, string[]> = {
    剑: ["SWORD", "CLAYMORE", "DUALSWORD", "SCIMITAR", "DUALSCIMITAR"],
    斧: ["AXE", "HALBERD", "SCYTHE", "DUALAXE", "CLEAVER"],
    锤: ["HAMMER", "POLEHAMMER", "DUALHAMMER", "RAM"],
    钉锤: ["MACE", "FLAIL", "ROCKMACE", "DUALMACE"],
    长矛: ["SPEAR", "GLAIVE", "HARPOON", "TRIDENT"],
    匕首: [
      "DAGGER",
      "DAGGERPAIR",
      "CLAWPAIR",
      "RAPIER",
      "DUALSICKLE",
      "IRONGAUNTLETS",
    ],
    战斗手套: ["KNUCKLES"],
    长棍: [
      "QUARTERSTAFF",
      "DOUBLEBLADEDSTAFF",
      "IRONCLADEDSTAFF",
      "COMBATSTAFF",
      "TWINSCYTHE",
      "ROCKSTAFF",
    ],
    弓: ["BOW", "LONGBOW", "WARBOW"],
    弩: [
      "CROSSBOW",
      "CROSSBOWLARGE",
      "DUALCROSSBOW",
      "1HCROSSBOW",
      "REPEATINGCROSSBOW",
    ],
    火焰法杖: ["FIRESTAFF", "INFERNOSTAFF", "FIRE"],
    冰霜法杖: ["FROSTSTAFF", "GLACIALSTAFF", "ICEGAUNTLETS", "ICECRYSTAL"],
    诅咒法杖: ["CURSEDSTAFF", "DEMONICSTAFF", "SKULLORB"],
    奥术法杖: ["ARCANESTAFF", "ENIGMATICSTAFF", "ENIGMATICORB", "ARCANE"],
    神圣法杖: ["HOLYSTAFF", "DIVINESTAFF"],
    自然法杖: ["NATURESTAFF", "WILDSTAFF"],
    变形法杖: ["SHAPESHIFTER"],
  };

  for (const [family, types] of Object.entries(mapping)) {
    if (types.includes(type)) {
      return family;
    }
  }

  return "其他";
}

export const armorMaterials = [
  { id: "cloth", label: "布甲" },
  { id: "leather", label: "皮甲" },
  { id: "plate", label: "板甲" },
  { id: "other", label: "其他" },
];

export function getArmorMaterial(id: string): string {
  if (/^(HEAD|ARMOR|SHOES)_CLOTH_/.test(id)) {
    return "cloth";
  }

  if (/^(HEAD|ARMOR|SHOES)_LEATHER_/.test(id)) {
    return "leather";
  }

  if (/^(HEAD|ARMOR|SHOES)_PLATE_/.test(id)) {
    return "plate";
  }

  return "other";
}
