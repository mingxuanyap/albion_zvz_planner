"use client";
import LuckyWheel from "@/app/components/LuckyWheel";
import { Dices } from "lucide-react";
import AccountManagement from "@/app/components/AccountManagement";
import PermissionManagement from "@/app/components/PermissionManagement";
import { Users, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Shield,
  Swords,
  Layers,
  LayoutGrid,
  List,
  CalendarDays,
  MapPin,
  Plus,
  Check,
  Copy,
  X,
  Package,
  Search,
  ImageOff,
  LogOut,
  Settings2,
  ArrowLeft,
  Trash2,
  GripVertical,
  Menu,
  LogIn,
  ChevronRight,
  KeyRound,
  ChevronDown,
  UserCheck,
  Save,
} from "lucide-react";
import {
  catalog,
  categories,
  categoryLabels,
  roles,
  imageUrl,
  weaponFamilies,
  getWeaponFamily,
  armorMaterials,
  getArmorMaterial,
  type Gear,
  type Category,
  type Item,
  type Role,
  type Slot,
  type WarRoom,
} from "@/lib/data";
function GearIcon({ item, small = false }: { item?: Item; small?: boolean }) {
  const [failed, setFailed] = useState(false);
  const url = item ? imageUrl(item, small ? 64 : 128) : "";
  useEffect(() => setFailed(false), [url]);
  return (
    <div
      className={"gear-icon " + (small ? "small" : "")}
      title={item ? item.name : "无副手"}
    >
      {item && !failed ? (
        <img
          src={url}
          alt={item.name}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <ImageOff size={small ? 14 : 22} />
      )}
      {item && !small && (
        <span className="tier">
          {item.tier}.{item.enchant}
        </span>
      )}
    </div>
  );
}
const MAX_PARTY_SIZE = 20;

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

export default function Home() {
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
    [screen, setScreen] = useState<
      "room" | "library" | "wheel" | "accounts" | "permissions"
    >("room"),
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
  }, [screen]);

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

  return (
    <div
      className={[
        "shell",
        mobileMenuOpen || mobileDetailOpen ? "mobile-overlay-open" : "",
      ].join(" ")}
    >
      <header className="mobile-app-header">
        <div className="mobile-app-brand">
          <div className="mobile-brand-icon">
            <Shield size={22} />
          </div>

          <div>
            <strong>WESTERN PARADISE</strong>

            <small>
              {
                {
                  room: "ZvZ 作战室",
                  library: "装备库",
                  wheel: "随机轮盘",
                  accounts: "账号管理",
                  permissions: "权限管理",
                }[screen]
              }
            </small>
          </div>
        </div>

        <button
          type="button"
          className="mobile-account-button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="打开菜单"
        >
          <div className="mobile-account-avatar">
            {authUser ? authUser.name.slice(0, 2).toUpperCase() : "WP"}
          </div>
        </button>
      </header>

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Shield size={24} />
          </div>
          <div>
            <strong>WESTERN</strong>
            <span>PARADISE</span>
          </div>
        </div>
        <div className="sidebar-menu">
          <div className="nav-caption">公会工作台</div>
          <button
            className={screen === "room" ? "nav active" : "nav"}
            onClick={() => setScreen("room")}
          >
            <Swords />
            ZvZ 作战室
          </button>
          <button
            className={screen === "library" ? "nav active" : "nav"}
            onClick={() => setScreen("library")}
          >
            <Layers />
            装备库
          </button>
          <button
            className={screen === "wheel" ? "nav active" : "nav"}
            onClick={() => setScreen("wheel")}
          >
            <Dices size={19} />
            随机轮盘
          </button>
          {(can("accounts.view") || can("permissions.view")) && (
            <div className="nav-caption mt-6">系统管理</div>
          )}

          {can("accounts.view") && (
            <button
              className={screen === "accounts" ? "nav active" : "nav"}
              onClick={() => setScreen("accounts")}
            >
              <Users size={19} />
              账号管理
            </button>
          )}

          {can("permissions.view") && (
            <button
              className={screen === "permissions" ? "nav active" : "nav"}
              onClick={() => setScreen("permissions")}
            >
              <ShieldCheck size={19} />
              权限管理
            </button>
          )}
        </div>
      </aside>
      {mobileMenuOpen && (
        <dialog
          ref={mobileMoreRef}
          className="mobile-more-dialog"
          aria-labelledby="mobile-more-title"
          onCancel={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileMenuOpen(false);
            }
          }}
        >
          <div className="mobile-more-content">
            <div className="mobile-more-handle" />

            <div className="mobile-more-heading">
              <h2 id="mobile-more-title">更多</h2>

              <button
                type="button"
                className="mobile-more-close"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="关闭菜单"
              >
                <X size={22} />
              </button>
            </div>

            <div className="mobile-more-group">
              <div className="mobile-more-label">公会工具</div>

              <button
                type="button"
                className={`mobile-more-item ${
                  screen === "wheel" ? "active" : ""
                }`}
                onClick={() => {
                  setScreen("wheel");
                  setMobileDetailOpen(false);
                  setMobileMenuOpen(false);
                }}
              >
                <Dices size={20} />
                <span>随机轮盘</span>
                <ChevronRight size={16} />
              </button>
            </div>

            {authLoading ? (
              <div className="mobile-more-loading">正在检查登录状态...</div>
            ) : (
              <>
                {/* Account Profile */}

                <div className="mobile-more-profile">
                  <div className="mobile-more-avatar">
                    {authUser ? authUser.name.slice(0, 2).toUpperCase() : "WP"}
                  </div>

                  <div className="mobile-more-profile-info">
                    <strong>{authUser?.name || "Western Paradise"}</strong>

                    {authUser && <small>{authUser.email}</small>}

                    <span className="mobile-more-role">
                      {!authUser
                        ? "访客模式 · Guest Mode"
                        : authUser.role === "tech"
                          ? "开发者"
                          : authUser.role === "master"
                            ? "会长"
                            : "管理人员"}
                    </span>
                  </div>
                </div>

                {authUser ? (
                  <>
                    {/* Management Menu */}

                    {(can("accounts.view") || can("permissions.view")) && (
                      <div className="mobile-more-group">
                        <div className="mobile-more-label">管理功能</div>

                        {can("accounts.view") && (
                          <button
                            type="button"
                            className={`mobile-more-item ${
                              screen === "accounts" ? "active" : ""
                            }`}
                            onClick={() => {
                              setScreen("accounts");
                              setMobileDetailOpen(false);
                              setMobileMenuOpen(false);
                            }}
                          >
                            <Users size={20} />
                            <span>账号管理</span>
                            <ChevronRight size={16} />
                          </button>
                        )}

                        {can("permissions.view") && (
                          <button
                            type="button"
                            className={`mobile-more-item ${
                              screen === "permissions" ? "active" : ""
                            }`}
                            onClick={() => {
                              setScreen("permissions");
                              setMobileDetailOpen(false);
                              setMobileMenuOpen(false);
                            }}
                          >
                            <ShieldCheck size={20} />
                            <span>权限管理</span>
                            <ChevronRight size={16} />
                          </button>
                        )}
                      </div>
                    )}

                    {authUser.mustChangePassword && (
                      <Link
                        href="/change-password"
                        className="mobile-more-item"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <KeyRound size={20} />
                        <span>修改初始密码</span>
                        <ChevronRight size={16} />
                      </Link>
                    )}

                    <button
                      type="button"
                      className="mobile-more-logout"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        void handleLogout();
                      }}
                    >
                      <LogOut size={18} />
                      退出登录
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="mobile-more-login"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <LogIn size={18} />
                      登录管理账号
                    </Link>

                    <p className="mobile-more-hint">公会成员无需登录即可报名</p>
                  </>
                )}
              </>
            )}
          </div>
        </dialog>
      )}
      <main ref={mainRef} className="main">
        <div className="topline">
          <span>
            公会管理 <b>/</b>{" "}
            {
              {
                room: "ZvZ 作战室",
                library: "装备库",
                wheel: "随机轮盘",
                accounts: "账号管理",
                permissions: "权限管理",
              }[screen]
            }
          </span>
          <div className="desktop-account" ref={desktopAccountRef}>
            <button
              type="button"
              className={`desktop-account-trigger ${
                desktopAccountOpen ? "active" : ""
              }`}
              disabled={authLoading}
              aria-expanded={desktopAccountOpen}
              onClick={() => {
                setDesktopAccountOpen((old) => !old);
              }}
            >
              <div className="desktop-account-avatar">
                {authUser ? authUser.name.slice(0, 2).toUpperCase() : "WP"}
              </div>

              <div className="desktop-account-info">
                <strong>
                  {authLoading ? "Loading..." : authUser?.name || "Guest"}
                </strong>

                <small>
                  {!authUser
                    ? "Guest Mode"
                    : authUser.role === "tech"
                      ? "Super Admin"
                      : authUser.role === "master"
                        ? "Guild Master"
                        : "Staff"}
                </small>
              </div>

              <ChevronDown
                size={16}
                className={`desktop-account-chevron ${
                  desktopAccountOpen ? "open" : ""
                }`}
              />
            </button>

            {desktopAccountOpen && (
              <div className="desktop-account-dropdown">
                <div className="desktop-account-actions">
                  {authUser ? (
                    <>
                      {authUser.mustChangePassword && (
                        <Link
                          href="/change-password"
                          className="desktop-account-action"
                          onClick={() => setDesktopAccountOpen(false)}
                        >
                          <KeyRound size={17} />
                          修改初始密码
                        </Link>
                      )}

                      <button
                        type="button"
                        className="desktop-account-action logout"
                        onClick={() => {
                          setDesktopAccountOpen(false);
                          void handleLogout();
                        }}
                      >
                        <LogOut size={17} />
                        退出登录
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      className="desktop-account-action login"
                      onClick={() => setDesktopAccountOpen(false)}
                    >
                      <LogIn size={17} />
                      登录管理账号
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        {screen === "accounts" ? (
          authUser && can("accounts.view") ? (
            <AccountManagement actorRole={authUser.role} />
          ) : (
            <div className="admin-readonly">没有访问权限</div>
          )
        ) : screen === "permissions" ? (
          authUser && can("permissions.view") ? (
            <PermissionManagement
              actorRole={authUser.role}
              actorPermissions={authUser.permissions}
            />
          ) : (
            <div className="admin-readonly">没有访问权限</div>
          )
        ) : screen === "wheel" ? (
          <LuckyWheel
            registeredPlayers={room.parties.flatMap((party) =>
              party.slots.map((slot) => slot.player).filter(Boolean),
            )}
          />
        ) : screen === "library" ? (
          <>
            <header className="hero library-hero">
              <div>
                <h1>装备库</h1>
                <p className="library-description">通过 Albion 加载装备图片</p>
              </div>
              <button
                onClick={() => setScreen("room")}
                className="button library-return"
              >
                <ArrowLeft size={16} /> 返回作战室
              </button>
            </header>
            <div className="library-toolbar">
              <div className="search">
                <Search size={18} />

                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setLibraryPage(1);
                  }}
                  placeholder="搜索中文、英文名称或 Item ID"
                />
              </div>

              <div
                className={`library-filters ${
                  libraryCategory === "weapon" || libraryIsArmor
                    ? "has-subcategory"
                    : ""
                }`}
              >
                <select
                  className="library-category"
                  value={libraryCategory}
                  onChange={(e) => {
                    setLibraryCategory(e.target.value as Category | "all");
                    setLibraryWeapon("all");
                    setLibraryMaterial("all");
                    setLibraryPage(1);
                  }}
                >
                  <option value="all">全部装备</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {categoryLabels[category]}
                    </option>
                  ))}
                </select>

                {libraryCategory === "weapon" && (
                  <select
                    value={libraryWeapon}
                    onChange={(e) => {
                      setLibraryWeapon(e.target.value);
                      setLibraryPage(1);
                    }}
                  >
                    <option value="all">全部武器</option>

                    {weaponFamilies.map((family) => (
                      <option key={family} value={family}>
                        {family}
                      </option>
                    ))}
                  </select>
                )}

                {libraryIsArmor && (
                  <select
                    value={libraryMaterial}
                    aria-label="防具材质"
                    onChange={(e) => {
                      setLibraryMaterial(e.target.value);
                      setLibraryPage(1);
                    }}
                  >
                    <option value="all">全部材质</option>

                    {armorMaterials.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.label}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={libraryTier}
                  onChange={(e) => {
                    setLibraryTier(e.target.value);
                    setLibraryPage(1);
                  }}
                >
                  <option value="all">全部阶级</option>

                  {[1, 2, 3, 4, 5, 6, 7, 8].map((t) => (
                    <option key={t} value={t}>
                      T{t}
                    </option>
                  ))}
                </select>

                <select
                  value={libraryEnchant}
                  onChange={(e) => {
                    setLibraryEnchant(e.target.value);
                    setLibraryPage(1);
                  }}
                >
                  <option value="all">全部附魔</option>

                  {[0, 1, 2, 3, 4].map((e) => (
                    <option key={e} value={e}>
                      .{e}
                    </option>
                  ))}
                </select>

                <button
                  className={`button library-reset ${
                    !hasLibraryFilters ? "library-reset-idle" : ""
                  }`}
                  onClick={() => {
                    setQuery("");
                    setLibraryCategory("all");
                    setLibraryWeapon("all");
                    setLibraryMaterial("all");
                    setLibraryTier("all");
                    setLibraryEnchant("all");
                    setLibraryPage(1);
                  }}
                >
                  重置筛选
                </button>
              </div>
            </div>

            <div className="library-result" ref={libraryResultRef}>
              <span>共找到 {filteredItems.length} 件装备</span>

              <span className="library-mobile-page">
                {libraryPage} / {totalLibraryPages} 页
              </span>
            </div>

            <div className="catalog">
              {paginatedItems.map((item) => (
                <div
                  className="catalog-item"
                  key={`${item.tier}_${item.id}@${item.enchant}`}
                >
                  <GearIcon item={item} />

                  <div>
                    <strong>{item.name}</strong>

                    <small>{item.enName}</small>

                    <small>
                      {categoryLabels[item.category]} · T{item.tier}.
                      {item.enchant}
                    </small>

                    {item.category === "weapon" && (
                      <small>{getWeaponFamily(item.id)}</small>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div className="library-empty">没有找到符合条件的装备</div>
            )}

            <div className="library-pagination">
              <button
                className="button"
                disabled={libraryPage === 1}
                onClick={() => goToLibraryPage(1)}
              >
                首页
              </button>

              <button
                className="button"
                disabled={libraryPage === 1}
                onClick={() => goToLibraryPage(libraryPage - 1)}
              >
                上一页
              </button>

              <span>
                {libraryPage} / {totalLibraryPages}
              </span>

              <button
                className="button"
                disabled={libraryPage >= totalLibraryPages}
                onClick={() => goToLibraryPage(libraryPage + 1)}
              >
                下一页
              </button>

              <button
                className="button"
                disabled={libraryPage >= totalLibraryPages}
                onClick={() => goToLibraryPage(totalLibraryPages)}
              >
                末页
              </button>
            </div>
          </>
        ) : !ready ? (
          <div className="room-loading" role="status">
            <div className="room-loading-spinner" aria-hidden="true" />

            <h2>正在读取作战室数据</h2>

            <p>请稍候...</p>
          </div>
        ) : !room.id ? (
          <div className="empty-detail">
            <Package size={28} />

            <h2>无法读取作战室</h2>

            <p>{notice || "请检查数据库连接"}</p>

            <button className="button" onClick={() => void loadRoom()}>
              重新连接
            </button>
          </div>
        ) : (
          <>
            <header className="hero">
              <div>
                <p className="eyebrow">
                  <CalendarDays size={14} /> {room.date.replace("T", " ")}
                </p>
                <h1>{room.title}</h1>
                <div className="my-2">
                  <span
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-1 text-xs font-medium ${
                      room.registrationOpen
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full bg-current" />

                    {room.registrationOpen ? "报名开放中" : "报名已关闭"}
                  </span>
                </div>
                <p>
                  <MapPin size={15} /> {room.location} <span>·</span> Western
                  Paradise
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {can("events.clear_players") && (
                  <button
                    className="button danger-button"
                    onClick={clearAllPlayers}
                    disabled={saving}
                  >
                    <Trash2 size={16} />
                    清空报名
                  </button>
                )}

                {can("events.manage_registration") && (
                  <button
                    className="button"
                    disabled={saving}
                    onClick={() =>
                      void sendCommand(
                        {
                          action: "event.registration",
                          registrationOpen: !room.registrationOpen,
                        },
                        room.registrationOpen ? "报名已关闭" : "报名已开放",
                      )
                    }
                  >
                    {room.registrationOpen ? "关闭报名" : "开放报名"}
                  </button>
                )}

                {can("events.update") && (
                  <button
                    className="button"
                    disabled={saving}
                    onClick={() => setEventEdit(!eventEdit)}
                  >
                    <Settings2 size={16} />
                    活动设置
                  </button>
                )}
              </div>
            </header>
            {eventEdit && can("events.update") && (
              <form className="event-form" onSubmit={saveEvent}>
                <label>
                  活动名称
                  <input name="title" defaultValue={room.title} required />
                </label>

                <label>
                  时间
                  <input
                    name="date"
                    type="datetime-local"
                    defaultValue={room.date}
                    required
                  />
                </label>

                <label>
                  集合地点
                  <input
                    name="location"
                    defaultValue={room.location}
                    required
                  />
                </label>

                <div className="event-form-actions">
                  <button
                    className="button"
                    type="button"
                    onClick={() => setEventEdit(false)}
                    disabled={saving}
                  >
                    取消
                  </button>

                  <button
                    className="button gold"
                    type="submit"
                    disabled={saving}
                  >
                    {saving ? "保存中..." : "保存设置"}
                  </button>
                </div>
              </form>
            )}
            <div className="stats">
              <div>
                <span>已报名人数</span>
                <strong>
                  {filled}
                  <small> / {total}</small>
                </strong>
              </div>
              <div>
                <span>分队数量</span>
                <strong>
                  {room.parties.length.toString().padStart(2, "0")}
                </strong>
              </div>
              <div>
                <span>待报名</span>
                <strong className="amber">{total - filled}</strong>
              </div>
              <div>
                <span>报名进度</span>
                <strong>{progress}%</strong>
                <div className="progress">
                  <span style={{ width: progress + "%" }} />
                </div>
              </div>
            </div>
            <div className="toolbar">
              <div className="tabs">
                {room.parties.map((p) => (
                  <button
                    className={p.id === party.id ? "tab selected" : "tab"}
                    key={p.id}
                    onClick={() => {
                      setPartyId(p.id);
                      setSlotId(p.slots[0]?.id || "");
                      setEditor(null);
                      setRoleFilter("all");
                      setName("");
                    }}
                  >
                    {p.name}
                    <small>
                      {p.slots.filter((s) => s.player).length}/{p.slots.length}
                    </small>
                  </button>
                ))}
                {can("parties.create") && (
                  <button
                    className="icon-button"
                    onClick={addParty}
                    aria-label="新增分队"
                    title="新增分队"
                  >
                    <Plus size={17} />
                  </button>
                )}
              </div>
              <div className="view-switch">
                <button
                  className={view === "cards" ? "chosen" : ""}
                  onClick={() => setView("cards")}
                  aria-label="卡片视图"
                >
                  <LayoutGrid size={17} />
                </button>
                <button
                  className={view === "list" ? "chosen" : ""}
                  onClick={() => setView("list")}
                  aria-label="表格视图"
                >
                  <List size={17} />
                </button>
              </div>
            </div>
            <div className="board">
              <section className="roster">
                <div className="panel-heading">
                  <div>
                    {can("parties.update") ? (
                      <input
                        key={`${party.id}:${party.description}`}
                        className="party-name"
                        aria-label="分队名称"
                        defaultValue={party.description}
                        disabled={saving}
                        onBlur={async (e) => {
                          const input = e.currentTarget;
                          const description = input.value.trim();

                          if (description === party.description) return;

                          const result = await sendCommand(
                            {
                              action: "party.update",
                              partyId: party.id,
                              description,
                            },
                            "队伍名称已更新",
                          );

                          if (!result) {
                            input.value = party.description;
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.currentTarget.blur();
                          }
                        }}
                      />
                    ) : (
                      <h2 className="text-lg font-semibold">
                        {party.description}
                      </h2>
                    )}
                    <p>
                      {party.slots.length} 个位置 ·{" "}
                      {party.slots.filter((s) => s.player).length} 人报名
                    </p>
                  </div>
                  <div className="panel-actions">
                    {can("parties.create") && (
                      <button
                        className="icon-button"
                        onClick={copyParty}
                        title="复制分队"
                        aria-label="复制分队"
                      >
                        <Copy size={17} />
                      </button>
                    )}

                    {can("parties.delete") && (
                      <button
                        className="icon-button danger-button"
                        onClick={deleteParty}
                        disabled={room.parties.length <= 1}
                        title="删除分队"
                        aria-label="删除分队"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </div>
                <div className="filters">
                  <button
                    className={
                      roleFilter === "all" ? "filter selected-filter" : "filter"
                    }
                    onClick={() => setRoleFilter("all")}
                  >
                    全部
                  </button>
                  {(Object.keys(roles) as Role[]).map((k) => (
                    <button
                      key={k}
                      className={
                        roleFilter === k ? "filter selected-filter" : "filter"
                      }
                      onClick={() => setRoleFilter(k)}
                    >
                      <i style={{ background: roles[k].color }} />
                      {roles[k].label}
                    </button>
                  ))}
                </div>
                <div className={view === "list" ? "slots table-mode" : "slots"}>
                  {party.slots
                    .filter(
                      (s) => roleFilter === "all" || s.role === roleFilter,
                    )
                    .map((s) => (
                      <button
                        className={[
                          "slot",
                          slot?.id === s.id ? "active-slot" : "",
                          canReorderSlots ? "draggable-slot" : "",
                          draggingSlotId === s.id ? "dragging-slot" : "",
                          dragTarget?.id === s.id
                            ? dragTarget.after
                              ? "drag-over-after"
                              : "drag-over-before"
                            : "",
                        ].join(" ")}
                        key={s.id}
                        style={{
                          borderLeftColor: roles[s.role].color,
                        }}
                        draggable={canReorderSlots}
                        onClick={() => selectSlot(s)}
                        onDragStart={(e) => {
                          if (!canReorderSlots) {
                            e.preventDefault();
                            return;
                          }

                          setDraggingSlotId(s.id);

                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", s.id);
                        }}
                        onDragOver={(e) => {
                          if (
                            !canReorderSlots ||
                            !draggingSlotId ||
                            draggingSlotId === s.id
                          ) {
                            return;
                          }

                          e.preventDefault();

                          e.dataTransfer.dropEffect = "move";

                          const rect = e.currentTarget.getBoundingClientRect();

                          setDragTarget({
                            id: s.id,
                            after: e.clientY > rect.top + rect.height / 2,
                          });
                        }}
                        onDrop={(e) => {
                          e.preventDefault();

                          const rect = e.currentTarget.getBoundingClientRect();

                          if (canReorderSlots && draggingSlotId) {
                            moveSlot(
                              draggingSlotId,
                              s.id,
                              e.clientY > rect.top + rect.height / 2,
                            );
                          }

                          finishSlotDrag();
                        }}
                        onDragEnd={finishSlotDrag}
                      >
                        <GearIcon item={s.gear.weapon} small />
                        <div className="slot-body">
                          {canReorderSlots && (
                            <GripVertical
                              size={16}
                              className="slot-drag-handle"
                            />
                          )}

                          <div className="slot-text">
                            <div className="slot-title">
                              <strong>{s.gear.weapon?.name || "未配置"}</strong>

                              <span style={{ color: roles[s.role].color }}>
                                {roles[s.role].label}
                              </span>
                            </div>

                            <small>{s.player || "等待团员认领"}</small>
                          </div>
                        </div>
                        {view === "list" && (
                          <div className="mini-gears">
                            {(
                              [
                                "head",
                                "armor",
                                "shoes",
                                "cape",
                                "food",
                                "potion",
                              ] as Category[]
                            ).map((c) => (
                              <GearIcon key={c} item={s.gear[c]} small />
                            ))}
                          </div>
                        )}
                        <span
                          className={s.player ? "state filled" : "state empty"}
                        >
                          {s.player ? (
                            <>
                              <Check size={13} /> 已报名
                            </>
                          ) : (
                            "待报名"
                          )}
                        </span>
                      </button>
                    ))}
                </div>
                {can("slots.create") && (
                  <button
                    className="add-slot"
                    onClick={addSlot}
                    disabled={saving || party.slots.length >= MAX_PARTY_SIZE}
                  >
                    <Plus size={17} />
                    {party.slots.length >= MAX_PARTY_SIZE
                      ? "队伍已满"
                      : "新增位置"}
                    ({party.slots.length}/{MAX_PARTY_SIZE})
                  </button>
                )}
              </section>
              <aside
                className={
                  mobileDetailOpen ? "detail mobile-detail-open" : "detail"
                }
                aria-label="配装详情"
              >
                <div className="mobile-detail-topbar">
                  <button
                    type="button"
                    className="mobile-back-button"
                    aria-label="返回队伍"
                    onClick={() => setMobileDetailOpen(false)}
                  >
                    <ArrowLeft size={23} />
                  </button>

                  <div>
                    <strong>配装详情</strong>
                    <small>{party.name}</small>
                  </div>
                </div>

                {notice && (
                  <div className="mobile-detail-feedback" role="status">
                    {notice}
                  </div>
                )}
                {slot ? (
                  <>
                    <div className="panel-heading">
                      <div>
                        <h2>配装详情</h2>
                        <p>
                          {party.name} · {roles[slot.role].label}
                        </p>
                      </div>
                      {can("slots.delete") && (
                        <button
                          className="icon-button danger-button"
                          onClick={deleteSlot}
                          title="删除当前位置"
                          aria-label="删除当前位置"
                        >
                          <Trash2 size={17} />
                        </button>
                      )}
                    </div>
                    <div className="build-title">
                      <GearIcon item={draftGear.weapon} />
                      <div>
                        <h3>{draftGear.weapon?.name || "未配置武器"}</h3>
                        {can("slots.update") ? (
                          <select
                            value={slot.role}
                            aria-label="职业"
                            onChange={(e) =>
                              void sendCommand(
                                {
                                  action: "slot.role",
                                  slotId: slot.id,
                                  role: e.target.value as Role,
                                },
                                "位置职业已更新",
                              )
                            }
                            disabled={saving}
                          >
                            {(Object.keys(roles) as Role[]).map((r) => (
                              <option value={r} key={r}>
                                {roles[r].label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            style={{
                              color: roles[slot.role].color,
                              fontSize: "13px",
                            }}
                          >
                            {roles[slot.role].label}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="gear-layout">
                      {(
                        [
                          [
                            "weapon",
                            "offhand",
                            "head",
                            "armor",
                            "shoes",
                            "cape",
                          ],
                          ["potion", "food", "mount"],
                        ] as Category[][]
                      ).map((group, index) => (
                        <div
                          key={index}
                          className={
                            index === 0
                              ? "gear-row gear-row-main"
                              : "gear-row gear-row-extra"
                          }
                        >
                          {group.map((c) => (
                            <button
                              key={c}
                              className="gear-cell"
                              disabled={!can("equipment.update")}
                              onClick={() => openEditor(c)}
                              title={
                                can("equipment.update")
                                  ? "修改" + categoryLabels[c]
                                  : categoryLabels[c]
                              }
                            >
                              <GearIcon item={draftGear[c]} />

                              <span>{draftGear[c]?.name || "未配置"}</span>

                              <small>{categoryLabels[c]}</small>
                            </button>
                          ))}
                        </div>
                      ))}
                    </div>
                    {can("equipment.update") && editor && (
                      <div className="gear-editor">
                        <div className="editor-heading">
                          <strong>选择{categoryLabels[editor]}</strong>

                          <button
                            className="icon-button"
                            onClick={() => setEditor(null)}
                            aria-label="关闭选择器"
                          >
                            <X size={16} />
                          </button>
                        </div>

                        <div className="gear-picker">
                          <input
                            value={gearQuery}
                            placeholder="搜索装备名称 / Item ID"
                            onChange={(e) => {
                              setGearQuery(e.target.value);
                              setGearLimit(24);
                            }}
                          />

                          <div className="gear-picker-filters">
                            {editor === "weapon" && (
                              <select
                                value={gearFamily}
                                onChange={(e) => {
                                  setGearFamily(e.target.value);
                                  setGearLimit(24);
                                }}
                              >
                                <option value="all">全部武器</option>

                                {weaponFamilies.map((family) => (
                                  <option key={family} value={family}>
                                    {family}
                                  </option>
                                ))}
                              </select>
                            )}

                            {isArmorEditor && (
                              <select
                                value={gearMaterial}
                                onChange={(e) => {
                                  setGearMaterial(e.target.value);
                                  setGearLimit(24);
                                }}
                              >
                                <option value="all">全部材质</option>

                                {armorMaterials.map((material) => (
                                  <option key={material.id} value={material.id}>
                                    {material.label}
                                  </option>
                                ))}
                              </select>
                            )}

                            <select
                              value={gearTier}
                              onChange={(e) => {
                                setGearTier(e.target.value);
                                setGearLimit(24);
                              }}
                            >
                              <option value="all">全部阶级</option>

                              {[1, 2, 3, 4, 5, 6, 7, 8].map((t) => (
                                <option key={t} value={t}>
                                  T{t}
                                </option>
                              ))}
                            </select>

                            <select
                              value={gearEnchant}
                              onChange={(e) => {
                                setGearEnchant(e.target.value);
                                setGearLimit(24);
                              }}
                            >
                              <option value="all">全部附魔</option>

                              {[0, 1, 2, 3, 4].map((e) => (
                                <option key={e} value={e}>
                                  .{e}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="gear-picker-count">
                            共 {pickerItems.length} 件装备
                          </div>

                          <div className="gear-picker-grid">
                            {pickerItems.slice(0, gearLimit).map((item) => {
                              const current = draftGear[editor];

                              const selected =
                                current?.id === item.id &&
                                current.tier === item.tier &&
                                current.enchant === item.enchant;

                              return (
                                <button
                                  type="button"
                                  key={`${item.tier}_${item.id}@${item.enchant}`}
                                  title={item.name}
                                  aria-pressed={selected}
                                  className={
                                    selected
                                      ? "gear-picker-item selected"
                                      : "gear-picker-item"
                                  }
                                  onClick={() => selectEquipment(item)}
                                >
                                  <GearIcon item={item} />

                                  <span>{item.name}</span>
                                </button>
                              );
                            })}
                          </div>

                          {pickerItems.length === 0 && (
                            <div className="library-empty">
                              没有符合筛选条件的装备
                            </div>
                          )}

                          {pickerItems.length > gearLimit && (
                            <button
                              type="button"
                              className="button wide gear-load-more"
                              onClick={() => setGearLimit((n) => n + 24)}
                            >
                              <ChevronDown size={17} />
                              加载更多装备
                            </button>
                          )}

                          <button
                            type="button"
                            className="button gear-clear-button"
                            disabled={!draftGear[editor]}
                            onClick={clearEquipment}
                          >
                            <Trash2 size={15} />
                            清除当前装备
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="claim">
                      {slot.player ? (
                        <>
                          <span className="claimed">
                            <Check size={16} /> {slot.player} 已报名
                          </span>

                          {(room.registrationOpen ||
                            can("slots.clear_player")) && (
                            <button
                              className="button wide"
                              onClick={releaseSlot}
                              disabled={saving}
                            >
                              <LogOut size={15} />
                              释放位置
                            </button>
                          )}
                        </>
                      ) : room.registrationOpen ? (
                        <form onSubmit={claim}>
                          <label>
                            游戏 ID
                            <input
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="输入角色名称"
                              maxLength={24}
                              disabled={saving}
                              autoComplete="off"
                              required
                            />
                          </label>

                          <button
                            className="button wide claim-button"
                            type="submit"
                            disabled={saving || !name.trim()}
                          >
                            <UserCheck size={18} />

                            {saving ? "处理中..." : "报名这个位置"}
                          </button>
                        </form>
                      ) : (
                        <div className="admin-readonly">目前报名已关闭</div>
                      )}
                    </div>

                    {can("equipment.update") && (
                      <div className="build-actions">
                        {hasUnsavedGear && (
                          <span className="unsaved-label">
                            ● 有未保存的配装修改
                          </span>
                        )}

                        <div className="build-action-buttons">
                          <button
                            className="button"
                            disabled={!hasUnsavedGear || saving}
                            onClick={cancelBuild}
                          >
                            取消修改
                          </button>

                          <button
                            type="button"
                            className="button gold save-build-button"
                            disabled={!hasUnsavedGear || saving}
                            onClick={saveBuild}
                          >
                            <Save size={17} />

                            {saving ? "正在保存..." : "保存整套配装"}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="empty-detail">
                    <Package size={28} />
                    <h2>还没有位置</h2>
                    <p>新增位置后可以配置装备。</p>
                  </div>
                )}
              </aside>
            </div>
            <footer>
              <span>
                装备图标由 Albion Online Render 服务提供 · 非官方公会工具
              </span>
            </footer>
          </>
        )}
      </main>

      <nav className="mobile-bottom-nav" aria-label="手机导航">
        <button
          type="button"
          className={
            screen === "room" ? "mobile-app-tab active" : "mobile-app-tab"
          }
          onClick={() => {
            setScreen("room");
            setMobileMenuOpen(false);
            setMobileDetailOpen(false);
          }}
          aria-current={screen === "room" ? "page" : undefined}
        >
          <Swords size={23} />
          <span>作战室</span>
        </button>

        <button
          type="button"
          className={
            screen === "library" ? "mobile-app-tab active" : "mobile-app-tab"
          }
          onClick={() => {
            setScreen("library");
            setMobileMenuOpen(false);
            setMobileDetailOpen(false);
          }}
          aria-current={screen === "library" ? "page" : undefined}
        >
          <Layers size={23} />
          <span>装备库</span>
        </button>

        <button
          type="button"
          className={
            mobileMenuOpen ||
            screen === "accounts" ||
            screen === "permissions" ||
            screen === "wheel"
              ? "mobile-app-tab active"
              : "mobile-app-tab"
          }
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(true)}
        >
          <Menu size={23} />
          <span>更多</span>
        </button>
      </nav>
    </div>
  );
}
