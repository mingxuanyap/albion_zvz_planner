"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { usePathname, useRouter } from "next/navigation";

import {
  catalog,
  getWeaponFamily,
  getArmorMaterial,
  type Gear,
  type Category,
  type Item,
  type Role,
  type Slot,
  type WarRoom,
} from "@/lib/data";

export const MAX_PARTY_SIZE = 20;

type DatabaseRoom = WarRoom & {
  id: string;
  registrationOpen: boolean;
};

const emptyRoom: DatabaseRoom = {
  id: "",
  title: "",
  date: "",
  location: "",
  registrationOpen: false,
  parties: [
    {
      id: "",
      name: "",
      description: "",
      slots: [],
    },
  ],
};

type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: "tech" | "master" | "staff";
  mustChangePassword: boolean;
  permissions: string[];
};

type Screen =
  | "room"
  | "library"
  | "knowledge"
  | "wheel"
  | "accounts"
  | "permissions";

const SCREEN_PATHS: Record<Screen, string> = {
  room: "/",
  library: "/equipment",
  knowledge: "/knowledge",
  wheel: "/wheel",
  accounts: "/accounts",
  permissions: "/permissions",
};

const SCREEN_BY_PATH: Record<string, Screen | undefined> = {
  "/": "room",
  "/equipment": "library",
  "/knowledge": "knowledge",
  "/wheel": "wheel",
  "/accounts": "accounts",
  "/permissions": "permissions",
};

function useWorkspaceController() {
  const router = useRouter();
  const pathname = usePathname();

  const screen: Screen = pathname?.startsWith("/knowledge/")
    ? "knowledge"
    : (SCREEN_BY_PATH[pathname ?? "/"] ?? "room");

  function setScreen(next: Screen) {
    const targetPath = SCREEN_PATHS[next];

    if (pathname !== targetPath) {
      router.push(targetPath, {
        scroll: false,
      });
    }
  }

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopAccountOpen, setDesktopAccountOpen] = useState(false);

  const desktopAccountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!desktopAccountOpen) return;

    function handleOutsideClick(e: PointerEvent) {
      if (
        e.target instanceof Node &&
        !desktopAccountRef.current?.contains(e.target)
      ) {
        setDesktopAccountOpen(false);
      }
    }

    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDesktopAccountOpen(false);

        desktopAccountRef.current?.querySelector("button")?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [desktopAccountOpen]);
  const mobileMoreRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const dialog = mobileMoreRef.current;
    const media = window.matchMedia("(max-width: 767px)");

    if (!dialog || !media.matches) {
      setMobileMenuOpen(false);
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    function handleResize() {
      if (!media.matches) {
        setMobileMenuOpen(false);
      }
    }

    media.addEventListener("change", handleResize);

    return () => {
      media.removeEventListener("change", handleResize);

      if (dialog.open) {
        dialog.close();
      }
    };
  }, [mobileMenuOpen]);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [draggingSlotId, setDraggingSlotId] = useState<string | null>(null);

  const [dragTarget, setDragTarget] = useState<{
    id: string;
    after: boolean;
  } | null>(null);

  function can(permission: string) {
    if (authLoading || !authUser || authUser.mustChangePassword) {
      return false;
    }

    if (authUser.role === "tech") {
      return true;
    }

    return authUser.permissions.includes(permission);
  }
  const [room, setRoom] = useState<DatabaseRoom>(emptyRoom),
    [partyId, setPartyId] = useState(""),
    [slotId, setSlotId] = useState(""),
    [view, setView] = useState<"cards" | "list">("cards"),
    [ready, setReady] = useState(false);
  const [name, setName] = useState(""),
    [editor, setEditor] = useState<Category | null>(null),
    [query, setQuery] = useState(""),
    [roleFilter, setRoleFilter] = useState<Role | "all">("all"),
    [eventEdit, setEventEdit] = useState(false),
    [notice, setNotice] = useState("");
  const [libraryCategory, setLibraryCategory] = useState<Category | "all">(
    "all",
  );

  const [saving, setSaving] = useState(false);
  const busyRef = useRef(false);
  const requestIdRef = useRef(0);
  const readingRef = useRef(false);

  const [gearMaterial, setGearMaterial] = useState("all");
  const [gearTier, setGearTier] = useState("6");
  const [gearEnchant, setGearEnchant] = useState("3");
  const [gearDrafts, setGearDrafts] = useState<Record<string, Gear>>({});

  const [gearQuery, setGearQuery] = useState("");
  const [gearFamily, setGearFamily] = useState("all");
  const [gearLimit, setGearLimit] = useState(24);

  const [libraryTier, setLibraryTier] = useState("all");
  const [libraryEnchant, setLibraryEnchant] = useState("all");
  const [libraryPage, setLibraryPage] = useState(1);
  const [libraryPageSize, setLibraryPageSize] = useState(48);
  const [libraryWeapon, setLibraryWeapon] = useState("all");
  const [libraryMaterial, setLibraryMaterial] = useState("all");
  const libraryIsArmor =
    libraryPageSize === 12 &&
    (libraryCategory === "head" ||
      libraryCategory === "armor" ||
      libraryCategory === "shoes");

  const libraryResultRef = useRef<HTMLDivElement>(null);

  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileDetailOpen(false);
    setDesktopAccountOpen(false);

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    mainRef.current?.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");

    const updatePageSize = () => {
      setLibraryPageSize(media.matches ? 12 : 48);
      setLibraryPage(1);
    };

    updatePageSize();

    media.addEventListener("change", updatePageSize);

    return () => {
      media.removeEventListener("change", updatePageSize);
    };
  }, []);

  const isArmorEditor =
    editor === "head" || editor === "armor" || editor === "shoes";

  const pickerItems = useMemo(() => {
    const keyword = gearQuery.trim().toLowerCase();

    return catalog.filter((item) => {
      if (item.category !== editor) return false;

      const searchable = `
      ${item.name}
      ${item.enName || ""}
      ${item.id}
      T${item.tier}_${item.id}@${item.enchant}
    `.toLowerCase();

      if (!searchable.includes(keyword)) return false;

      if (
        editor === "weapon" &&
        gearFamily !== "all" &&
        getWeaponFamily(item.id) !== gearFamily
      ) {
        return false;
      }

      if (
        isArmorEditor &&
        gearMaterial !== "all" &&
        getArmorMaterial(item.id) !== gearMaterial
      ) {
        return false;
      }

      if (gearTier !== "all" && item.tier !== Number(gearTier)) {
        return false;
      }

      if (gearEnchant !== "all" && item.enchant !== Number(gearEnchant)) {
        return false;
      }

      return true;
    });
  }, [
    editor,
    gearQuery,
    gearFamily,
    gearMaterial,
    gearTier,
    gearEnchant,
    isArmorEditor,
  ]);

  const hasLibraryFilters =
    query.trim() !== "" ||
    libraryCategory !== "all" ||
    libraryWeapon !== "all" ||
    (libraryIsArmor && libraryMaterial !== "all") ||
    libraryTier !== "all" ||
    libraryEnchant !== "all";

  const filteredItems = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return catalog.filter((item) => {
      const matchesSearch = `${item.name} ${item.enName || ""} ${item.id}`
        .toLowerCase()
        .includes(keyword);

      const matchesCategory =
        libraryCategory === "all" || item.category === libraryCategory;

      const matchesWeapon =
        libraryCategory !== "weapon" ||
        libraryWeapon === "all" ||
        getWeaponFamily(item.id) === libraryWeapon;

      const matchesMaterial =
        !libraryIsArmor ||
        libraryMaterial === "all" ||
        getArmorMaterial(item.id) === libraryMaterial;

      const matchesTier =
        libraryTier === "all" || item.tier === Number(libraryTier);

      const matchesEnchant =
        libraryEnchant === "all" || item.enchant === Number(libraryEnchant);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesWeapon &&
        matchesMaterial &&
        matchesTier &&
        matchesEnchant
      );
    });
  }, [
    query,
    libraryCategory,
    libraryWeapon,
    libraryMaterial,
    libraryIsArmor,
    libraryTier,
    libraryEnchant,
  ]);

  const totalLibraryPages = Math.max(
    1,
    Math.ceil(filteredItems.length / libraryPageSize),
  );

  const paginatedItems = filteredItems.slice(
    (libraryPage - 1) * libraryPageSize,
    libraryPage * libraryPageSize,
  );

  function goToLibraryPage(page: number) {
    const nextPage = Math.max(1, Math.min(page, totalLibraryPages));

    setLibraryPage(nextPage);

    if (libraryPageSize === 12) {
      requestAnimationFrame(() => {
        libraryResultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadAuth() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          setAuthUser(null);
          return;
        }

        const result = await response.json();

        setAuthUser(result.status ? result.data : null);
      } catch {
        if (!controller.signal.aborted) {
          setAuthUser(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setAuthLoading(false);
        }
      }
    }

    loadAuth();

    return () => controller.abort();
  }, []);

  const loadRoom = useCallback(async () => {
    if (busyRef.current || readingRef.current) return;

    readingRef.current = true;

    const requestId = ++requestIdRef.current;

    try {
      const response = await fetch("/api/war-room", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.status || !result.data) {
        throw new Error(result.message || "读取作战室失败");
      }

      if (requestId === requestIdRef.current && !busyRef.current) {
        setRoom(result.data);
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "无法连接数据库");
    } finally {
      readingRef.current = false;
      setReady(true);
    }
  }, []);

  useEffect(() => {
    // 删除旧版本的作战室数据，不迁移到数据库
    try {
      localStorage.removeItem("wp-zvz-room-v1");
    } catch {}

    void loadRoom();

    const timer = window.setInterval(() => {
      void loadRoom();
    }, 5000);

    return () => window.clearInterval(timer);
  }, [loadRoom]);

  async function sendCommand(
    command: Record<string, unknown>,
    successMessage = "保存成功",
  ): Promise<DatabaseRoom | null> {
    if (!room.id || busyRef.current) return null;

    busyRef.current = true;
    requestIdRef.current++;

    setSaving(true);
    setNotice("正在保存...");

    let refreshNeeded = false;

    try {
      const response = await fetch("/api/war-room", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventId: room.id,
          command,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.status || !result.data) {
        refreshNeeded = true;

        throw new Error(result.message || "操作失败");
      }

      setRoom(result.data);
      setNotice(successMessage);

      return result.data;
    } catch (error) {
      refreshNeeded = true;

      setNotice(error instanceof Error ? error.message : "操作失败，请重试");

      return null;
    } finally {
      busyRef.current = false;
      setSaving(false);

      if (refreshNeeded) {
        void loadRoom();
      }
    }
  }

  const party = room.parties.find((p) => p.id === partyId) || room.parties[0];
  const canReorderSlots =
    can("slots.update") && roleFilter === "all" && !saving;
  const slot = party.slots.find((s) => s.id === slotId) || party.slots[0];
  const selectedPartyId = party.id;
  const selectedSlotId = slot?.id || "";

  useEffect(() => {
    if (!room.id) return;

    if (partyId !== selectedPartyId) {
      setPartyId(selectedPartyId);
      setSlotId(selectedSlotId);
      setRoleFilter("all");
      setEditor(null);
      setName("");
      return;
    }

    if (slotId !== selectedSlotId) {
      setSlotId(selectedSlotId);
      setEditor(null);
      setName("");
    }
  }, [room.id, partyId, slotId, selectedPartyId, selectedSlotId]);
  const draftGear: Gear = slot ? gearDrafts[slot.id] || slot.gear : {};

  const hasUnsavedGear = Boolean(slot && gearDrafts[slot.id]);
  const allSlots = room.parties.flatMap((p) => p.slots);
  const filled = allSlots.filter((s) => s.player).length,
    total = allSlots.length,
    progress = total ? Math.round((filled / total) * 100) : 0;

  async function moveSlot(sourceId: string, targetId: string, after: boolean) {
    if (!can("slots.update")) return;
    if (busyRef.current) return;
    if (roleFilter !== "all") return;
    if (sourceId === targetId) return;

    const slots = [...party.slots];

    const fromIndex = slots.findIndex((s) => s.id === sourceId);

    if (fromIndex === -1) return;

    const [movedSlot] = slots.splice(fromIndex, 1);

    const targetIndex = slots.findIndex((s) => s.id === targetId);

    if (targetIndex === -1) return;

    const insertIndex = after ? targetIndex + 1 : targetIndex;

    slots.splice(insertIndex, 0, movedSlot);

    const slotIds = slots.map((s) => s.id);

    if (slotIds.every((id, index) => id === party.slots[index].id)) {
      return;
    }

    await sendCommand(
      {
        action: "slot.reorder",
        partyId: party.id,
        slotIds,
      },
      "位置排序已保存",
    );
  }

  function finishSlotDrag() {
    setDraggingSlotId(null);
    setDragTarget(null);
  }
  function selectSlot(s: Slot) {
    setSlotId(s.id);
    setName("");
    setEditor(null);

    if (window.matchMedia("(max-width: 767px)").matches) {
      setMobileDetailOpen(true);
    }
  }
  async function addParty() {
    if (!can("parties.create")) return;

    const result = await sendCommand(
      {
        action: "party.create",
      },
      "队伍已新增",
    );

    if (!result) return;

    const newParty = result.parties[result.parties.length - 1];

    if (!newParty) return;

    setPartyId(newParty.id);
    setSlotId(newParty.slots[0]?.id || "");
    setRoleFilter("all");
    setEditor(null);
    setName("");
  }

  async function copyParty() {
    if (!can("parties.create")) return;

    const result = await sendCommand(
      {
        action: "party.copy",
        partyId: party.id,
      },
      "队伍已复制",
    );

    if (!result) return;

    const newParty = result.parties[result.parties.length - 1];

    if (!newParty) return;

    setPartyId(newParty.id);
    setSlotId(newParty.slots[0]?.id || "");
    setRoleFilter("all");
    setEditor(null);
    setName("");
  }

  async function addSlot() {
    if (!can("slots.create")) return;

    if (party.slots.length >= MAX_PARTY_SIZE) {
      setNotice("每个队伍最多只能有 20 人");
      return;
    }

    const result = await sendCommand(
      {
        action: "slot.create",
        partyId: party.id,
      },
      "位置已新增",
    );

    if (!result) return;

    const updatedParty = result.parties.find((p) => p.id === party.id);

    const slots = updatedParty?.slots || [];

    setSlotId(slots[slots.length - 1]?.id || "");
    setRoleFilter("all");
    setEditor(null);
    setName("");
  }
  async function deleteParty() {
    if (!can("parties.delete")) return;

    if (room.parties.length <= 1) {
      setNotice("至少需要保留一个队伍");
      return;
    }

    if (!window.confirm(`确定删除 ${party.name} 吗？`)) {
      return;
    }

    const result = await sendCommand(
      {
        action: "party.delete",
        partyId: party.id,
      },
      "队伍已删除",
    );

    if (!result) return;

    removeGearDrafts(party.slots.map((s) => s.id));

    const remaining = result.parties[0];

    setPartyId(remaining?.id || "");
    setSlotId(remaining?.slots[0]?.id || "");
    setRoleFilter("all");
    setEditor(null);
    setName("");
  }
  async function deleteSlot() {
    if (!can("slots.delete") || !slot) return;

    if (!window.confirm("确定删除这个位置及配装吗？")) {
      return;
    }

    const result = await sendCommand(
      {
        action: "slot.delete",
        slotId: slot.id,
      },
      "位置已删除",
    );

    if (!result) return;

    removeGearDrafts([slot.id]);

    const updatedParty = result.parties.find((p) => p.id === party.id);

    setSlotId(updatedParty?.slots[0]?.id || "");
    setEditor(null);
    setName("");
  }
  function openEditor(c: Category) {
    if (c === "offhand" && draftGear.weapon?.id.startsWith("2H_")) {
      window.alert("双手武器不能装备副手");
      return;
    }

    const current = draftGear[c];

    const defaults: Record<Category, [number, number]> = {
      weapon: [6, 3],
      offhand: [6, 3],
      head: [5, 3],
      armor: [6, 3],
      shoes: [5, 3],
      cape: [6, 1],
      food: [8, 2],
      potion: [7, 0],
      mount: [6, 0],
    };

    setEditor(c);
    setGearQuery("");
    setGearFamily("all");
    setGearMaterial("all");
    setGearLimit(24);

    setGearTier(String(current?.tier ?? defaults[c][0]));

    setGearEnchant(String(current?.enchant ?? defaults[c][1]));
  }

  function selectEquipment(item: Item) {
    if (busyRef.current || !can("equipment.update") || !slot) return;

    setGearDrafts((old) => {
      const gear = {
        ...(old[slot.id] || slot.gear),
        [item.category]: item,
      };

      if (item.category === "weapon" && item.id.startsWith("2H_")) {
        delete gear.offhand;
      }

      return {
        ...old,
        [slot.id]: gear,
      };
    });
  }

  function removeGearDrafts(ids: string[]) {
    setGearDrafts((old) => {
      const next = { ...old };

      ids.forEach((id) => delete next[id]);

      return next;
    });
  }

  async function saveBuild() {
    if (!can("equipment.update")) return;
    if (!slot || !hasUnsavedGear) return;

    const gear = Object.fromEntries(
      Object.entries(draftGear).map(([category, item]) => [
        category,
        {
          id: item.id,
          name: item.name,
          category: item.category,
          tier: item.tier,
          enchant: item.enchant,
        },
      ]),
    );

    const result = await sendCommand(
      {
        action: "slot.gear",
        slotId: slot.id,
        gear,
      },
      "整套配装已保存",
    );

    if (!result) return;

    removeGearDrafts([slot.id]);
    setEditor(null);
  }

  function cancelBuild() {
    if (busyRef.current || !slot || !hasUnsavedGear) return;

    if (!window.confirm("确定放弃这次配装修改吗？")) {
      return;
    }

    removeGearDrafts([slot.id]);
    setEditor(null);
    setNotice("已取消配装修改");
  }

  function clearEquipment() {
    if (busyRef.current || !can("equipment.update") || !slot || !editor) return;

    setGearDrafts((old) => {
      const gear = {
        ...(old[slot.id] || slot.gear),
      };

      delete gear[editor];

      return {
        ...old,
        [slot.id]: gear,
      };
    });
  }

  async function clearAllPlayers() {
    if (!can("events.clear_players")) return;

    if (!window.confirm("确定清空所有队伍的报名人员吗？现有配装将保留。")) {
      return;
    }

    await sendCommand(
      {
        action: "event.clearPlayers",
      },
      "所有报名人员已清空",
    );
  }

  async function claim(e: React.FormEvent) {
    e.preventDefault();

    const player = name.trim();

    if (!slot || !player || slot.player) return;

    if (!room.registrationOpen) {
      setNotice("目前报名已关闭");
      return;
    }

    const result = await sendCommand(
      {
        action: "claim",
        slotId: slot.id,
        player,
      },
      "位置报名成功",
    );

    if (result) {
      setName("");
    }
  }

  async function releaseSlot() {
    if (!slot || !slot.player) return;

    if (!room.registrationOpen && !can("slots.clear_player")) {
      return;
    }

    if (!window.confirm(`确定释放 ${slot.player} 的位置吗？`)) {
      return;
    }

    await sendCommand(
      {
        action: "release",
        slotId: slot.id,
        expectedPlayer: slot.player,
      },
      "位置已释放",
    );
  }

  async function saveEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!can("events.update")) return;

    const form = new FormData(e.currentTarget);

    const result = await sendCommand(
      {
        action: "event.update",
        title: String(form.get("title") || "").trim(),
        date: String(form.get("date") || ""),
        location: String(form.get("location") || "").trim(),
      },
      "活动设置已保存",
    );

    if (result) {
      setEventEdit(false);
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        setNotice("登出失败，请重试");
        return;
      }

      setAuthUser(null);
      setEditor(null);
      setEventEdit(false);
      setGearDrafts({});

      window.location.replace("/");
    } catch {
      setNotice("登出失败，请重试");
    }
  }

  useEffect(() => {
    if (!mobileMenuOpen && !mobileDetailOpen) return;

    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setMobileDetailOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [mobileMenuOpen, mobileDetailOpen]);

  return {
    // Authentication
    authUser,
    authLoading,
    can,
    handleLogout,

    // Navigation
    screen,
    setScreen,
    mainRef,
    mobileMenuOpen,
    setMobileMenuOpen,
    mobileDetailOpen,
    setMobileDetailOpen,
    mobileMoreRef,
    desktopAccountOpen,
    setDesktopAccountOpen,
    desktopAccountRef,

    // War Room Data
    room,
    ready,
    saving,
    notice,
    party,
    slot,
    filled,
    total,
    progress,
    draftGear,
    hasUnsavedGear,
    canReorderSlots,

    // War Room Actions
    loadRoom,
    sendCommand,
    addParty,
    copyParty,
    deleteParty,
    addSlot,
    deleteSlot,
    moveSlot,
    selectSlot,
    finishSlotDrag,
    clearAllPlayers,
    claim,
    releaseSlot,
    saveEvent,

    // War Room State
    view,
    setView,
    name,
    setName,
    eventEdit,
    setEventEdit,
    roleFilter,
    setRoleFilter,
    setPartyId,
    setSlotId,
    draggingSlotId,
    setDraggingSlotId,
    dragTarget,
    setDragTarget,

    // Equipment Editor
    editor,
    setEditor,
    openEditor,
    selectEquipment,
    saveBuild,
    cancelBuild,
    clearEquipment,
    pickerItems,
    isArmorEditor,
    gearQuery,
    setGearQuery,
    gearFamily,
    setGearFamily,
    gearMaterial,
    setGearMaterial,
    gearTier,
    setGearTier,
    gearEnchant,
    setGearEnchant,
    gearLimit,
    setGearLimit,

    // Equipment Library
    query,
    setQuery,
    libraryCategory,
    setLibraryCategory,
    libraryWeapon,
    setLibraryWeapon,
    libraryMaterial,
    setLibraryMaterial,
    libraryTier,
    setLibraryTier,
    libraryEnchant,
    setLibraryEnchant,
    libraryIsArmor,
    libraryPage,
    setLibraryPage,
    libraryResultRef,
    hasLibraryFilters,
    filteredItems,
    paginatedItems,
    totalLibraryPages,
    goToLibraryPage,
  };
}

type WorkspaceContextValue = ReturnType<typeof useWorkspaceController>;

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export default function WorkspaceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const value = useWorkspaceController();

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext);

  if (!value) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }

  return value;
}
