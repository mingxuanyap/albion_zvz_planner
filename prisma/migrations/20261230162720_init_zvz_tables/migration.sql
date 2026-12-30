-- CreateEnum
CREATE TYPE "Role" AS ENUM ('tank', 'dps', 'heal', 'support');

-- CreateEnum
CREATE TYPE "EquipmentCategory" AS ENUM ('weapon', 'offhand', 'head', 'armor', 'shoes', 'cape', 'food', 'potion', 'mount');

-- CreateTable
CREATE TABLE "events" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "date" TIMESTAMPTZ(3) NOT NULL,
    "location" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parties" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "position" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "parties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "party_slots" (
    "id" TEXT NOT NULL,
    "party_id" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'dps',
    "player" TEXT NOT NULL DEFAULT '',
    "position" INTEGER NOT NULL,
    "claimed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "party_slots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "slot_equipment" (
    "id" TEXT NOT NULL,
    "slot_id" TEXT NOT NULL,
    "category" "EquipmentCategory" NOT NULL,
    "item_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tier" INTEGER NOT NULL,
    "enchant" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "slot_equipment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "parties_event_id_position_key" ON "parties"("event_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "party_slots_party_id_position_key" ON "party_slots"("party_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "slot_equipment_slot_id_category_key" ON "slot_equipment"("slot_id", "category");

-- AddForeignKey
ALTER TABLE "parties" ADD CONSTRAINT "parties_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "party_slots" ADD CONSTRAINT "party_slots_party_id_fkey" FOREIGN KEY ("party_id") REFERENCES "parties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "slot_equipment" ADD CONSTRAINT "slot_equipment_slot_id_fkey" FOREIGN KEY ("slot_id") REFERENCES "party_slots"("id") ON DELETE CASCADE ON UPDATE CASCADE;
