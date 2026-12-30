import fs from "node:fs";

const raw = JSON.parse(
  fs.readFileSync("data/items.raw.json", "utf8")
);

function getCategory(id) {
  if (/^(MAIN_|2H_)/.test(id)) return "weapon";
  if (id.startsWith("OFF_")) return "offhand";
  if (id.startsWith("HEAD_")) return "head";
  if (id.startsWith("ARMOR_")) return "armor";
  if (id.startsWith("SHOES_")) return "shoes";

  if (id === "CAPE" || id.startsWith("CAPEITEM_")) {
    return "cape";
  }

  if (id.startsWith("MEAL_")) return "food";
  if (id.startsWith("POTION_")) return "potion";
  if (id.startsWith("MOUNT_")) return "mount";

  return null;
}

const items = raw.flatMap((row) => {
  const match = row.UniqueName.match(
    /^T([1-8])_([A-Z0-9_]+)(?:@([0-4]))?$/
  );

  if (!match) return [];

  const [, tier, id, enchant = "0"] = match;
  const category = getCategory(id);

  if (!category) return [];

  const names = row.LocalizedNames ?? {};
  const name = names["ZH-CN"] || names["EN-US"];

  if (!name) return [];

  return [{
    id,
    name,
    enName: names["EN-US"] || "",
    category,
    tier: Number(tier),
    enchant: Number(enchant),
  }];
});

fs.writeFileSync(
  "lib/items.generated.json",
  JSON.stringify(items, null, 2),
  "utf8"
);

console.log(`Imported ${items.length} item variants`);
console.table(
  items.reduce((result, item) => {
    result[item.category] =
      (result[item.category] || 0) + 1;

    return result;
  }, {})
);