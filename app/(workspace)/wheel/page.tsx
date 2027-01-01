"use client";

import LuckyWheel from "@/app/components/LuckyWheel";
import { useWorkspace } from "@/app/components/workspace/WorkspaceProvider";

export default function WheelPage() {
  const { room } = useWorkspace();

  return (
    <LuckyWheel
      registeredPlayers={room.parties.flatMap((party) =>
        party.slots.map((slot) => slot.player).filter(Boolean),
      )}
    />
  );
}